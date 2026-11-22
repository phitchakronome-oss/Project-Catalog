import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

export type OtpPurpose = 'register' | 'verify_email' | 'reset_password'

export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0')
}

function getOtpSecret(): string {
  const config = useRuntimeConfig()
  const secret = config.otpSecret
  if (!secret || secret.length < 16) {
    throw createError({
      statusCode: 500,
      statusMessage: 'OTP_SECRET is not configured properly.'
    })
  }
  return secret
}

export function hashOtpCode(email: string, purpose: OtpPurpose, code: string): string {
  const secret = getOtpSecret()
  return createHmac('sha256', secret)
    .update(`${email.trim().toLowerCase()}:${purpose}:${code.trim()}`)
    .digest('hex')
}

export function verifyOtpHash(email: string, purpose: OtpPurpose, code: string, expectedHash: string): boolean {
  const candidate = hashOtpCode(email, purpose, code)
  const a = Buffer.from(candidate, 'hex')
  const b = Buffer.from(expectedHash, 'hex')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
