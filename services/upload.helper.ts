import { supabase } from '~/composables/useSupabase'

export type UploadKind = 'sheet' | 'banner' | 'avatar' | 'professor'

export interface UploadedFileResult {
  path: string
  publicUrl: string
}

export async function uploadViaSignedUrl(file: File, kind: UploadKind): Promise<UploadedFileResult> {
  let signed: {
    bucket: string
    path: string
    signedUrl: string
    token: string
    publicUrl: string
  }

  try {
    signed = await $fetch('/api/uploads/sign', {
      method: 'POST',
      body: {
        kind,
        filename: file.name,
        size: file.size,
        mime: file.type
      }
    })
  } catch (err: any) {
    const msg = err?.data?.statusMessage || err?.statusMessage || err?.message || 'ไม่สามารถสร้างลิงก์อัปโหลดไฟล์ได้'
    throw new Error(msg)
  }

  const { error } = await supabase.storage
    .from(signed.bucket)
    .uploadToSignedUrl(signed.path, signed.token, file)

  if (error) {
    throw new Error(`อัปโหลดไฟล์ไม่สำเร็จ: ${error.message}`)
  }

  return {
    path: signed.path,
    publicUrl: signed.publicUrl
  }
}
