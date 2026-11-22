import { requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'
import { removeStorageFiles } from '~/server/utils/storage'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const db = getDb()
  const { data: existing, error: fetchErr } = await db
    .from('Sheet')
    .select('idsheet, idacc, file_path')
    .eq('idsheet', idsheet)
    .maybeSingle()

  if (fetchErr || !existing) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบโครงงานที่ต้องการลบ' })
  }

  const isOwner = String(existing.idacc) === String(user.idacc)
  const isAdmin = user.role?.toLowerCase() === 'admin'
  if (!isOwner && !isAdmin) {
    throw createError({ statusCode: 403, statusMessage: 'คุณไม่มีสิทธิ์ลบโครงงานนี้' })
  }

  await Promise.allSettled([
    db.from('comment').delete().eq('idsheet', idsheet),
    db.from('favsheet').delete().eq('idsheet', idsheet),
    db.from('Favorite').delete().eq('idsheet', idsheet)
  ])

  const { error: delErr } = await db.from('Sheet').delete().eq('idsheet', idsheet)
  if (delErr) {
    throw createError({ statusCode: 500, statusMessage: `ลบโครงงานไม่สำเร็จ: ${delErr.message}` })
  }

  if (existing.file_path) {
    await removeStorageFiles('sheets', [existing.file_path])
  }

  return { ok: true }
})
