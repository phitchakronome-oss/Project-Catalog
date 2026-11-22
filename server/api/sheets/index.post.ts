import { requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'
import { removeStorageFiles } from '~/server/utils/storage'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const body = await readBody<{
    sheet_name?: string
    description?: string | null
    file_path?: string
    file_url?: string
    sheet_cover?: string | null
    idsubject?: string | number | null
    idprofessor?: string | number | null
    idmajor?: string | number | null
  }>(event)

  const sheetName = String(body?.sheet_name || '').trim()
  const filePath = String(body?.file_path || '').trim()
  const fileUrl = String(body?.file_url || '').trim()

  if (!sheetName || !filePath || !fileUrl) {
    throw createError({ statusCode: 400, statusMessage: 'ข้อมูลโครงงานไม่ครบถ้วน' })
  }

  // Ensure the uploaded file path belongs to the authenticated user
  if (!filePath.startsWith(`${user.idacc}/`)) {
    throw createError({ statusCode: 403, statusMessage: 'สิทธิ์การเข้าถึงไฟล์ไม่ถูกต้อง' })
  }

  const db = getDb()
  const insertPayload = {
    sheet_name: sheetName,
    description: body?.description ? String(body.description).trim() : null,
    file_path: filePath,
    file_url: fileUrl,
    sheet_cover: body?.sheet_cover || null,
    idsubject: body?.idsubject || null,
    idprofessor: body?.idprofessor || null,
    idmajor: body?.idmajor || user.idmajor || 'M01',
    idacc: user.idacc
  }

  const { data, error } = await db.from('Sheet').insert([insertPayload]).select('*').single()

  if (error) {
    await removeStorageFiles('sheets', [filePath])
    throw createError({ statusCode: 500, statusMessage: `บันทึกข้อมูลไม่สำเร็จ: ${error.message}` })
  }

  return { ok: true, sheet: data }
})
