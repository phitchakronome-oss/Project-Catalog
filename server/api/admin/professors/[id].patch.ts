import { requireAdmin } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const idprofessor = getRouterParam(event, 'id')
  if (!idprofessor) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสอาจารย์' })
  }

  const body = await readBody<{
    name?: string
    surname?: string
    Eng_name?: string
    professor_email?: string
    idmajor?: string
    img_professor?: string
    subjectIds?: Array<string | number>
  }>(event)

  const db = getDb()
  const cleanRow = {
    name: String(body?.name || '').trim(),
    surname: String(body?.surname || '').trim(),
    Eng_name: String(body?.Eng_name || '').trim(),
    professor_email: String(body?.professor_email || '').trim().toLowerCase(),
    idmajor: body?.idmajor || 'M01',
    img_professor: body?.img_professor || `/images/${idprofessor}.jpg`
  }

  const { error } = await db.from('Professor').update(cleanRow).eq('idprofessor', idprofessor)
  if (error) {
    throw createError({ statusCode: 500, statusMessage: `อัปเดตข้อมูลอาจารย์ไม่สำเร็จ: ${error.message}` })
  }

  if (body?.subjectIds !== undefined) {
    await db.from('professor_subject').delete().eq('idprofessor', idprofessor)
    const subjectIds = body.subjectIds.map(String)
    if (subjectIds.length > 0) {
      const { data: maxRow } = await db
        .from('professor_subject')
        .select('id')
        .order('id', { ascending: false })
        .limit(1)
        .maybeSingle()

      let nextId = (Number(maxRow?.id) || 0) + 1
      await db.from('professor_subject').insert(
        subjectIds.map((sid) => ({
          id: nextId++,
          idprofessor,
          idsubject: sid
        }))
      )
    }
  }

  return { ok: true, professor: { idprofessor, ...cleanRow } }
})
