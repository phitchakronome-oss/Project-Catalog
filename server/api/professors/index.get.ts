import { getAllProfessorsWithDetails } from '~/server/utils/professors'

export default defineEventHandler(async () => {
  return await getAllProfessorsWithDetails()
})
