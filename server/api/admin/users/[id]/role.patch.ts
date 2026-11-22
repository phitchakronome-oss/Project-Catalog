import { accountRepo } from '~/server/repositories/account'
import { requireAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const targetId = getRouterParam(event, 'id')
  const body = await readBody<{ role?: string }>(event)
  const role = String(body?.role || '').trim().toLowerCase()

  if (!targetId) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสผู้ใช้งาน' })
  }
  if (role !== 'admin' && role !== 'user') {
    throw createError({ statusCode: 400, statusMessage: 'สิทธิ์การใช้งานต้องเป็น admin หรือ user เท่านั้น' })
  }

  if (targetId === admin.idacc && role !== 'admin') {
    const adminCount = await accountRepo.countAdmins()
    if (adminCount <= 1) {
      throw createError({
        statusCode: 400,
        statusMessage: 'ไม่สามารถลดสิทธิ์ผู้ดูแลระบบคนสุดท้ายได้'
      })
    }
  }

  await accountRepo.updateRole(targetId, role)
  return { ok: true }
})
