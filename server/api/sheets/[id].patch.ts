import { requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const db = getDb()
  const { data: existing, error: fetchErr } = await db
    .from('Sheet')
    .select('idsheet, idacc')
    .eq('idsheet', idsheet)
    .maybeSingle()

  if (fetchErr || !existing) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบโครงงานที่ต้องการแก้ไข' })
  }

  const isOwner = String(existing.idacc) === String(user.idacc)
  const isAdmin = user.role?.toLowerCase() === 'admin'
  if (!isOwner && !isAdmin) {
    throw createError({ statusCode: 403, statusMessage: 'คุณไม่มีสิทธิ์แก้ไขโครงงานนี้' })
  }

  const body = await readBody<Record<string, any>>(event)
  const updates: Record<string, any> = {}

  if (body?.sheet_name !== undefined) {
    const name = String(body.sheet_name).trim()
    if (!name) {
      throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกชื่อโครงงาน' })
    }
    updates.sheet_name = name
  }
  if (body?.description !== undefined) {
    updates.description = body.description === null ? null : String(body.description).trim()
  }
  if (body?.sheet_cover !== undefined) {
    updates.sheet_cover = body.sheet_cover
  }
  if (body?.idprofessor !== undefined) {
    updates.idprofessor = body.idprofessor || null
  }
  if (body?.idmajor !== undefined && body.idmajor) {
    updates.idmajor = body.idmajor
  }
  if (body?.file_path !== undefined) {
    updates.file_path = body.file_path ? String(body.file_path).trim() : null
  }
  if (body?.file_url !== undefined) {
    updates.file_url = body.file_url ? String(body.file_url).trim() : null
  }
  if (isAdmin) {
    if (body?.idacc !== undefined && body.idacc) {
      updates.idacc = String(body.idacc).trim()
    }
  }

  if (Object.keys(updates).length === 0) {
    return { ok: true }
  }

  const { error } = await db.from('Sheet').update(updates).eq('idsheet', idsheet)
  if (error) {
    throw createError({ statusCode: 500, statusMessage: `อัปเดตโครงงานไม่สำเร็จ: ${error.message}` })
  }

  return { ok: true }
})
