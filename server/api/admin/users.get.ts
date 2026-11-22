import { accountRepo } from '~/server/repositories/account'
import { requireAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return await accountRepo.listAllForAdmin()
})
