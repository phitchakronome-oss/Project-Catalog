<script setup lang="ts">
import { computed } from 'vue'
import { FileText, Sparkles } from 'lucide-vue-next'
import ThesisCover from '~/components/ThesisCover.vue'
import type { Sheet } from '~/model'

const props = withDefaults(
  defineProps<{
    sheet: Sheet
    index?: number
    posterColor?: 'amber' | 'purple'
  }>(),
  {
    index: 0,
    posterColor: 'amber'
  }
)

const authorName = computed(() => {
  const acc = props.sheet?.Account
  if (acc?.name || acc?.surname) {
    return `${acc.name || ''} ${acc.surname || ''}`.trim()
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
})

const hasCoverImage = computed(() => {
  const cover = props.sheet?.sheet_cover?.trim() || ''
  return Boolean(
    cover &&
      !cover.startsWith('preset:') &&
      (cover.startsWith('http://') ||
        cover.startsWith('https://') ||
        cover.startsWith('data:image/') ||
        cover.startsWith('/'))
  )
})

// In the reference image, items alternate between "POSTER" and "เล่มโครงงาน"
// If item has a real custom cover, show it as POSTER.
// If not, alternate based on index or default to thesis hardcover.
const isPoster = computed(() => {
  if (hasCoverImage.value) return true
  // If no uploaded cover, alternate: odd indexes show a default poster, even show thesis hardcover
  return props.index % 2 === 1
})

const posterBadgeBg = computed(() => {
  return props.posterColor === 'purple' ? 'bg-[#582C83]' : 'bg-amber-500'
})

const posterImageSrc = computed(() => {
  if (hasCoverImage.value) {
    return props.sheet.sheet_cover!
  }
  // Alternate placeholder posters matching the mockup
  const placeholders = [
    '/images/pepstudy.jpg',
    '/images/samo.jpg',
    '/images/B-Sci-scaled.jpg'
  ]
  return placeholders[props.index % placeholders.length]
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

        <!-- Top-Left POSTER Badge -->
        <div class="absolute top-2.5 left-2.5 z-10">
          <span
            :class="[
              'inline-block px-2.5 py-0.5 rounded-md text-white font-extrabold text-[9px] sm:text-[10px] tracking-wider uppercase shadow-xs',
              posterBadgeBg
            ]"
          >
            POSTER
          </span>
        </div>
      </template>

      <!-- Case 2: เล่มโครงงาน (Hardcover Thesis) -->
      <template v-else>
        <div class="w-full h-full relative">
          <ThesisCover :sheet="sheet" size="sm" />

          <!-- Top-Left เล่มโครงงาน Badge -->
          <div class="absolute top-2.5 left-2.5 z-10">
            <span
              class="inline-block px-2.5 py-0.5 rounded-md bg-slate-950/60 backdrop-blur-md text-white/95 font-semibold text-[9px] sm:text-[10px] shadow-xs"
            >
              เล่มโครงงาน
            </span>
          </div>

          <!-- Bottom-Left Barcode Sticker Tag (Matching mockup) -->
          <div class="absolute bottom-2.5 left-2.5 z-10 bg-white/95 rounded px-1.5 py-0.5 shadow-xs flex items-center gap-1 border border-slate-200/60">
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

    <!-- Details Below Card (Title & Author) -->
    <div class="pt-2.5 flex-1 flex flex-col justify-start">
      <h3
        class="font-heading font-bold text-xs sm:text-[13px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-2"
        :title="sheet.sheet_name"
      >
        {{ sheet.sheet_name }}
      </h3>
      <p class="text-[11px] text-slate-400 font-normal mt-0.5 truncate">
        {{ authorName }}
      </p>
    </div>
  </NuxtLink>
</template>
