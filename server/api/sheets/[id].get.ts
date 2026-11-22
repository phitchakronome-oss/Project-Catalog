import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const db = getDb()
  const { data, error } = await db
    .from('Sheet')
    .select('*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name)')
    .eq('idsheet', idsheet)
    .maybeSingle()

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  if (!data) throw createError({ statusCode: 404, statusMessage: 'ไม่พบโครงงาน' })
  return data
})
