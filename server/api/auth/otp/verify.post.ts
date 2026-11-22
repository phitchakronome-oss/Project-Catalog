import { accountRepo } from '~/server/repositories/account'
import { otpRepo } from '~/server/repositories/otp'
import { formatSafeAccount, findAccountById, requireUser } from '~/server/utils/auth'
import { verifyOtpHash, type OtpPurpose } from '~/server/utils/otp'
import { isRmutpEmail, normalizeEmail } from '~/server/utils/validators'

const VALID_PURPOSES: OtpPurpose[] = ['register', 'verify_email', 'reset_password']

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string; purpose?: OtpPurpose; code?: string }>(event)
  const email = normalizeEmail(body?.email || '')
  const purpose = body?.purpose
  const code = String(body?.code || '').trim()

  if (!purpose || !VALID_PURPOSES.includes(purpose)) {
    throw createError({ statusCode: 400, statusMessage: 'ประเภทคำขอไม่ถูกต้อง' })
  }
  if (!isRmutpEmail(email)) {
    throw createError({ statusCode: 400, statusMessage: 'รูปแบบอีเมล @rmutp.ac.th ไม่ถูกต้อง' })
  }
  if (!/^\d{6}$/.test(code)) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกรหัสยืนยัน 6 หลัก' })
  }

  let currentUserId: string | null = null
  if (purpose === 'verify_email') {
    const user = await requireUser(event)
    currentUserId = user.idacc
  }

  const record = await otpRepo.findLatest(email, purpose)
  if (!record) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสยืนยัน กรุณาขอรหัสใหม่อีกครั้ง' })
  }

  if (new Date(record.expires_at).getTime() < Date.now()) {
    await otpRepo.deleteById(record.id).catch(() => {})
    throw createError({ statusCode: 400, statusMessage: 'รหัสยืนยันหมดอายุแล้ว กรุณาขอรหัสใหม่' })
  }

  if (record.attempts >= 5) {
    throw createError({
      statusCode: 429,
      statusMessage: 'กรอกรหัสผิดเกินจำนวนครั้งที่กำหนด กรุณาขอรหัสใหม่อีกครั้ง'
    })
  }

  if (purpose === 'verify_email' && record.idacc && record.idacc !== currentUserId) {
    throw createError({ statusCode: 403, statusMessage: 'รหัสยืนยันนี้ไม่ได้ออกให้บัญชีปัจจุบัน' })
  }

  const valid = verifyOtpHash(email, purpose, code, record.code_hash)
  if (!valid) {
    await otpRepo.incrementAttempts(record.id, record.attempts)
    const remaining = Math.max(0, 4 - record.attempts)
    throw createError({
      statusCode: 400,
      statusMessage: remaining > 0
        ? `รหัสยืนยันไม่ถูกต้อง (เหลือโอกาสอีก ${remaining} ครั้ง)`
        : 'กรอกรหัสผิดเกินจำนวนครั้งที่กำหนด กรุณาขอรหัสใหม่อีกครั้ง'
    })
  }

  // Consume OTP immediately
  await otpRepo.deleteById(record.id)

  if (purpose === 'verify_email' && currentUserId) {
    const existing = await accountRepo.findByEmail(email)
    if (existing && existing.idacc !== currentUserId) {
      throw createError({ statusCode: 409, statusMessage: 'อีเมลนี้ถูกเชื่อมต่อกับบัญชีอื่นแล้ว' })
    }
    await accountRepo.setVerifiedEmail(currentUserId, email)
    const updated = await findAccountById(currentUserId)
    return {
      ok: true,
      purpose,
      user: updated ? formatSafeAccount(updated) : null
    }
  }

  // For register / reset_password: store pending verified email in encrypted session for 15 minutes
  const existingSession = await getUserSession(event)
  await replaceUserSession(event, {
    ...existingSession,
    pendingAuth: {
      email,
      purpose,
      expiresAt: Date.now() + 15 * 60 * 1000
    }
  })

  return { ok: true, purpose, email }
})
