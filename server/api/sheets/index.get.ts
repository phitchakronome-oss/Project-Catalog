import { getDb } from '~/server/utils/db'

const SHEET_SELECT =
  '*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name)'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const db = getDb()

  if (query.favoritesOf) {
    const { data, error } = await db
      .from('favsheet')
      .select(`Sheet(${SHEET_SELECT})`)
      .eq('idacc', String(query.favoritesOf))

    if (error) throw createError({ statusCode: 500, statusMessage: error.message })
    return (data?.map((f: any) => f.Sheet).filter(Boolean) || [])
  }

  let req = db
    .from('Sheet')
    .select(SHEET_SELECT)
    .order('created_at', { ascending: false })

  if (query.owner) {
    req = req.eq('idacc', String(query.owner))
  }

  if (query.limit) {
    const lim = Math.min(200, Math.max(1, Number(query.limit) || 24))
    req = req.limit(lim)
  }

  const { data, error } = await req
  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data || []
})
