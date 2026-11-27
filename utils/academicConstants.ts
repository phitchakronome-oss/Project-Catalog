import type { Major, Year } from '~/model'

export const FACULTY_MAJORS: Major[] = [
  { idmajor: 'M01', major_name: 'วท.บ. สาขาวิทยาการคอมพิวเตอร์' },
  { idmajor: 'M02', major_name: 'วท.บ. สาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม' },
  { idmajor: 'M03', major_name: 'วท.บ. สาขาวัสดุศาสตร์อุตสาหกรรม' },
  { idmajor: 'M04', major_name: 'วท.บ. สาขาวิชาวิทยาการข้อมูลและเทคโนโลยีสารสนเทศ' }
]

const currentBuddhistYear = new Date().getFullYear() > 2400
  ? new Date().getFullYear()
  : new Date().getFullYear() + 543

export const ACADEMIC_YEARS: Year[] = Array.from({ length: 6 }, (_, i) => {
  const yr = String(currentBuddhistYear - i)
  return { idyear: yr, year: `ปีการศึกษา ${yr}` }
})

const MAJOR_MAP = new Map<string, Major>(
  FACULTY_MAJORS.map((m) => [String(m.idmajor), m])
)

const YEAR_MAP = new Map<string, Year>([
  ...ACADEMIC_YEARS.map((y) => [String(y.idyear), y] as [string, Year]),
  ['Y01', { idyear: 'Y01', year: 'ชั้นปีที่ 1' }],
  ['Y02', { idyear: 'Y02', year: 'ชั้นปีที่ 2' }],
  ['Y03', { idyear: 'Y03', year: 'ชั้นปีที่ 3' }],
  ['Y04', { idyear: 'Y04', year: 'ชั้นปีที่ 4' }]
])

export function getMajorById(idmajor?: string | number | null): Major | null {
  if (idmajor === undefined || idmajor === null || idmajor === '') return null
  return MAJOR_MAP.get(String(idmajor)) ?? null
}

export function getYearById(idyear?: string | number | null): Year | null {
  if (idyear === undefined || idyear === null || idyear === '') return null
  const key = String(idyear)
  return YEAR_MAP.get(key) ?? (/^\d{4}$/.test(key) ? { idyear: key, year: `ปีการศึกษา ${key}` } : null)
}

const MAJOR_EN_BY_ID: Record<string, string> = {
  M01: 'B.Sc. Computer Science',
  M02: 'B.Sc. Environmental Science and Technology',
  M03: 'B.Sc. Industrial Materials Science',
  M04: 'B.Sc. Data Science and Information Technology'
}

export function getLocalizedMajorName(
  majorOrId?: string | number | Major | null,
  lang: 'th' | 'en' = 'th'
): string {
  const rawName = typeof majorOrId === 'object' && majorOrId !== null
    ? majorOrId.major_name || ''
    : String(majorOrId || '')
  const rawId = typeof majorOrId === 'object' && majorOrId !== null
    ? String(majorOrId.idmajor || '')
    : String(majorOrId || '')

  if (lang !== 'en') {
    if (rawName) return rawName
    const byId = MAJOR_MAP.get(rawId)
    return byId?.major_name || 'วิทยาการคอมพิวเตอร์'
  }

  if (MAJOR_EN_BY_ID[rawId]) return MAJOR_EN_BY_ID[rawId]
  const lower = rawName.toLowerCase()
  if (lower.includes('วิทยาการคอมพิวเตอร์') || lower.includes('computer')) {
    return MAJOR_EN_BY_ID.M01
  }
  if (lower.includes('สิ่งแวดล้อม') || lower.includes('environment')) {
    return MAJOR_EN_BY_ID.M02
  }
  if (lower.includes('วัสดุศาสตร์') || lower.includes('material')) {
    return MAJOR_EN_BY_ID.M03
  }
  if (lower.includes('วิทยาการข้อมูล') || lower.includes('เทคโนโลยีสารสนเทศ') || lower.includes('data')) {
    return MAJOR_EN_BY_ID.M04
  }
  return rawName || MAJOR_EN_BY_ID.M01
}

export function getLocalizedProfessorName(
  prof?: { name?: string | null; surname?: string | null; Eng_name?: string | null } | null,
  lang: 'th' | 'en' = 'th',
  fallbackTh = 'คณาจารย์ประจำสาขาวิชา',
  fallbackEn = 'Faculty Advisor'
): string {
  if (lang === 'en') {
    const eng = String(prof?.Eng_name || '').replace(/\s+/g, ' ').trim()
    if (eng) return eng
  }
  const fullTh = `${prof?.name || ''} ${prof?.surname || ''}`.replace(/\s+/g, ' ').trim()
  if (fullTh) return fullTh
  return lang === 'en' ? fallbackEn : fallbackTh
}
