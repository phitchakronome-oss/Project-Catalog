import { getDb } from '~/server/utils/db'
import { ACADEMIC_YEARS, FACULTY_MAJORS } from '~/utils/academicConstants'

export default defineEventHandler(async () => {
  const db = getDb()
  const { data, error } = await db.from('Subject').select('*').order('subject_name')

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })

  return {
    majors: FACULTY_MAJORS,
    years: ACADEMIC_YEARS,
    subjects: data || []
  }
})
