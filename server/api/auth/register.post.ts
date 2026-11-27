import { randomUUID } from 'node:crypto'
import { accountRepo } from '~/server/repositories/account'
import { findAccountById } from '~/server/utils/auth'
import { isProfessorRmutpEmail, isRmutpEmail, validatePassword, validateStudentId } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const pending = (session as any)?.pendingAuth as
    | { email?: string; purpose?: string; expiresAt?: number }
    | undefined

  if (!pending || pending.purpose !== 'register' || !pending.email || !pending.expiresAt || pending.expiresAt < Date.now()) {
    throw createError({
      statusCode: 401,
      statusMessage: 'กรุณายืนยันอีเมล @rmutp.ac.th ด้วยรหัส 6 หลักก่อนสมัครสมาชิก'
    })
  }

  const email = pending.email.trim().toLowerCase()
  if (!isRmutpEmail(email)) {
    throw createError({ statusCode: 400, statusMessage: 'อีเมลไม่ถูกต้อง' })
  }

  const body = await readBody<{
    password?: string
    fname?: string
    lname?: string
    studentId?: string
    idmajor?: string | number
    idyear?: string | number
  }>(event)

  const passwordErr = validatePassword(body?.password || '')
  if (passwordErr) {
    throw createError({ statusCode: 400, statusMessage: passwordErr })
  }

  const fname = String(body?.fname || '').trim()
  const lname = String(body?.lname || '').trim()
  if (!fname || !lname) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกชื่อและนามสกุล' })
  }

  const isProfessor = isProfessorRmutpEmail(email)
  const role = isProfessor ? 'professor' : 'user'

  let formattedStudentId: string | null = null
  if (!isProfessor) {
    const sid = validateStudentId(body?.studentId || '')
    if (!sid.valid) {
      throw createError({
        statusCode: 400,
        statusMessage: 'กรุณากรอกรหัสนักศึกษาให้ถูกต้อง (12–13 หลัก)'
      })
    }
    formattedStudentId = sid.formatted
  }

  if (!body?.idmajor || (!isProfessor && !body?.idyear)) {
    throw createError({
      statusCode: 400,
      statusMessage: isProfessor ? 'กรุณาเลือกสาขาวิชา' : 'กรุณาเลือกสาขาวิชาและปีการศึกษา'
    })
  }

  const existing = await accountRepo.findByEmail(email)
  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ'
    })
  }

  const idacc = randomUUID()
  const passwordHash = await hashPassword(body!.password!)

  await accountRepo.createVerifiedAccount({
    idacc,
    email,
    passwordHash,
    fname,
    lname,
    studentId: formattedStudentId,
    idmajor: body.idmajor,
    idyear: isProfessor ? null : body.idyear,
    role
  })

  await replaceUserSession(event, {
    user: { idacc }
  })

  const account = await findAccountById(idacc)
  return { ok: true, user: account }
})
