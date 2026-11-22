import { supabase } from '~/composables/useSupabase'

export type UploadKind = 'sheet' | 'banner' | 'avatar' | 'professor'

export interface UploadedFileResult {
  path: string
  publicUrl: string
}

export async function uploadViaSignedUrl(file: File, kind: UploadKind): Promise<UploadedFileResult> {
  const signed = await $fetch<{
    bucket: string
    path: string
    signedUrl: string
    token: string
    publicUrl: string
  }>('/api/uploads/sign', {
    method: 'POST',
    body: {
      kind,
      filename: file.name,
      size: file.size,
      mime: file.type
    }
  })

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
