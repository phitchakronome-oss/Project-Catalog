import { accountRepo } from '~/server/repositories/account'
import { requireVerified } from '~/server/utils/auth'
import { getDb } from '~/server/utils/db'
import { sendCollaboratorInviteEmail } from '~/server/utils/mailer'
import { getSheetAccess } from '~/server/utils/sheetAccess'
import { normalizeEmail } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
  const user = await requireVerified(event)
  const idsheet = getRouterParam(event, 'id')
  if (!idsheet) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่พบรหัสโครงงาน' })
  }

  const access = await getSheetAccess(idsheet, user)
  if (!access) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบโครงงาน' })
  }

  if (!access.canManageAccess) {
    throw createError({ statusCode: 403, statusMessage: 'เฉพาะเจ้าของโครงงานหรือผู้ดูแลระบบเท่านั้นที่สามารถเชิญสมาชิกได้' })
  }

  const body = await readBody<{ email?: string; role?: 'editor' | 'viewer' }>(event)
  const email = normalizeEmail(body?.email || '')
  const role: 'editor' | 'viewer' = body?.role === 'viewer' ? 'viewer' : 'editor'

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกอีเมลให้ถูกต้อง' })
  }

  if (user.email && email === normalizeEmail(user.email)) {
    throw createError({ statusCode: 400, statusMessage: 'คุณเป็นเจ้าของโครงงานนี้อยู่แล้ว' })
  }

  const db = getDb()
  const targetAccount = await accountRepo.findByEmail(email)

  if (targetAccount && String(targetAccount.idacc) === String(access.sheet.idacc)) {
    throw createError({ statusCode: 400, statusMessage: 'อีเมลนี้เป็นเจ้าของโครงงานนี้อยู่แล้ว' })
  }

  const { data: inserted, error } = await db
    .from('sheet_collaborators')
    .upsert(
      {
        idsheet,
        email,
        idacc: targetAccount?.idacc || null,
        role,
        invited_by: user.idacc
      },
      { onConflict: 'idsheet,email' }
    )
    .select('*')
    .single()

  if (error) {
    throw createError({ statusCode: 500, statusMessage: `บันทึกคำเชิญไม่สำเร็จ: ${error.message}` })
  }

  // Send notification email (non-blocking if SMTP is not configured)
  let emailSent = false
  try {
    const origin = getRequestURL(event).origin
    emailSent = await sendCollaboratorInviteEmail({
      to: email,
      inviterName: `${user.name || ''} ${user.surname || ''}`.trim() || 'เจ้าของโครงงาน',
      projectName: access.sheet.sheet_name || 'โครงงานนักศึกษา RMUTP.SCI',
      role,
      projectUrl: `${origin}/content/${idsheet}`
    })
  } catch (err: any) {
    console.warn('[collaborators/invite] Email send skipped/failed:', err?.message || err)
  }

  return {
    ok: true,
    emailSent,
    collaborator: inserted
  }
})
