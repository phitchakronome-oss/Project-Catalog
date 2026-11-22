import { getCurrentAccount } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getCurrentAccount(event)
  return { user }
})
