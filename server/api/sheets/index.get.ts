import { getDb } from '~/server/utils/db'
import { getMajorById } from '~/utils/academicConstants'

const SHEET_SELECT =
  '*, Account(name, surname, idyear), Professor(idprofessor, name, surname, Eng_name)'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const db = getDb()

  if (query.favoritesOf) {
    const { data, error } = await db
      .from('favsheet')
      .select(`Sheet(${SHEET_SELECT})`)
      .eq('idacc', String(query.favoritesOf))

    if (error) throw createError({ statusCode: 500, statusMessage: error.message })
    return (data?.map((f: any) => f.Sheet).filter(Boolean) || []).map((s: any) => ({
      ...s,
      Major: getMajorById(s.idmajor)
    }))
  }

  let req = db
    .from('Sheet')
    .select(SHEET_SELECT)
    .order('created_at', { ascending: false })

  if (query.owner) {
    const ownerId = String(query.owner)
    const { data: collabRows } = await db
      .from('sheet_collaborators')
      .select('idsheet')
      .eq('idacc', ownerId)
      .eq('role', 'editor')
    const collabIds = (collabRows || []).map((c: any) => c.idsheet).filter(Boolean)
    if (collabIds.length > 0) {
      req = req.or(`idacc.eq.${ownerId},idsheet.in.(${collabIds.join(',')})`)
    } else {
      req = req.eq('idacc', ownerId)
    }
  }

  if (query.q) {
    const cleanQ = String(query.q).trim()
    if (cleanQ) {
      req = req.ilike('sheet_name', `%${cleanQ}%`)
    }
  }

  if (query.limit) {
    const lim = Math.min(1000, Math.max(1, Number(query.limit) || 24))
    req = req.limit(lim)
  }

  const [{ data, error }, { data: favRows }] = await Promise.all([
    req,
    db.from('favsheet').select('idsheet')
  ])

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })

  const favMap = new Map<string, number>()
  for (const row of favRows || []) {
    const key = String((row as any).idsheet || '')
    if (key) favMap.set(key, (favMap.get(key) || 0) + 1)
  }

  return (data || []).map((s: any) => ({
    ...s,
    Major: getMajorById(s.idmajor),
    favCount: favMap.get(String(s.idsheet || '')) || 0
  }))
})
