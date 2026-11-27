import type { Sheet } from '~/model'
import type { Lang } from '~/composables/useLanguage'
import { getLocalizedMajorName, getLocalizedProfessorName } from '~/utils/academicConstants'

export function cleanWhitespace(str?: string | null): string {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

export function formatProjectAuthor(item: Sheet, fallback: string): string {
  const acc = item.Account
  if (acc?.name || acc?.surname) {
    return cleanWhitespace(`${acc.name || ''} ${acc.surname || ''}`)
  }
  return fallback
}

export function formatProjectAdvisor(item: Sheet, lang: Lang, fallback: string): string {
  const prof = item.Professor
  if (prof?.name || prof?.surname || prof?.Eng_name) {
    return getLocalizedProfessorName(prof, lang, fallback, fallback)
  }
  if (item.Subject?.subject_name) {
    return lang === 'en' ? item.Subject.subject_name : `วิชา${item.Subject.subject_name}`
  }
  return fallback
}

export function getBuddhistYear(dateStr?: string): string {
  if (!dateStr) return '2569'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
}

export function shortMajorName(name?: string, lang: Lang = 'th'): string {
  if (!name) return lang === 'en' ? 'Unspecified Major' : 'ไม่ระบุสาขา'
  if (lang === 'en') {
    return getLocalizedMajorName(name, 'en')
  }
  return name.replace(/^วท\.บ\.\s*(สาขาวิชา|สาขา)?/i, '').trim() || name
}

export function openProjectDetail(item: Sheet): void {
  if (item.idsheet) {
    navigateTo(`/content/${item.idsheet}`)
  } else if (item.file_url && import.meta.client) {
    window.open(item.file_url, '_blank', 'noopener,noreferrer')
  }
}

export function formatRelativeProjectDate(dateStr?: string, lang: Lang = 'th'): string {
  if (!dateStr) return lang === 'en' ? 'Latest' : 'อัปเดตล่าสุด'
  const created = new Date(dateStr)
  if (Number.isNaN(created.getTime())) return lang === 'en' ? 'Latest' : 'อัปเดตล่าสุด'

  const now = new Date()
  const diffMs = Math.max(0, now.getTime() - created.getTime())
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (lang === 'en') {
    if (diffMins < 1) return 'Updated just now'
    if (diffMins < 60) return `Updated ${diffMins}m ago`
    if (diffHours < 24) return `Updated ${diffHours}h ago`
    if (diffDays === 1) return 'Updated yesterday'
    if (diffDays < 30) return `Updated ${diffDays}d ago`
    const diffMonths = Math.floor(diffDays / 30)
    if (diffMonths < 12) return `Updated ${diffMonths}mo ago`
    const diffYears = Math.floor(diffDays / 365)
    return `Updated ${diffYears}y ago`
  }

  if (diffMins < 1) return 'อัปเดตเมื่อสักครู่'
  if (diffMins < 60) return `อัปเดต ${diffMins} นาทีที่แล้ว`
  if (diffHours < 24) return `อัปเดต ${diffHours} ชั่วโมงที่แล้ว`
  if (diffDays === 1) return 'อัปเดตเมื่อวานนี้'
  if (diffDays < 30) return `อัปเดต ${diffDays} วันที่แล้ว`
  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths < 12) return `อัปเดต ${diffMonths} เดือนที่แล้ว`
  const diffYears = Math.floor(diffDays / 365)
  return `อัปเดต ${diffYears} ปีที่แล้ว`
}
