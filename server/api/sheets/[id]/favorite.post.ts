import { requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const db = getDb()
  const { data: existing, error: checkErr } = await db
    .from('favsheet')
    .select('idacc')
    .eq('idsheet', idsheet)
    .eq('idacc', user.idacc)
    .limit(1)

  if (checkErr) {
    throw createError({ statusCode: 500, statusMessage: checkErr.message })
  }

  let isFavorited = false
  if (existing && existing.length > 0) {
    const { error: delErr } = await db
      .from('favsheet')
      .delete()
      .eq('idsheet', idsheet)
      .eq('idacc', user.idacc)
    if (delErr) throw createError({ statusCode: 500, statusMessage: delErr.message })
    isFavorited = false
  } else {
    const { error: insErr } = await db
      .from('favsheet')
      .insert([{ idsheet, idacc: user.idacc }])
    if (insErr) throw createError({ statusCode: 500, statusMessage: insErr.message })
    isFavorited = true
  }

  const { count } = await db
    .from('favsheet')
    .select('idacc', { count: 'exact', head: true })
    .eq('idsheet', idsheet)

  return { isFavorited, count: count ?? 0 }
})
