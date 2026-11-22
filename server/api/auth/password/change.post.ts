import { timingSafeEqual } from 'node:crypto'
import { accountRepo } from '~/server/repositories/account'
import { requireUser } from '~/server/utils/auth'
import { validatePassword } from '~/server/utils/validators'

function safePlaintextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ currentPassword?: string; newPassword?: string }>(event)

  const currentPassword = String(body?.currentPassword || '')
  const newPassword = String(body?.newPassword || '')

  if (!currentPassword) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกรหัสผ่านเดิม' })
  }

  const passwordErr = validatePassword(newPassword)
  if (passwordErr) {
    throw createError({ statusCode: 400, statusMessage: passwordErr })
  }

  const row = await accountRepo.findByIdWithAuth(user.idacc)
  if (!row) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบบัญชีผู้ใช้' })
  }

  let valid = false
  if (row.password_hash) {
    valid = await verifyPassword(row.password_hash, currentPassword)
  } else if (row.apass) {
    valid = safePlaintextEqual(row.apass, currentPassword)
  }

  if (!valid) {
    throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านเดิมไม่ถูกต้อง' })
  }

  const newHash = await hashPassword(newPassword)
  await accountRepo.updatePasswordHash(user.idacc, newHash, true)

  await replaceUserSession(event, {
    user: { idacc: user.idacc }
  })

  return { ok: true }
})
