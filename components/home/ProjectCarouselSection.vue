<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Keyboard, A11y } from 'swiper/modules'
import type { Swiper as SwiperClass } from 'swiper'
import 'swiper/css'

import ProjectPortraitCard from '~/components/ProjectPortraitCard.vue'
import type { Sheet } from '~/model'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle: string
    emptyText: string
    projects: Sheet[]
    loading: boolean
    posterColor?: 'amber' | 'purple'
  }>(),
  {
    posterColor: 'amber'
  }
)

const swiperModules = [Keyboard, A11y]
const swiperInstance = ref<SwiperClass | null>(null)
const activeIndex = ref(0)
const itemsPerPage = 6

const onSwiper = (swiper: SwiperClass) => {
  swiperInstance.value = swiper
}

const onSlideChange = (swiper: SwiperClass) => {
  activeIndex.value = swiper.realIndex
}

const totalPages = computed(() => {
  if (!props.projects || props.projects.length === 0) return 1
  return Math.max(1, Math.min(7, Math.ceil(props.projects.length / itemsPerPage)))
})

const currentPage = computed(() => {
  return Math.min(totalPages.value, Math.floor(activeIndex.value / itemsPerPage) + 1)
})

const prevSlide = () => {
  swiperInstance.value?.slidePrev()
}

const nextSlide = () => {
  swiperInstance.value?.slideNext()
}

const goToPage = (page: number) => {
  const targetIndex = (page - 1) * itemsPerPage
  swiperInstance.value?.slideTo(targetIndex, 550)
}
</script>

<template>
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
    <!-- Header Row (Title, Subtitle & Circular Navigation Arrows) -->
    <div class="flex items-start sm:items-end justify-between gap-4 mb-6 sm:mb-8">
      <div>
        <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {{ title }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 font-normal mt-1">
          {{ subtitle }}
        </p>
      </div>

      <!-- Top-Right Controls -->
      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="prevSlide"
          class="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
          title="ก่อนหน้า"
          aria-label="Previous slide"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>

        <button
          type="button"
          @click="nextSlide"
          class="w-9 h-9 rounded-full bg-[#582C83] hover:bg-[#431B66] text-white flex items-center justify-center transition shadow-xs cursor-pointer active:scale-95"
          title="ถัดไป"
          aria-label="Next slide"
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
        :key="`skel-${n}`"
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
      <p class="text-sm font-bold text-slate-600">{{ emptyText }}</p>
    </div>

    <!-- Smooth GPU-Accelerated Horizontal Swiper -->
    <div v-else class="overflow-hidden -mx-1 px-1">
      <Swiper
        :modules="swiperModules"
        :slides-per-view="2"
        :space-between="16"
        :speed="500"
        :rewind="true"
        :grab-cursor="true"
        :keyboard="{ enabled: true }"
        :breakpoints="{
          640: { slidesPerView: 3, spaceBetween: 18 },
          768: { slidesPerView: 4, spaceBetween: 20 },
          1024: { slidesPerView: 6, spaceBetween: 20 }
        }"
        class="!overflow-visible !py-2 !-my-2"
        @swiper="onSwiper"
        @slide-change="onSlideChange"
      >
        <SwiperSlide
          v-for="(item, idx) in projects"
          :key="item.idsheet || `slide-${idx}`"
          class="!h-auto"
        >
          <ProjectPortraitCard
            :sheet="item"
            :index="idx"
            :poster-color="posterColor"
          />
        </SwiperSlide>
      </Swiper>
    </div>

    <!-- Pagination Bar -->
    <div v-if="totalPages > 1" class="flex items-center justify-center gap-1.5 sm:gap-2 mt-8 sm:mt-10">
      <button
        type="button"
        @click="prevSlide"
        class="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center transition shadow-2xs cursor-pointer text-xs"
        aria-label="Previous page"
      >
        <ChevronLeft class="w-3.5 h-3.5" />
      </button>

      <button
        v-for="p in Math.min(4, totalPages)"
        :key="`page-${p}`"
        type="button"
        @click="goToPage(p)"
        :class="[
          'w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition cursor-pointer',
          currentPage === p
            ? 'bg-amber-400 text-slate-900 shadow-xs'
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
        ]"
      >
        {{ p }}
      </button>

      <template v-if="totalPages > 4">
        <span class="text-slate-400 text-xs px-1 select-none">...</span>
        <button
          type="button"
          @click="goToPage(totalPages)"
          :class="[
            'w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition cursor-pointer',
            currentPage === totalPages
              ? 'bg-amber-400 text-slate-900 shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          ]"
        >
          {{ totalPages }}
        </button>
      </template>

      <button
        type="button"
        @click="nextSlide"
        class="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center transition shadow-2xs cursor-pointer text-xs"
        aria-label="Next page"
      >
        <ChevronRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </section>
</template>
