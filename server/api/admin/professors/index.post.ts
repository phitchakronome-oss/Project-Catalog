import { requireAdmin } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

async function syncProfessorSubjects(idprofessor: string, subjectIds: string[]) {
  const db = getDb()
  await db.from('professor_subject').delete().eq('idprofessor', idprofessor)
  if (!subjectIds.length) return

  const { data: maxRow } = await db
    .from('professor_subject')
    .select('id')
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle()

  let nextId = (Number(maxRow?.id) || 0) + 1
  const rows = subjectIds.map((sid) => ({
    id: nextId++,
    idprofessor,
    idsubject: sid
  }))
  await db.from('professor_subject').insert(rows)
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody<{
    idprofessor?: string
    name?: string
    surname?: string
    Eng_name?: string
    professor_email?: string
    idmajor?: string
    img_professor?: string
    subjectIds?: Array<string | number>
  }>(event)

  const db = getDb()
  let idprofessor = String(body?.idprofessor || '').trim()

  if (!idprofessor) {
    const { data: rows } = await db.from('Professor').select('idprofessor')
    let maxNum = 0
    for (const r of rows || []) {
      const n = parseInt(String(r.idprofessor).replace(/\D/g, ''), 10)
      if (!Number.isNaN(n) && n > maxNum) maxNum = n
    }
    idprofessor = `P${String(maxNum + 1).padStart(2, '0')}`
  }

  const cleanRow = {
    idprofessor,
    name: String(body?.name || '').trim(),
    surname: String(body?.surname || '').trim(),
    Eng_name: String(body?.Eng_name || '').trim(),
    professor_email: String(body?.professor_email || '').trim().toLowerCase(),
    idmajor: body?.idmajor || 'M01',
    img_professor: body?.img_professor || '/images/Exprofile.png'
  }

  if (!cleanRow.name) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกชื่ออาจารย์' })
  }

  const { error } = await db.from('Professor').upsert(cleanRow, { onConflict: 'idprofessor' })
  if (error) {
    throw createError({ statusCode: 500, statusMessage: `บันทึกข้อมูลอาจารย์ไม่สำเร็จ: ${error.message}` })
  }

  const subjectIds = (body?.subjectIds || []).map(String)
  await syncProfessorSubjects(idprofessor, subjectIds)

  return { ok: true, professor: cleanRow }
})
