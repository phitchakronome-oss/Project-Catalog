import { findAccountById, requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'
import { getSheetAccess } from '~/server/utils/sheetAccess'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const access = await getSheetAccess(idsheet, user)
  if (!access) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบโครงงาน' })
  }

  if (!access.canManageAccess && !access.canEdit && !access.isViewer) {
    throw createError({ statusCode: 403, statusMessage: 'คุณไม่มีสิทธิ์ดูรายชื่อผู้ร่วมโครงงานนี้' })
  }

  const db = getDb()
  const owner = await findAccountById(access.sheet.idacc)

  const { data: rows, error } = await db
    .from('sheet_collaborators')
    .select('id, idsheet, email, idacc, role, created_at')
    .eq('idsheet', idsheet)
    .order('created_at', { ascending: true })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: `โหลดรายชื่อผู้ร่วมโครงงานไม่สำเร็จ: ${error.message}` })
  }

  const list = rows || []
  const accountIds = Array.from(new Set(list.map((r: any) => r.idacc).filter(Boolean)))
  const emails = Array.from(new Set(list.map((r: any) => String(r.email || '').toLowerCase()).filter(Boolean)))

  const accMapById = new Map<string, any>()
  const accMapByEmail = new Map<string, any>()

  if (accountIds.length > 0 || emails.length > 0) {
    const { data: accounts } = await db
      .from('Account')
      .select('idacc, name, surname, email, profile_img')
      .or([
        accountIds.length > 0 ? `idacc.in.(${accountIds.join(',')})` : '',
        emails.length > 0 ? `email.in.(${emails.map((e) => `"${e}"`).join(',')})` : ''
      ].filter(Boolean).join(','))

    ;(accounts || []).forEach((acc: any) => {
      if (acc.idacc) accMapById.set(String(acc.idacc), acc)
      if (acc.email) accMapByEmail.set(String(acc.email).toLowerCase(), acc)
    })
  }

  const collaborators = list.map((r: any) => {
    const emailLower = String(r.email || '').toLowerCase()
    const acc = (r.idacc && accMapById.get(String(r.idacc))) || accMapByEmail.get(emailLower) || null
    const fullName = acc ? `${acc.name || ''} ${acc.surname || ''}`.trim() : ''
    return {
      id: r.id,
      email: r.email,
      idacc: acc?.idacc || r.idacc || null,
      name: fullName || r.email.split('@')[0],
      profile_img: acc?.profile_img || null,
      role: r.role as 'editor' | 'viewer',
      registered: Boolean(acc),
      created_at: r.created_at
    }
  })

  return {
    owner: owner
      ? {
          idacc: owner.idacc,
          name: `${owner.name || ''} ${owner.surname || ''}`.trim(),
          email: owner.email || '',
          profile_img: owner.profile_img || null,
          isCurrentUser: String(owner.idacc) === String(user.idacc)
        }
      : null,
    collaborators,
    canManageAccess: access.canManageAccess
  }
})
