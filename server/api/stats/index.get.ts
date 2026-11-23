import { getDb } from '~/server/utils/db'

export default defineEventHandler(async () => {
  const db = getDb()
  const [sheetsRes, profRes, accRes] = await Promise.all([
    db.from('Sheet').select('*', { count: 'exact', head: true }),
    db.from('Professor').select('*', { count: 'exact', head: true }),
    db.from('Account').select('*', { count: 'exact', head: true })
  ])

  return {
    projectCount: sheetsRes.count ?? 0,
    professorCount: profRes.count ?? 0,
    studentCount: accRes.count ?? 0
  }
})
