import { accountRepo } from '~/server/repositories/account'
import { findAccountById, requireUser } from '~/server/utils/auth'
import { validateStudentId } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{
    name?: string
    surname?: string
    student_id?: string
    profile_img?: string | null
    idmajor?: string | number
    idyear?: string | number
  }>(event)

  const name = String(body?.name || '').trim()
  const surname = String(body?.surname || '').trim()
  if (!name || !surname) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกชื่อและนามสกุล' })
  }

  const patch: {
    name: string
    surname: string
    student_id?: string
    profile_img?: string | null
    idmajor?: string | number
    idyear?: string | number
  } = { name, surname }

  if (body?.student_id !== undefined) {
    const sid = validateStudentId(body.student_id)
    if (!sid.valid) {
      throw createError({ statusCode: 400, statusMessage: 'รหัสนักศึกษาต้องเป็นตัวเลข 12–13 หลัก' })
    }
    patch.student_id = sid.formatted
  }

  if (body?.profile_img !== undefined) {
    patch.profile_img = body.profile_img
  }
  if (body?.idmajor !== undefined) {
    patch.idmajor = body.idmajor
  }
  if (body?.idyear !== undefined) {
    patch.idyear = body.idyear
  }

  await accountRepo.updateProfile(user.idacc, patch)
  const updated = await findAccountById(user.idacc)
  return { ok: true, user: updated }
})
