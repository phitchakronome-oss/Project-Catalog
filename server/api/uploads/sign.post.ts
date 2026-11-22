import { randomUUID } from 'node:crypto'
import { requireAdmin, requireUser, requireVerified } from '~/server/utils/auth'
import { createSignedUpload } from '~/server/utils/storage'

type UploadKind = 'sheet' | 'banner' | 'avatar' | 'professor'

const RULES: Record<
  UploadKind,
  { bucket: string; maxBytes: number; mimes: string[]; exts: string[] }
> = {
  sheet: {
    bucket: 'sheets',
    maxBytes: 25 * 1024 * 1024, // 25MB
    mimes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png',
      'image/webp'
    ],
    exts: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'webp']
  },
  banner: {
    bucket: 'sheets',
    maxBytes: 5 * 1024 * 1024,
    mimes: ['image/jpeg', 'image/png', 'image/webp'],
    exts: ['jpg', 'jpeg', 'png', 'webp']
  },
  avatar: {
    bucket: 'profile',
    maxBytes: 5 * 1024 * 1024,
    mimes: ['image/jpeg', 'image/png', 'image/webp'],
    exts: ['jpg', 'jpeg', 'png', 'webp']
  },
  professor: {
    bucket: 'profile',
    maxBytes: 5 * 1024 * 1024,
    mimes: ['image/jpeg', 'image/png', 'image/webp'],
    exts: ['jpg', 'jpeg', 'png', 'webp']
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    kind?: UploadKind
    filename?: string
    size?: number
    mime?: string
  }>(event)

  const kind = body?.kind
  if (!kind || !(kind in RULES)) {
    throw createError({ statusCode: 400, statusMessage: 'ประเภทการอัปโหลดไม่ถูกต้อง' })
  }

  let userId = ''
  if (kind === 'sheet' || kind === 'banner') {
    const user = await requireVerified(event)
    userId = user.idacc
  } else if (kind === 'avatar') {
    const user = await requireUser(event)
    userId = user.idacc
  } else if (kind === 'professor') {
    const admin = await requireAdmin(event)
    userId = admin.idacc
  }

  const rule = RULES[kind]
  const size = Number(body?.size || 0)
  if (!Number.isFinite(size) || size <= 0 || size > rule.maxBytes) {
    throw createError({
      statusCode: 400,
      statusMessage: `ขนาดไฟล์ต้องไม่เกิน ${Math.round(rule.maxBytes / (1024 * 1024))} MB`
    })
  }

  const rawName = String(body?.filename || '')
  const ext = (rawName.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!ext || !rule.exts.includes(ext)) {
    throw createError({ statusCode: 400, statusMessage: 'นามสกุลไฟล์ไม่ได้รับอนุญาต' })
  }

  const mime = String(body?.mime || '').toLowerCase()
  if (mime && !rule.mimes.includes(mime)) {
    throw createError({ statusCode: 400, statusMessage: 'ชนิดไฟล์ (MIME) ไม่ได้รับอนุญาต' })
  }

  const uid = randomUUID()
  let path = ''
  if (kind === 'sheet') {
    path = `${userId}/${uid}.${ext}`
  } else if (kind === 'banner') {
    path = `banners/${userId}_${uid}.${ext}`
  } else if (kind === 'avatar') {
    path = `${userId}_${uid}.${ext}`
  } else {
    path = `professors/prof_${uid}.${ext}`
  }

  return await createSignedUpload(rule.bucket, path)
})
