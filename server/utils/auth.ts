import type { H3Event } from 'h3'
import { getMajorById, getYearById } from '~/utils/academicConstants'
import { getDb } from './db'

export interface SafeAccount {
  idacc: string
  name: string
  surname: string
  student_id?: string | null
  email?: string | null
  email_verified_at?: string | null
  emailVerified: boolean
  profile_img?: string | null
  role: string
  idmajor?: number | string | null
  idyear?: number | string | null
  Major?: { major_name: string } | null
  Year?: { year: string | number } | null
}

const ACCOUNT_PUBLIC_COLUMNS = `
  idacc,
  name,
  surname,
  student_id,
  email,
  email_verified_at,
  profile_img,
  role,
  idmajor,
  idyear
`

export function formatSafeAccount(row: any): SafeAccount {
  return {
    idacc: row.idacc,
    name: row.name,
    surname: row.surname,
    student_id: row.student_id ?? null,
    email: row.email ?? null,
    email_verified_at: row.email_verified_at ?? null,
    emailVerified: Boolean(row.email && row.email_verified_at),
    profile_img: row.profile_img ?? null,
    role: row.role || 'user',
    idmajor: row.idmajor ?? null,
    idyear: row.idyear ?? null,
    Major: getMajorById(row.idmajor),
    Year: getYearById(row.idyear)
  }
}

export async function findAccountById(idacc: string): Promise<SafeAccount | null> {
  if (!idacc) return null
  const db = getDb()
  const { data, error } = await db
    .from('Account')
    .select(ACCOUNT_PUBLIC_COLUMNS)
    .eq('idacc', idacc)
    .maybeSingle()

  if (error || !data) return null
  return formatSafeAccount(data)
}

export async function getCurrentAccount(event: H3Event): Promise<SafeAccount | null> {
  const session = await getUserSession(event)
  const idacc = (session?.user as { idacc?: string } | undefined)?.idacc
  if (!idacc) return null
  return await findAccountById(idacc)
}

export async function requireUser(event: H3Event): Promise<SafeAccount> {
  const account = await getCurrentAccount(event)
  if (!account) {
    throw createError({
      statusCode: 401,
      statusMessage: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ'
    })
  }
  return account
}

export async function requireVerified(event: H3Event): Promise<SafeAccount> {
  const account = await requireUser(event)
  if (!account.emailVerified) {
    throw createError({
      statusCode: 403,
      statusMessage: 'กรุณายืนยันอีเมล @rmutp.ac.th ก่อนดำเนินการ',
      data: { code: 'EMAIL_NOT_VERIFIED' }
    })
  }
  return account
}

export async function requireAdmin(event: H3Event): Promise<SafeAccount> {
  const account = await requireVerified(event)
  if (account.role?.toLowerCase() !== 'admin') {
    throw createError({
      statusCode: 403,
      statusMessage: 'เฉพาะผู้ดูแลระบบเท่านั้น'
    })
  }
  return account
}
