import { timingSafeEqual } from 'node:crypto'
import { accountRepo } from '~/server/repositories/account'
import { findAccountById } from '~/server/utils/auth'
import { checkAndHitRateLimit, clearRateBucket, recordRateHit } from '~/server/utils/rateLimit'
import { isProfessorRmutpEmail } from '~/server/utils/validators'

function safePlaintextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ identifier?: string; password?: string }>(event)
  const identifier = String(body?.identifier || '').trim()
  const password = String(body?.password || '')

  if (!identifier || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'กรุณากรอกอีเมล/รหัสนักศึกษา และรหัสผ่าน'
    })
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const rateBucket = `login:${identifier.toLowerCase()}:${ip}`

  const limitCheck = await checkAndHitRateLimit(rateBucket, 10, 15 * 60, { recordOnAllow: false })
  if (!limitCheck.allowed) {
    throw createError({
      statusCode: 429,
      statusMessage: 'เข้าสู่ระบบผิดพลาดหลายครั้ง กรุณารอสักครู่แล้วลองใหม่'
    })
  }

  const row = await accountRepo.findByIdentifier(identifier)
  let valid = false

  if (row) {
    if (row.password_hash) {
      valid = await verifyPassword(row.password_hash, password)
    } else if (row.apass) {
      // Lazy migration for legacy plaintext accounts
      valid = safePlaintextEqual(row.apass, password)
      if (valid) {
        const newHash = await hashPassword(password)
        await accountRepo.updatePasswordHash(row.idacc, newHash, true)
      }
    }
  }

  if (!valid || !row) {
    await recordRateHit(rateBucket)
    throw createError({
      statusCode: 401,
      statusMessage: 'อีเมล/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง'
    })
  }

  await clearRateBucket(rateBucket).catch(() => {})

  // Auto-assign professor role if email uses dot separator (e.g. sirichai.s@rmutp.ac.th)
  if (
    row.email &&
    isProfessorRmutpEmail(row.email) &&
    (!row.role || row.role.toLowerCase() === 'user')
  ) {
    await accountRepo.updateRole(row.idacc, 'professor')
  }

  await replaceUserSession(event, {
    user: { idacc: row.idacc }
  })

  const account = await findAccountById(row.idacc)
  return { ok: true, user: account }
})
