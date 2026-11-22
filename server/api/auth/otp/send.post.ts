import { accountRepo } from '~/server/repositories/account'
import { otpRepo } from '~/server/repositories/otp'
import { requireUser } from '~/server/utils/auth'
import { sendOtpEmail } from '~/server/utils/mailer'
import { generateOtpCode, hashOtpCode, type OtpPurpose } from '~/server/utils/otp'
import { checkAndHitRateLimit, cleanupOldAuthRecords } from '~/server/utils/rateLimit'
import { isRmutpEmail, normalizeEmail } from '~/server/utils/validators'

const VALID_PURPOSES: OtpPurpose[] = ['register', 'verify_email', 'reset_password']

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string; purpose?: OtpPurpose }>(event)
  const email = normalizeEmail(body?.email || '')
  const purpose = body?.purpose

  if (!purpose || !VALID_PURPOSES.includes(purpose)) {
    throw createError({ statusCode: 400, statusMessage: 'ประเภทคำขอไม่ถูกต้อง' })
  }

  if (!isRmutpEmail(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'อนุญาตเฉพาะอีเมลของมหาวิทยาลัย (@rmutp.ac.th) เท่านั้น'
    })
  }

  let targetIdacc: string | null = null
  if (purpose === 'verify_email') {
    const user = await requireUser(event)
    targetIdacc = user.idacc
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'

  // Rate limits: 60s cooldown per email+purpose, 5/hr per email, 20/hr per IP
  const cooldown = await checkAndHitRateLimit(`otp:cooldown:${purpose}:${email}`, 1, 60)
  if (!cooldown.allowed) {
    throw createError({
      statusCode: 429,
      statusMessage: `กรุณารอ ${cooldown.retryAfterSec} วินาที ก่อนขอรหัสใหม่อีกครั้ง`
    })
  }

  const emailHourly = await checkAndHitRateLimit(`otp:email:${email}`, 5, 3600)
  if (!emailHourly.allowed) {
    throw createError({
      statusCode: 429,
      statusMessage: 'ขอรหัสยืนยันเกินจำนวนที่กำหนด กรุณาลองใหม่ในอีก 1 ชั่วโมง'
    })
  }

  const ipHourly = await checkAndHitRateLimit(`otp:ip:${ip}`, 20, 3600)
  if (!ipHourly.allowed) {
    throw createError({
      statusCode: 429,
      statusMessage: 'คำขอจากเครือข่ายนี้มากเกินไป กรุณาลองใหม่ภายหลัง'
    })
  }

  // Opportunistic cleanup of old OTP/rate-limit records
  await cleanupOldAuthRecords().catch(() => {})

  const existing = await accountRepo.findByEmail(email)

  if (purpose === 'register' && existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบหรือกดลืมรหัสผ่าน'
    })
  }

  if (purpose === 'verify_email') {
    if (existing && existing.idacc !== targetIdacc) {
      throw createError({
        statusCode: 409,
        statusMessage: 'อีเมลนี้ถูกเชื่อมต่อกับบัญชีอื่นแล้ว'
      })
    }
  }

  if (purpose === 'reset_password') {
    // Do not reveal whether account exists
    if (!existing || !existing.email_verified_at) {
      return { ok: true, resendIn: 60 }
    }
  }

  const code = generateOtpCode()
  const codeHash = hashOtpCode(email, purpose, code)
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

  await otpRepo.deleteForEmailPurpose(email, purpose)
  const otpId = await otpRepo.create({
    email,
    purpose,
    idacc: targetIdacc,
    codeHash,
    expiresAt,
    ip
  })

  try {
    await sendOtpEmail(email, code, purpose)
  } catch (err: any) {
    await otpRepo.deleteById(otpId).catch(() => {})
    console.error('[otp/send] SMTP error:', err?.message || err)
    throw createError({
      statusCode: 502,
      statusMessage: 'ไม่สามารถส่งอีเมลยืนยันได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'
    })
  }

  return { ok: true, resendIn: 60 }
})
