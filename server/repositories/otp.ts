import { getDb } from '../utils/db'
import type { OtpPurpose } from '../utils/otp'

export interface EmailOtpRow {
  id: number
  email: string
  purpose: OtpPurpose
  idacc: string | null
  code_hash: string
  expires_at: string
  attempts: number
  ip: string | null
  created_at: string
}

export const otpRepo = {
  async deleteForEmailPurpose(email: string, purpose: OtpPurpose): Promise<void> {
    const db = getDb()
    await db
      .from('email_otps')
      .delete()
      .ilike('email', email.trim().toLowerCase())
      .eq('purpose', purpose)
  },

  async create(payload: {
    email: string
    purpose: OtpPurpose
    idacc?: string | null
    codeHash: string
    expiresAt: string
    ip?: string | null
  }): Promise<number> {
    const db = getDb()
    const { data, error } = await db
      .from('email_otps')
      .insert({
        email: payload.email.trim().toLowerCase(),
        purpose: payload.purpose,
        idacc: payload.idacc ?? null,
        code_hash: payload.codeHash,
        expires_at: payload.expiresAt,
        ip: payload.ip ?? null
      })
      .select('id')
      .single()

    if (error || !data) {
      throw createError({
        statusCode: 500,
        statusMessage: `ไม่สามารถสร้างรหัส OTP ได้: ${error?.message || 'Unknown error'}`
      })
    }

    return data.id
  },

  async findLatest(email: string, purpose: OtpPurpose): Promise<EmailOtpRow | null> {
    const db = getDb()
    const { data, error } = await db
      .from('email_otps')
      .select('*')
      .ilike('email', email.trim().toLowerCase())
      .eq('purpose', purpose)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error || !data) return null
    return data as EmailOtpRow
  },

  async incrementAttempts(id: number, currentAttempts: number): Promise<void> {
    const db = getDb()
    await db
      .from('email_otps')
      .update({ attempts: currentAttempts + 1 })
      .eq('id', id)
  },

  async deleteById(id: number): Promise<void> {
    const db = getDb()
    await db.from('email_otps').delete().eq('id', id)
  }
}
