const RMUTP_EMAIL_REGEX = /^[a-z0-9._%+-]+@rmutp\.ac\.th$/

export function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase()
}

export function isRmutpEmail(email: string): boolean {
  const normalized = normalizeEmail(email)
  return RMUTP_EMAIL_REGEX.test(normalized)
}

export function isProfessorRmutpEmail(email: string): boolean {
  const normalized = normalizeEmail(email)
  if (!isRmutpEmail(normalized)) return false
  const localPart = normalized.split('@')[0] || ''
  return localPart.includes('.')
}

export function validatePassword(password: string): string | null {
  if (typeof password !== 'string' || password.length < 8) {
    return 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร'
  }
  if (password.length > 128) {
    return 'รหัสผ่านยาวเกินไป'
  }
  return null
}

export function validateStudentId(studentId: string): { valid: boolean; cleaned: string; formatted: string } {
  const digits = String(studentId || '').replace(/[^0-9]/g, '')
  if (digits.length < 12 || digits.length > 13) {
    return { valid: false, cleaned: digits, formatted: '' }
  }
  const formatted = digits.length === 13 ? `${digits.slice(0, 12)}-${digits.slice(12)}` : digits
  return { valid: true, cleaned: digits, formatted }
}

export function sanitizeSafeRedirect(path: string | undefined | null, fallback = '/Allearn_profile'): string {
  if (!path || typeof path !== 'string') return fallback
  const trimmed = path.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback
  return trimmed
}
