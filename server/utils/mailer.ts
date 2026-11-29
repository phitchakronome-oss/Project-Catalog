import nodemailer from 'nodemailer'
import type { OtpPurpose } from './otp'

const PURPOSE_TEXT: Record<OtpPurpose, { subject: string; heading: string; description: string }> = {
  register: {
    subject: '[RMUTP.SCI] รหัสยืนยันการสมัครสมาชิก (6 หลัก)',
    heading: 'ยืนยันอีเมลเพื่อสมัครสมาชิก',
    description: 'กรุณานำรหัสยืนยัน 6 หลักด้านล่างไปกรอกในเว็บไซต์เพื่อดำเนินการสมัครสมาชิกและตั้งรหัสผ่าน'
  },
  verify_email: {
    subject: '[RMUTP.SCI] รหัสยืนยันอีเมล @rmutp.ac.th (6 หลัก)',
    heading: 'ยืนยันอีเมลนักศึกษา มทร.พระนคร',
    description: 'กรุณานำรหัสยืนยัน 6 หลักด้านล่างไปกรอกในเว็บไซต์เพื่อยืนยันบัญชีของคุณสำหรับสิทธิ์การอัปโหลดผลงาน'
  },
  reset_password: {
    subject: '[RMUTP.SCI] รหัสยืนยันการตั้งรหัสผ่านใหม่ (6 หลัก)',
    heading: 'รีเซ็ตรหัสผ่าน',
    description: 'กรุณานำรหัสยืนยัน 6 หลักด้านล่างไปกรอกในเว็บไซต์เพื่อตั้งรหัสผ่านใหม่'
  }
}

export async function sendOtpEmail(to: string, code: string, purpose: OtpPurpose): Promise<void> {
  const config = useRuntimeConfig()
  const host = config.smtpHost || 'smtp.gmail.com'
  const port = Number(config.smtpPort || 465)
  const user = config.smtpUser
  const pass = String(config.smtpPass || '').replace(/\s+/g, '')
  const from = config.smtpFrom || `RMUTP.SCI <${user}>`

  if (!user || !pass) {
    throw createError({
      statusCode: 500,
      statusMessage: 'ระบบส่งอีเมลยังไม่ได้ตั้งค่า (SMTP_USER / SMTP_PASS)'
    })
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  })

  const copy = PURPOSE_TEXT[purpose]
  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
      <div style="text-align: center; margin-bottom: 16px;">
        <span style="display: inline-block; padding: 6px 14px; background: #0f766e; color: #ffffff; border-radius: 999px; font-weight: 700; font-size: 13px;">RMUTP.SCI</span>
      </div>
      <h2 style="margin: 0 0 8px; color: #111827; font-size: 20px; text-align: center;">${copy.heading}</h2>
      <p style="margin: 0 0 20px; color: #4b5563; font-size: 14px; line-height: 1.6; text-align: center;">
        ${copy.description}
      </p>
      <div style="background: #f3f4f6; border-radius: 10px; padding: 18px; text-align: center; margin-bottom: 20px;">
        <div style="font-size: 32px; font-weight: 800; letter-spacing: 10px; color: #0f766e; font-family: monospace;">${code}</div>
      </div>
      <p style="margin: 0; color: #6b7280; font-size: 12px; text-align: center; line-height: 1.5;">
        รหัสนี้มีอายุการใช้งาน <strong>10 นาที</strong> และใช้ได้เพียงครั้งเดียว<br/>
        หากคุณไม่ได้เป็นผู้ร้องขอ สามารถเพิกเฉยต่ออีเมลนี้ได้ทันที
      </p>
    </div>
  `

  await transporter.sendMail({
    from,
    to,
    subject: copy.subject,
    text: `${copy.heading}\n\nรหัสยืนยันของคุณคือ: ${code}\nรหัสมีอายุ 10 นาที\n\nหากคุณไม่ได้เป็นผู้ร้องขอ โปรดเพิกเฉยต่ออีเมลนี้`,
    html
  })
}

export async function sendCollaboratorInviteEmail(params: {
  to: string
  inviterName: string
  projectName: string
  role: 'editor' | 'viewer'
  projectUrl: string
}): Promise<boolean> {
  const config = useRuntimeConfig()
  const host = config.smtpHost || 'smtp.gmail.com'
  const port = Number(config.smtpPort || 465)
  const user = config.smtpUser
  const pass = String(config.smtpPass || '').replace(/\s+/g, '')
  const from = config.smtpFrom || `RMUTP.SCI <${user}>`

  if (!user || !pass) {
    return false
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  })

  const roleText = params.role === 'editor' ? 'แก้ไขและดูแลโครงงานได้' : 'ดูข้อมูลโครงงานได้'
  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
      <div style="text-align: center; margin-bottom: 16px;">
        <span style="display: inline-block; padding: 6px 14px; background: #582C83; color: #ffffff; border-radius: 999px; font-weight: 700; font-size: 13px;">RMUTP.SCI</span>
      </div>
      <h2 style="margin: 0 0 10px; color: #111827; font-size: 19px; text-align: center;">คุณได้รับเชิญให้เข้าร่วมดูแลโครงงาน</h2>
      <p style="margin: 0 0 16px; color: #4b5563; font-size: 14px; line-height: 1.6; text-align: center;">
        <strong>${params.inviterName}</strong> ได้เชิญคุณเข้ามามีสิทธิ์ <strong>${roleText}</strong> ในโครงงาน:
      </p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; text-align: center; margin-bottom: 20px;">
        <div style="font-size: 15px; font-weight: 700; color: #0f172a;">${params.projectName}</div>
      </div>
      <div style="text-align: center;">
        <a href="${params.projectUrl}" style="display: inline-block; padding: 11px 24px; background: #0f172a; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px;">เปิดดูโครงงาน</a>
      </div>
    </div>
  `

  await transporter.sendMail({
    from,
    to: params.to,
    subject: `[RMUTP.SCI] คำเชิญร่วมดูแลโครงงาน: ${params.projectName}`,
    text: `${params.inviterName} ได้เชิญคุณเข้ามามีสิทธิ์${roleText}ในโครงงาน "${params.projectName}"\nเปิดดูได้ที่: ${params.projectUrl}`,
    html
  })
  return true
}
