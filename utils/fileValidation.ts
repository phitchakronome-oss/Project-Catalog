export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_PDF_BYTES = 25 * 1024 * 1024 // 25 MB

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp']

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function validateImageFile(file: File, label = 'รูปภาพ'): string | null {
  const ext = (file.name.split('.').pop() || '').toLowerCase()
  const isValidMime = file.type ? ALLOWED_IMAGE_MIMES.includes(file.type.toLowerCase()) : true
  if (!isValidMime || !ALLOWED_IMAGE_EXTS.includes(ext)) {
    return `ไฟล์ "${file.name}" ไม่ใช่รูปภาพที่รองรับ (รองรับเฉพาะ .jpg, .png, .webp)`
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return `ไฟล์${label} "${file.name}" มีขนาด ${formatFileSize(file.size)} เกินกำหนด (สูงสุด 5 MB)`
  }
  return null
}

export function validatePdfFile(file: File): string | null {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return `ไฟล์ "${file.name}" ไม่ใช่เอกสาร .PDF`
  }
  if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
    return `ไฟล์ PDF "${file.name}" มีขนาด ${formatFileSize(file.size)} เกินกำหนด (สูงสุด 25 MB)`
  }
  return null
}
