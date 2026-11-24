<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import gsap from 'gsap'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import ProjectPortraitCard from '~/components/ProjectPortraitCard.vue'
import type { Sheet } from '~/model'

const props = defineProps<{
  projects: Sheet[]
  loading: boolean
}>()

const currentPage = ref(1)
const slideOffset = ref(0)
const slideDirection = ref<1 | -1>(1)
const gridRef = ref<HTMLElement | null>(null)
const itemsPerPage = 6

const animateCards = async () => {
  if (!import.meta.client) return
  await nextTick()
  if (!gridRef.value || gridRef.value.children.length === 0) return
  gsap.killTweensOf(gridRef.value.children)
  gsap.fromTo(
    gridRef.value.children,
    { opacity: 0, x: slideDirection.value * 32, scale: 0.97 },
    {
      opacity: 1,
      x: 0,
      scale: 1,
      duration: 0.45,
      stagger: 0.035,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    }
  )
}

const totalPages = computed(() => {
  if (!props.projects || props.projects.length === 0) return 1
  return Math.max(1, Math.min(7, Math.ceil(props.projects.length / itemsPerPage)))
})

const currentItems = computed(() => {
  if (!props.projects || props.projects.length === 0) return []
  if (totalPages.value > 1) {
    const start = (currentPage.value - 1) * itemsPerPage
    const slice = props.projects.slice(start, start + itemsPerPage)
    return slice.length > 0 ? slice : props.projects.slice(0, itemsPerPage)
  }
  const len = props.projects.length
  const offset = ((slideOffset.value % len) + len) % len
  return [...props.projects.slice(offset), ...props.projects.slice(0, offset)].slice(0, Math.min(itemsPerPage, len))
})

const prevPage = () => {
  slideDirection.value = -1
  if (totalPages.value > 1) {
    currentPage.value = currentPage.value > 1 ? currentPage.value - 1 : totalPages.value
  } else if (props.projects.length > 1) {
    slideOffset.value = (slideOffset.value - 1 + props.projects.length) % props.projects.length
  }
  animateCards()
}

const nextPage = () => {
  slideDirection.value = 1
  if (totalPages.value > 1) {
    currentPage.value = currentPage.value < totalPages.value ? currentPage.value + 1 : 1
  } else if (props.projects.length > 1) {
    slideOffset.value = (slideOffset.value + 1) % props.projects.length
  }
  animateCards()
}

const goToPage = (page: number) => {
  if (page === currentPage.value) return
  slideDirection.value = page > currentPage.value ? 1 : -1
  currentPage.value = page
  animateCards()
}
</script>

<template>
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
    <!-- Header Row (Title, Subtitle & Circular Navigation Arrows) -->
    <div class="flex items-start sm:items-end justify-between gap-4 mb-6 sm:mb-8">
      <div>
        <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          โครงงานแนะนำ
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 font-normal mt-1">
          ผลงานโครงงานและโปสเตอร์ยอดนิยมจากนักศึกษาคณะวิทยาศาสตร์และเทคโนโลยี
        </p>
      </div>

      <!-- Top-Right Controls matching mockup -->
      <div class="flex items-center gap-2 shrink-0">
        <!-- Prev Arrow (White circle) -->
        <button
          type="button"
          @click="prevPage"
          class="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
          title="ก่อนหน้า"
          aria-label="Previous page"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>

        <!-- Next Arrow (Purple circle #582C83) -->
        <button
          type="button"
          @click="nextPage"
          class="w-9 h-9 rounded-full bg-[#582C83] hover:bg-[#431B66] text-white flex items-center justify-center transition shadow-xs cursor-pointer active:scale-95"
          title="ถัดไป"
          aria-label="Next page"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Loading Skeleton (6 cards) -->
    <div
      v-if="loading"
      class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5"
    >
      <div
        v-for="n in 6"
        :key="`pop-skel-${n}`"
        class="animate-pulse"
      >
        <div class="aspect-[3/4.2] rounded-2xl sm:rounded-3xl bg-slate-200 mb-2.5" />
        <div class="h-3.5 bg-slate-200 rounded w-3/4 mb-1.5" />
        <div class="h-3 bg-slate-100 rounded w-1/2" />
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="projects.length === 0"
      class="bg-white rounded-3xl border border-dashed border-slate-200 py-14 px-6 text-center"
    >
      <p class="text-sm font-bold text-slate-600">ยังไม่มีรายการโครงงานแนะนำ</p>
    </div>

    <!-- Cards Grid (Exact 6 cards per row matching mockup) -->
    <div
      v-else
      ref="gridRef"
      class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5"
    >
      <ProjectPortraitCard
        v-for="(item, idx) in currentItems"
        :key="item.idsheet || `pop-${idx}`"
        :sheet="item"
        :index="(currentPage - 1) * itemsPerPage + idx"
        poster-color="purple"
      />
    </div>

    <!-- Pagination Bar (Matching mockup: < 1 2 3 4 ... 7 >) -->
    <div v-if="totalPages > 1" class="flex items-center justify-center gap-1.5 sm:gap-2 mt-8 sm:mt-10">
      <!-- Prev Button -->
      <button
        type="button"
        @click="prevPage"
        class="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center transition shadow-2xs cursor-pointer text-xs"
        aria-label="Previous page"
      >
        <ChevronLeft class="w-3.5 h-3.5" />
      </button>

      <!-- Page 1 to 4 -->
      <button
        v-for="p in Math.min(4, totalPages)"
        :key="`pop-page-${p}`"
        type="button"
        @click="goToPage(p)"
        :class="[
          'w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center transition cursor-pointer',
          currentPage === p
            ? 'bg-[#3B1E63] text-white shadow-xs'
            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs'
        ]"
      >
        {{ p }}
      </button>

      <!-- Ellipsis if totalPages > 5 -->
      <span v-if="totalPages > 5" class="w-5 text-center text-xs text-slate-400 font-bold select-none">
        ...
      </span>

      <!-- Last Page (e.g. 7) -->
      <button
        v-if="totalPages > 4"
        type="button"
        @click="goToPage(totalPages)"
        :class="[
          'w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center transition cursor-pointer',
          currentPage === totalPages
            ? 'bg-[#3B1E63] text-white shadow-xs'
            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs'
        ]"
      >
        {{ totalPages }}
      </button>

      <!-- Next Button (Amber/Orange button matching mockup) -->
      <button
        type="button"
        @click="nextPage"
        class="w-8 h-8 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs flex items-center justify-center shadow-xs transition cursor-pointer active:scale-95"
        aria-label="Next page"
      >
        <ChevronRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </section>
</template>
