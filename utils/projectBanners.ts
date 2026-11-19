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
    id: 'preset:student-org',
    name: 'คณะกรรมการบริหารองค์การนักศึกษา (Default)',
    category: 'Student Organization',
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

  // 1. Check if sheet_cover is a custom uploaded URL or Data URL
  if (
    rawCover &&
    !rawCover.startsWith('preset:') &&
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

  // 2. Automatic Default Banner: /images/samo.jpg
  return {
    isCustom: false,
    imageUrl: DEFAULT_BANNER_PRESETS[0].image,
    preset: DEFAULT_BANNER_PRESETS[0]
  }
}
