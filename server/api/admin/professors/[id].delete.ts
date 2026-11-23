import { requireAdmin } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const idprofessor = getRouterParam(event, 'id')
  if (!idprofessor) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสอาจารย์' })
  }

  const db = getDb()
  await db.from('Sheet').update({ idprofessor: null }).eq('idprofessor', idprofessor)
  await db.from('professor_subject').delete().eq('idprofessor', idprofessor)
  const { error } = await db.from('Professor').delete().eq('idprofessor', idprofessor)
  if (error) {
    throw createError({ statusCode: 500, statusMessage: `ลบข้อมูลอาจารย์ไม่สำเร็จ: ${error.message}` })
  }

  return { ok: true }
})
