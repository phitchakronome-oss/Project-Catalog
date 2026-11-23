import { getCurrentAccount } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const [user, db] = await Promise.all([getCurrentAccount(event), Promise.resolve(getDb())])
  const { data, error } = await db
    .from('favsheet')
    .select('idacc')
    .eq('idsheet', idsheet)

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message })
  }

  const rows = data || []
  return {
    count: rows.length,
    isFavorited: user ? rows.some((r: any) => String(r.idacc) === String(user.idacc)) : false
  }
})
