import { getDb } from '../utils/db'
import { isProfessorRmutpEmail } from '../utils/validators'

export interface AccountRow {
  idacc: string
  apass?: string | null
  password_hash?: string | null
  email?: string | null
  email_verified_at?: string | null
  name: string
  surname: string
  student_id?: string | null
  profile_img?: string | null
  role: string
  idmajor?: number | string | null
  idyear?: number | string | null
}

function sanitizeFilterValue(val: string): string {
  return val.replace(/[,()"'\\]/g, '').trim()
}

const AUTH_SELECT_COLUMNS =
  'idacc, email, email_verified_at, password_hash, apass, name, surname, student_id, profile_img, role, idmajor, idyear'

export const accountRepo = {
  async findByIdWithAuth(idacc: string): Promise<AccountRow | null> {
    if (!idacc) return null
    const db = getDb()
    const { data, error } = await db
      .from('Account')
      .select(AUTH_SELECT_COLUMNS)
      .eq('idacc', idacc)
      .limit(1)
      .maybeSingle()

    if (error || !data) return null
    return data as AccountRow
  },

  async findByEmail(email: string): Promise<AccountRow | null> {
    const normalized = email.trim().toLowerCase()
    if (!normalized) return null
    const db = getDb()
    const { data, error } = await db
      .from('Account')
      .select(AUTH_SELECT_COLUMNS)
      .ilike('email', normalized)
      .limit(1)
      .maybeSingle()

    if (error || !data) return null
    return data as AccountRow
  },

  async findByIdentifier(identifier: string): Promise<AccountRow | null> {
    const cleanId = sanitizeFilterValue(identifier)
    if (!cleanId) return null

    if (cleanId.includes('@')) {
      return await this.findByEmail(cleanId)
    }

    const db = getDb()
    const idNoHyphen = cleanId.replace(/-/g, '')
    const idWithHyphen = cleanId.includes('-')
      ? cleanId
      : (cleanId.length === 13 ? `${cleanId.slice(0, 12)}-${cleanId.slice(12)}` : cleanId)

    const { data, error } = await db
      .from('Account')
      .select(AUTH_SELECT_COLUMNS)
      .or(`student_id.eq.${cleanId},student_id.eq.${idNoHyphen},student_id.eq.${idWithHyphen}`)
      .limit(1)
      .maybeSingle()

    if (error || !data) return null
    return data as AccountRow
  },

  async createVerifiedAccount(payload: {
    idacc: string
    email: string
    passwordHash: string
    fname: string
    lname: string
    studentId?: string | null
    idmajor: string | number
    idyear?: string | number | null
    role?: string
  }): Promise<void> {
    const db = getDb()
    const normalizedEmail = payload.email.trim().toLowerCase()

    const { error } = await db.from('Account').insert({
      idacc: payload.idacc,
      email: normalizedEmail,
      email_verified_at: new Date().toISOString(),
      password_hash: payload.passwordHash,
      apass: null,
      name: payload.fname,
      surname: payload.lname,
      student_id: payload.studentId || null,
      idmajor: payload.idmajor,
      idyear: payload.idyear || null,
      role: payload.role || 'user'
    })

    if (error) throw error
  },

  async setVerifiedEmail(idacc: string, email: string): Promise<void> {
    const db = getDb()
    const normalizedEmail = email.trim().toLowerCase()
    const updatePayload: Record<string, any> = {
      email: normalizedEmail,
      email_verified_at: new Date().toISOString()
    }

    if (isProfessorRmutpEmail(normalizedEmail)) {
      const existing = await this.findByIdWithAuth(idacc)
      if (!existing?.role || existing.role.toLowerCase() !== 'admin') {
        updatePayload.role = 'professor'
      }
    }

    const { error } = await db
      .from('Account')
      .update(updatePayload)
      .eq('idacc', idacc)

    if (error) throw error
  },

  async updatePasswordHash(idacc: string, passwordHash: string, clearLegacyApass = false): Promise<void> {
    const db = getDb()
    const patch: Record<string, any> = { password_hash: passwordHash }
    if (clearLegacyApass) {
      patch.apass = null
    }
    const { error } = await db
      .from('Account')
      .update(patch)
      .eq('idacc', idacc)

    if (error) throw error
  },

  async updateProfile(
    idacc: string,
    data: {
      name: string
      surname: string
      student_id?: string
      profile_img?: string | null
      idmajor?: string | number
      idyear?: string | number
    }
  ): Promise<void> {
    const db = getDb()
    const { error } = await db
      .from('Account')
      .update(data)
      .eq('idacc', idacc)

    if (error) throw error
  },

  async listAllForAdmin() {
    const db = getDb()
    const { data, error } = await db
      .from('Account')
      .select('idacc, email, email_verified_at, name, surname, role, student_id, profile_img, idmajor, idyear, Sheet(count)')
      .order('role', { ascending: true })

    if (error) throw error
    return data || []
  },

  async countAdmins(): Promise<number> {
    const db = getDb()
    const { count, error } = await db
      .from('Account')
      .select('idacc', { count: 'exact', head: true })
      .ilike('role', 'admin')

    if (error) throw error
    return count ?? 0
  },

  async updateRole(idacc: string, role: string): Promise<void> {
    const db = getDb()
    const { error } = await db
      .from('Account')
      .update({ role })
      .eq('idacc', idacc)

    if (error) throw error
  }
}
