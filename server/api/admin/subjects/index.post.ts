import { requireAdmin } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody<{ subject_name?: string; idsubject?: string; idyear?: string }>(event)
  const subjectName = String(body?.subject_name || '').trim()
  if (!subjectName) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกชื่อรายวิชา' })
  }

  const db = getDb()
  let idsubject = String(body?.idsubject || '').trim()
  if (!idsubject) {
    const { data: existing } = await db.from('Subject').select('idsubject')
    let maxNum = 0
    for (const row of existing || []) {
      const m = String(row.idsubject || '').match(/(\d+)$/)
      if (m) {
        const n = parseInt(m[1], 10)
        if (!Number.isNaN(n) && n > maxNum) maxNum = n
      }
    }
    idsubject = `ST${String(maxNum + 1).padStart(7, '0')}`
  }

  const { data, error } = await db
    .from('Subject')
    .insert({
      idsubject,
      subject_name: subjectName,
      idyear: body?.idyear || 'Y01'
    })
    .select('*')
    .single()

  if (error) {
    throw createError({ statusCode: 500, statusMessage: `เพิ่มรายวิชาไม่สำเร็จ: ${error.message}` })
  }

  return data
})
