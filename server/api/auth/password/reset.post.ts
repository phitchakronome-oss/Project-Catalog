import { accountRepo } from '~/server/repositories/account'
import { findAccountById } from '~/server/utils/auth'
import { validatePassword } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const pending = (session as any)?.pendingAuth as
    | { email?: string; purpose?: string; expiresAt?: number }
    | undefined

  if (!pending || pending.purpose !== 'reset_password' || !pending.email || !pending.expiresAt || pending.expiresAt < Date.now()) {
    throw createError({
      statusCode: 401,
      statusMessage: 'กรุณายืนยันรหัส OTP ก่อนตั้งรหัสผ่านใหม่'
    })
  }

  const body = await readBody<{ password?: string }>(event)
  const passwordErr = validatePassword(body?.password || '')
  if (passwordErr) {
    throw createError({ statusCode: 400, statusMessage: passwordErr })
  }

  const row = await accountRepo.findByEmail(pending.email)
  if (!row || !row.email_verified_at) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบบัญชีที่ยืนยันอีเมลนี้แล้ว' })
  }

  const newHash = await hashPassword(body!.password!)
  await accountRepo.updatePasswordHash(row.idacc, newHash, true)

  await replaceUserSession(event, {
    user: { idacc: row.idacc }
  })

  const account = await findAccountById(row.idacc)
  return { ok: true, user: account }
})
