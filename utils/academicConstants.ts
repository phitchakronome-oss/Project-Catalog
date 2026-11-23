import type { Major, Year } from '~/model'

export const FACULTY_MAJORS: Major[] = [
  { idmajor: 'M01', major_name: 'วท.บ. สาขาวิทยาการคอมพิวเตอร์' },
  { idmajor: 'M02', major_name: 'วท.บ. สาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม' },
  { idmajor: 'M03', major_name: 'วท.บ. สาขาวัสดุศาสตร์อุตสาหกรรม' },
  { idmajor: 'M04', major_name: 'วท.บ. สาขาวิชาวิทยาการข้อมูลและเทคโนโลยีสารสนเทศ' }
]

export const ACADEMIC_YEARS: Year[] = [
  { idyear: 'Y01', year: 'ชั้นปีที่ 1' },
  { idyear: 'Y02', year: 'ชั้นปีที่ 2' },
  { idyear: 'Y03', year: 'ชั้นปีที่ 3' },
  { idyear: 'Y04', year: 'ชั้นปีที่ 4' }
]

const MAJOR_MAP = new Map<string, Major>(
  FACULTY_MAJORS.map((m) => [String(m.idmajor), m])
)

const YEAR_MAP = new Map<string, Year>(
  ACADEMIC_YEARS.map((y) => [String(y.idyear), y])
)

export function getMajorById(idmajor?: string | number | null): Major | null {
  if (idmajor === undefined || idmajor === null || idmajor === '') return null
  return MAJOR_MAP.get(String(idmajor)) ?? null
}

export function getYearById(idyear?: string | number | null): Year | null {
  if (idyear === undefined || idyear === null || idyear === '') return null
  return YEAR_MAP.get(String(idyear)) ?? null
}
