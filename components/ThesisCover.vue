<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Sheet } from '~/model'

const gradId = useId()

const props = withDefaults(
  defineProps<{
    sheet: Sheet
    size?: 'sm' | 'lg'
  }>(),
  {
    size: 'lg'
  }
)

const authorName = computed(() => {
  const acc = props.sheet?.Account
  if (acc?.name || acc?.surname) {
    return `${acc.name || ''} ${acc.surname || ''}`.trim()
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
})

const majorName = computed(() => {
  return props.sheet?.Major?.major_name || 'สาขาวิชาวิทยาการคอมพิวเตอร์'
})

const subjectName = computed(() => {
  return props.sheet?.Subject?.subject_name || 'โครงงานพิเศษทางวิทยาศาสตร์และเทคโนโลยี'
})

const buddhistYear = computed(() => {
  if (!props.sheet?.created_at) return '2569'
  const d = new Date(props.sheet.created_at)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  // Handle dates that might already be stored in BE or AD
  return yr > 2400 ? String(yr) : String(yr + 543)
})

const callCode = computed(() => {
  const raw = String(props.sheet?.idsheet || 'SCI01').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return `QA76.${raw.slice(0, 4)}`
})

const hasCustomCover = computed(() => {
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
</script>

<template>
  <div
    :class="[
      'relative overflow-hidden select-none transition-transform duration-500 group-hover:scale-[1.02]',
      'bg-gradient-to-br from-[#454044] via-[#363236] to-[#262327]',
      'shadow-[0_12px_28px_-6px_rgba(15,23,42,0.32),inset_0_1px_1px_rgba(255,255,255,0.14)]',
      size === 'sm' ? 'rounded-xl aspect-[3/4.1]' : 'rounded-2xl aspect-[3/4.15]'
    ]"
  >
    <!-- Uploaded Custom Cover Image (if available) -->
    <template v-if="hasCustomCover">
      <img
        :src="sheet.sheet_cover!"
        :alt="sheet.sheet_name || 'Project Cover'"
        class="w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/10 pointer-events-none" />
    </template>

    <!-- Authentic Thai University Bound Thesis Hardcover (Fallback) -->
    <template v-else>
      <!-- Subtle Fine Linen / Leather Book Texture -->
      <div
        class="absolute inset-0 opacity-[0.07] pointer-events-none"
        style="background-image: radial-gradient(rgba(255,255,255,0.7) 0.5px, transparent 0.5px); background-size: 6px 6px;"
      />

      <!-- Subtle Gold Foil Inner Frame -->
      <div
        :class="[
          'absolute pointer-events-none border border-[#DFC084]/20 rounded-lg',
          size === 'sm' ? 'inset-2' : 'inset-3.5'
        ]"
      />

      <!-- Thesis Foil Typography Layout -->
      <div
        :class="[
          'relative h-full w-full flex flex-col items-center justify-between text-center text-[#E3C68F]',
          size === 'sm' ? 'px-3 py-3 pl-4' : 'px-6 py-6 pl-7'
        ]"
      >
        <!-- Top: Gold Embossed University Crest -->
        <div class="flex flex-col items-center">
          <svg
            :class="size === 'sm' ? 'w-6 h-7 mb-1' : 'w-11 h-13 mb-2'"
            viewBox="0 0 64 76"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient :id="gradId" x1="0" y1="0" x2="64" y2="76" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#F5DFB0" />
                <stop offset="50%" stop-color="#D4AF6A" />
                <stop offset="100%" stop-color="#A8823E" />
              </linearGradient>
            </defs>
            <!-- Stylized Thai Academic Lotus Spire Emblem -->
            <path
              d="M32 4C34.5 11 39 16.5 39 23C39 27.5 36 31 32 32.5C28 31 25 27.5 25 23C25 16.5 29.5 11 32 4Z"
              :fill="`url(#${gradId})`"
            />
            <path
              d="M32 14C33.5 18 35.5 21 35.5 24C35.5 26.5 34 28.5 32 29.5C30 28.5 28.5 26.5 28.5 24C28.5 21 30.5 18 32 14Z"
              fill="#353135"
              fill-opacity="0.55"
            />
            <circle cx="32" cy="44" r="14" :stroke="`url(#${gradId})`" stroke-width="2.4" />
            <circle cx="32" cy="44" r="10.5" :stroke="`url(#${gradId})`" stroke-width="1" stroke-dasharray="2 2" />
            <ellipse cx="32" cy="44" rx="9" ry="4" transform="rotate(30 32 44)" :stroke="`url(#${gradId})`" stroke-width="1.2" />
            <ellipse cx="32" cy="44" rx="9" ry="4" transform="rotate(-30 32 44)" :stroke="`url(#${gradId})`" stroke-width="1.2" />
            <circle cx="32" cy="44" r="2.2" :fill="`url(#${gradId})`" />
            <path
              d="M16 61C21 65.5 26.2 67.5 32 67.5C37.8 67.5 43 65.5 48 61"
              :stroke="`url(#${gradId})`"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path
              d="M21 66C24.5 68.8 28.1 70 32 70C35.9 70 39.5 68.8 43 66"
              :stroke="`url(#${gradId})`"
              stroke-width="1.3"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <!-- Middle: Project Title + Academic Stamp + Author -->
        <div class="w-full space-y-1.5 my-auto">
          <p
            :class="[
              'font-heading font-bold tracking-wide text-[#F1D9A7] leading-snug line-clamp-2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]',
              size === 'sm' ? 'text-[8.5px]' : 'text-[12.5px]'
            ]"
          >
            {{ sheet?.sheet_name || 'โครงงานวิจัยทางวิทยาศาสตร์' }}
          </p>

          <p
            :class="[
              'text-[#D4B882]/85 font-medium line-clamp-1',
              size === 'sm' ? 'text-[6.5px]' : 'text-[9.5px]'
            ]"
          >
            {{ subjectName }}
          </p>

          <!-- Academic Reference Stamp -->
          <div
            :class="[
              'mx-auto border-y border-[#D4B882]/30 text-[#DFC48E]/80 font-medium tracking-tight',
              size === 'sm' ? 'py-0.5 text-[5.5px] max-w-[92%]' : 'py-1 text-[8px] max-w-[88%]'
            ]"
          >
            เอกสารเพื่อการศึกษาและอ้างอิงทางวิชาการเท่านั้น
            <span v-if="size === 'lg'" class="block text-[7px] opacity-80">
              For Educational and Academic Reference Only
            </span>
          </div>

          <!-- Author Name -->
          <div :class="size === 'sm' ? 'pt-0.5' : 'pt-1.5'">
            <p
              :class="[
                'font-semibold text-[#EAD09D] line-clamp-1',
                size === 'sm' ? 'text-[6.5px]' : 'text-[9.5px]'
              ]"
            >
              {{ authorName }}
            </p>
          </div>
        </div>

        <!-- Bottom: Faculty & University Footer -->
        <div
          :class="[
            'w-full text-[#D3B67F]/85 leading-tight font-normal',
            size === 'sm' ? 'text-[5.5px] space-y-0.5 pb-1' : 'text-[8px] space-y-0.5 pb-2'
          ]"
        >
          <p class="line-clamp-1">{{ majorName }}</p>
          <p>คณะวิทยาศาสตร์และเทคโนโลยี</p>
          <p>มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร</p>
          <p class="font-mono font-semibold text-[#EAD09D]">{{ buddhistYear }}</p>
        </div>
      </div>
    </template>

    <!-- Realistic Hardcover Book Spine Crease (Left Edge) -->
    <div
      :class="[
        'absolute inset-y-0 left-0 pointer-events-none bg-gradient-to-r from-black/45 via-black/15 to-transparent',
        size === 'sm' ? 'w-2.5' : 'w-3.5'
      ]"
    />
    <div
      :class="[
        'absolute inset-y-0 pointer-events-none w-[1.5px] bg-gradient-to-b from-white/15 via-white/25 to-white/10',
        size === 'sm' ? 'left-2.5' : 'left-3.5'
      ]"
    />

    <!-- Library Barcode Call-Number Sticker (Bottom-Left, Matching Figma) -->
    <div
      :class="[
        'absolute bg-white/95 text-slate-800 rounded shadow-md border border-slate-200/80 flex flex-col items-center justify-center pointer-events-none',
        size === 'sm' ? 'bottom-1.5 left-1.5 px-1 py-0.5' : 'bottom-2.5 left-2.5 px-2 py-1'
      ]"
    >
      <span
        :class="[
          'font-mono font-bold tracking-tighter text-slate-600 leading-none mb-0.5',
          size === 'sm' ? 'text-[4.5px]' : 'text-[6.5px]'
        ]"
      >
        {{ callCode }}
      </span>
      <!-- Crisp Vector Barcode -->
      <svg
        :class="size === 'sm' ? 'w-6 h-2' : 'w-10 h-3'"
        viewBox="0 0 48 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="1" y="0" width="1.5" height="10" fill="#1E293B" />
        <rect x="4" y="0" width="0.8" height="10" fill="#1E293B" />
        <rect x="6.5" y="0" width="2.2" height="10" fill="#1E293B" />
        <rect x="10.5" y="0" width="1" height="10" fill="#1E293B" />
        <rect x="13" y="0" width="1.8" height="10" fill="#1E293B" />
        <rect x="16.5" y="0" width="0.8" height="10" fill="#1E293B" />
        <rect x="19" y="0" width="2.5" height="10" fill="#1E293B" />
        <rect x="23" y="0" width="1.2" height="10" fill="#1E293B" />
        <rect x="26" y="0" width="0.8" height="10" fill="#1E293B" />
        <rect x="28.5" y="0" width="2" height="10" fill="#1E293B" />
        <rect x="32" y="0" width="1" height="10" fill="#1E293B" />
        <rect x="35" y="0" width="2.2" height="10" fill="#1E293B" />
        <rect x="39" y="0" width="0.9" height="10" fill="#1E293B" />
        <rect x="41.5" y="0" width="1.5" height="10" fill="#1E293B" />
        <rect x="44.5" y="0" width="2" height="10" fill="#1E293B" />
      </svg>
    </div>
  </div>
</template>
