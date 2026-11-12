import type { Sheet } from '~/model'

export interface BannerPreset {
  id: string
  name: string
  category: string
  image: string
  accentFrom: string
  accentVia: string
  accentTo: string
  badgeColor: string
}

export const BANNER_RECOMMENDED_WIDTH = 1200
export const BANNER_RECOMMENDED_HEIGHT = 630
export const BANNER_ASPECT_LABEL = '16:9 (1200 × 630 px)'

export const DEFAULT_BANNER_PRESETS: BannerPreset[] = [
  {
    id: 'preset:campus-sci',
    name: 'อาคารคณะวิทย์ฯ (Default หลัก)',
    category: 'Faculty & Campus',
    image: '/images/B-Sci-scaled.jpg',
    accentFrom: 'from-purple-950/75',
    accentVia: 'via-slate-900/45',
    accentTo: 'to-amber-900/30',
    badgeColor: 'bg-amber-400 text-slate-950'
  },
  {
    id: 'preset:ai-digital',
    name: 'นวัตกรรมดิจิทัล & AI',
    category: 'Computer Science & AI',
    image: '/images/pepstudy.jpg',
    accentFrom: 'from-indigo-950/80',
    accentVia: 'via-purple-950/45',
    accentTo: 'to-cyan-900/30',
    badgeColor: 'bg-cyan-400 text-slate-950'
  },
  {
    id: 'preset:smart-lab',
    name: 'การค้นคว้าและวิจัยอัจฉริยะ',
    category: 'Data & Research',
    image: '/images/sarinastudy.jpg',
    accentFrom: 'from-slate-950/80',
    accentVia: 'via-amber-950/40',
    accentTo: 'to-purple-900/30',
    badgeColor: 'bg-amber-400 text-slate-950'
  },
  {
    id: 'preset:dev-team',
    name: 'ทีมพัฒนาซอฟต์แวร์และเทคโนโลยี',
    category: 'Software Engineering',
    image: '/images/mark.jpg',
    accentFrom: 'from-fuchsia-950/75',
    accentVia: 'via-slate-950/45',
    accentTo: 'to-amber-900/25',
    badgeColor: 'bg-fuchsia-400 text-slate-950'
  },
  {
    id: 'preset:student-org',
    name: 'เครือข่ายนักศึกษานวัตกร',
    category: 'Student Innovation',
    image: '/images/samo.jpg',
    accentFrom: 'from-purple-950/80',
    accentVia: 'via-indigo-950/45',
    accentTo: 'to-amber-500/20',
    badgeColor: 'bg-purple-300 text-slate-950'
  }
]

export function resolveBannerForSheet(sheet?: Sheet | null): {
  isCustom: boolean
  imageUrl: string
  preset: BannerPreset
} {
  const rawCover = sheet?.sheet_cover?.trim() || ''

  // 1. Check if sheet_cover matches a named preset ID
  if (rawCover.startsWith('preset:')) {
    const matched =
      DEFAULT_BANNER_PRESETS.find((p) => p.id === rawCover) || DEFAULT_BANNER_PRESETS[0]
    return {
      isCustom: false,
      imageUrl: matched.image,
      preset: matched
    }
  }

  // 2. Check if sheet_cover is a custom uploaded URL or Data URL
  if (
    rawCover &&
    (rawCover.startsWith('http://') ||
      rawCover.startsWith('https://') ||
      rawCover.startsWith('data:image/') ||
      rawCover.startsWith('/'))
  ) {
    return {
      isCustom: true,
      imageUrl: rawCover,
      preset: DEFAULT_BANNER_PRESETS[0]
    }
  }

  // 3. Fallback Default Banner: Deterministically assign a rich preset based on project ID / name
  const seedStr = String(sheet?.idsheet || sheet?.sheet_name || 'rmutp')
  let hash = 0
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0
  }
  const preset = DEFAULT_BANNER_PRESETS[hash % DEFAULT_BANNER_PRESETS.length] || DEFAULT_BANNER_PRESETS[0]

  return {
    isCustom: false,
    imageUrl: preset.image,
    preset
  }
}
