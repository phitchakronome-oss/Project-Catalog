import { getDb } from './db'

export interface SignedUploadTarget {
  bucket: string
  path: string
  signedUrl: string
  token: string
  publicUrl: string
}

export async function createSignedUpload(bucket: string, path: string): Promise<SignedUploadTarget> {
  const db = getDb()
  const { data, error } = await db.storage
    .from(bucket)
    .createSignedUploadUrl(path)

  if (error || !data) {
    throw createError({
      statusCode: 500,
      statusMessage: `ไม่สามารถสร้างลิงก์อัปโหลดได้: ${error?.message || 'Unknown storage error'}`
    })
  }

  const { data: pub } = db.storage.from(bucket).getPublicUrl(path)

  return {
    bucket,
    path: data.path,
    signedUrl: data.signedUrl,
    token: data.token,
    publicUrl: pub?.publicUrl || ''
  }
}

export function getStoragePublicUrl(bucket: string, path: string): string {
  const db = getDb()
  const { data } = db.storage.from(bucket).getPublicUrl(path)
  return data?.publicUrl || ''
}

export async function removeStorageFiles(bucket: string, paths: string[]): Promise<void> {
  const cleanPaths = paths.filter(Boolean)
  if (!cleanPaths.length) return
  const db = getDb()
  const { error } = await db.storage.from(bucket).remove(cleanPaths)
  if (error) {
    console.warn(`[storage] Failed to remove files from ${bucket}:`, error.message)
  }
}
