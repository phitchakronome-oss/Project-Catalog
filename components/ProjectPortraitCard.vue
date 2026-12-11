<script setup lang="ts">
import { computed } from 'vue'
import { Heart } from 'lucide-vue-next'
import ThesisCover from '~/components/ThesisCover.vue'
import { useLanguage } from '~/composables/useLanguage'
import { parsePortfolioFromDescription } from '~/utils/portfolioMeta'
import { shortMajorName } from '~/utils/projectFormatters'
import type { Sheet } from '~/model'

const { currentLang } = useLanguage()

const props = withDefaults(
  defineProps<{
    sheet: Sheet
    index?: number
    posterColor?: 'amber' | 'purple'
    rank?: number
    showLikesBadge?: boolean
  }>(),
  {
    index: 0,
    posterColor: 'amber',
    rank: undefined,
    showLikesBadge: false
  }
)

const majorLabel = computed(() => {
  return shortMajorName(props.sheet?.Major?.major_name, currentLang.value)
})

const posterImageSrc = computed(() => {
  // 1. Dedicated poster URL from description tag [POSTER_URL]
  const parsed = parsePortfolioFromDescription(props.sheet?.description)
  if (parsed.posterUrl) return parsed.posterUrl

  // 2. Custom uploaded cover/poster image in sheet_cover
  const cover = props.sheet?.sheet_cover?.trim() || ''
  if (
    cover &&
    !cover.startsWith('preset:') &&
    (cover.startsWith('http://') ||
      cover.startsWith('https://') ||
      cover.startsWith('data:image/') ||
      cover.startsWith('/'))
  ) {
    return cover
  }

  // 3. First portfolio image (if any)
  if (parsed.items.length > 0 && parsed.items[0]?.url) {
    return parsed.items[0].url
  }

  return ''
})

// Render as POSTER when there is an uploaded poster, custom cover, or portfolio image
const isPoster = computed(() => Boolean(posterImageSrc.value))

const posterBadgeBg = computed(() => {
  return props.posterColor === 'purple' ? 'bg-[#582C83]' : 'bg-amber-500'
})

const barcodeNumber = computed(() => {
  const idStr = String(props.sheet?.idsheet || '12345678').replace(/[^0-9]/g, '')
  return idStr.slice(-6).padStart(6, '0')
})
</script>

<template>
  <NuxtLink
    :to="`/content/${sheet.idsheet}`"
    class="group flex flex-col h-full cursor-pointer select-none"
  >
    <!-- Visual Card Container (Aspect Ratio 3:4.2) -->
    <div
      class="relative aspect-[3/4.2] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 bg-slate-900 shadow-xs group-hover:shadow-xl group-hover:-translate-y-1.5 transition-all duration-300"
    >
      <!-- Case 1: POSTER Card -->
      <template v-if="isPoster">
        <img
          :src="posterImageSrc"
          :alt="sheet.sheet_name || 'Project Poster'"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <!-- Top-Left Badge (TOP 1-3 or POSTER) -->
        <div class="absolute top-2.5 left-2.5 z-10">
          <span
            v-if="rank && rank <= 3"
            class="inline-block px-2 py-0.5 rounded-md bg-red-600 text-white font-extrabold text-[9px] sm:text-[10px] tracking-wider uppercase shadow-sm"
          >
            TOP {{ rank }}
          </span>
          <span
            v-else
            :class="[
              'inline-block px-2.5 py-0.5 rounded-md text-white font-extrabold text-[9px] sm:text-[10px] tracking-wider uppercase shadow-xs',
              posterBadgeBg
            ]"
          >
            POSTER
          </span>
        </div>

        <!-- Bottom-Left Heart Count Pill (when showLikesBadge is enabled) -->
        <div v-if="showLikesBadge" class="absolute bottom-2.5 left-2.5 z-10">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 backdrop-blur-xs text-white text-[10px] font-bold shadow-xs">
            <Heart class="w-3 h-3 text-rose-400 fill-rose-400" />
            <span>{{ (sheet.favCount || 0).toLocaleString() }}</span>
            <span class="text-slate-300 font-medium">{{ currentLang === 'en' ? 'likes' : 'ถูกใจ' }}</span>
          </span>
        </div>
      </template>

      <!-- Case 2: เล่มโครงงาน (Hardcover Thesis) -->
      <template v-else>
        <div class="w-full h-full relative">
          <ThesisCover :sheet="sheet" size="sm" :force-book-style="true" />

          <!-- Top-Left Badge (TOP 1-3 or เล่มโครงงาน) -->
          <div class="absolute top-2.5 left-2.5 z-10">
            <span
              v-if="rank && rank <= 3"
              class="inline-block px-2 py-0.5 rounded-md bg-red-600 text-white font-extrabold text-[9px] sm:text-[10px] tracking-wider uppercase shadow-sm"
            >
              TOP {{ rank }}
            </span>
            <span
              v-else
              class="inline-block px-2.5 py-0.5 rounded-md bg-slate-950/60 backdrop-blur-md text-white/95 font-semibold text-[9px] sm:text-[10px] shadow-xs"
            >
              {{ currentLang === 'en' ? 'Thesis' : 'เล่มโครงงาน' }}
            </span>
          </div>

          <!-- Bottom-Left Heart Count Pill (if showLikesBadge) or Barcode Sticker Tag -->
          <div v-if="showLikesBadge" class="absolute bottom-2.5 left-2.5 z-10">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 backdrop-blur-xs text-white text-[10px] font-bold shadow-xs">
              <Heart class="w-3 h-3 text-rose-400 fill-rose-400" />
              <span>{{ (sheet.favCount || 0).toLocaleString() }}</span>
              <span class="text-slate-300 font-medium">{{ currentLang === 'en' ? 'likes' : 'ถูกใจ' }}</span>
            </span>
          </div>
          <div v-else class="absolute bottom-2.5 left-2.5 z-10 bg-white/95 rounded px-1.5 py-0.5 shadow-xs flex items-center gap-1 border border-slate-200/60">
            <div class="w-4 h-2.5 bg-slate-800 flex items-center justify-center text-[6px] text-white font-mono">
              ||||
            </div>
            <span class="text-[8px] font-mono font-bold text-slate-800">{{ barcodeNumber }}</span>
          </div>
        </div>
      </template>

      <!-- Subtle inner border gradient -->
      <div class="absolute inset-0 rounded-2xl sm:rounded-3xl ring-1 ring-inset ring-black/5 pointer-events-none" />
    </div>

    <!-- Details Below Card (Title + Major) -->
    <div class="pt-2.5 flex-1 flex flex-col justify-start">
      <h3
        class="font-heading font-bold text-xs sm:text-[13px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-2"
        :title="sheet.sheet_name"
      >
        {{ sheet.sheet_name }}
      </h3>
      <p class="text-[11px] text-slate-500 font-medium mt-1 line-clamp-1">
        {{ majorLabel }}
      </p>
    </div>
  </NuxtLink>
</template>
