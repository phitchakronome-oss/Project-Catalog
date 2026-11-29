import { requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'
import { getSheetAccess } from '~/server/utils/sheetAccess'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const idsheet = getRouterParam(event, 'id')
  const collabId = getRouterParam(event, 'collabId')

  if (!idsheet || !collabId) {
    throw createError({ statusCode: 400, statusMessage: 'ข้อมูลคำขอไม่ครบถ้วน' })
  }

  const access = await getSheetAccess(idsheet, user)
  if (!access) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบโครงงาน' })
  }

  if (!access.canManageAccess) {
    throw createError({ statusCode: 403, statusMessage: 'เฉพาะเจ้าของโครงงานหรือผู้ดูแลระบบเท่านั้น' })
  }

  const body = await readBody<{ role?: string }>(event)
  const role = body?.role === 'viewer' ? 'viewer' : body?.role === 'editor' ? 'editor' : null
  if (!role) {
    throw createError({ statusCode: 400, statusMessage: 'สิทธิ์ต้องเป็น editor หรือ viewer เท่านั้น' })
  }

  const db = getDb()
  const { error } = await db
    .from('sheet_collaborators')
    .update({ role })
    .eq('id', collabId)
    .eq('idsheet', idsheet)

  if (error) {
    throw createError({ statusCode: 500, statusMessage: `อัปเดตสิทธิ์ไม่สำเร็จ: ${error.message}` })
  }

  return { ok: true }
})
