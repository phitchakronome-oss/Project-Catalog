import { getDb } from '~/server/utils/db'

export default defineEventHandler(async () => {
  const db = getDb()
  const [majorsRes, yearsRes, subjectsRes] = await Promise.all([
    db.from('Major').select('*').order('idmajor'),
    db.from('Year').select('*').order('idyear'),
    db.from('Subject').select('*').order('subject_name')
  ])

  if (majorsRes.error) throw createError({ statusCode: 500, statusMessage: majorsRes.error.message })
  if (yearsRes.error) throw createError({ statusCode: 500, statusMessage: yearsRes.error.message })
  if (subjectsRes.error) throw createError({ statusCode: 500, statusMessage: subjectsRes.error.message })

  return {
    majors: majorsRes.data || [],
    years: yearsRes.data || [],
    subjects: subjectsRes.data || []
  }
})
