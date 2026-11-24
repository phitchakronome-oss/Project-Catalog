<script setup lang="ts">
import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, FileText, ChevronRight, Sparkles } from 'lucide-vue-next'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Keyboard, A11y } from 'swiper/modules'
import type { Swiper as SwiperClass } from 'swiper'
import 'swiper/css'

import { useLanguage } from '~/composables/useLanguage'
import { formatProjectAuthor, formatRelativeProjectDate, openProjectDetail } from '~/utils/projectFormatters'
import type { Sheet } from '~/model'

defineProps<{
  projects: Sheet[]
  loading: boolean
}>()

const { t, currentLang } = useLanguage()
const swiperModules = [Keyboard, A11y]
const updatesSwiper = ref<SwiperClass | null>(null)
const updatesActiveIndex = ref<number>(0)
const sectionRef = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!import.meta.client || !sectionRef.value) return
  gsap.registerPlugin(ScrollTrigger)
  gsap.fromTo(
    sectionRef.value,
    { opacity: 0, y: 28 },
    {
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 85%',
        once: true
      }
    }
  )
})

const onUpdatesSwiper = (swiper: SwiperClass) => {
  updatesSwiper.value = swiper
}

const onUpdatesSlideChange = (swiper: SwiperClass) => {
  updatesActiveIndex.value = swiper.realIndex
}
</script>

<template>
  <section ref="sectionRef" class="max-w-7xl mx-auto px-6 py-10 sm:py-14">
    <!-- Section Header + Controls -->
    <div class="flex items-end justify-between gap-4 mb-7 sm:mb-9">
      <div>
        <h2 class="font-heading text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-900 tracking-tight leading-tight">
          {{ t('home.newUpdates.title') }}
        </h2>
        <p class="text-slate-500 text-xs sm:text-sm font-medium mt-1">
          {{ t('home.newUpdates.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <!-- Mobile Slide Controls -->
        <div v-if="projects.length > 1" class="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            @click="updatesSwiper?.slidePrev()"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-600 hover:text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Previous new update"
          >
            <ArrowLeft class="w-4 h-4" />
          </button>
          <button
            type="button"
            @click="updatesSwiper?.slideNext()"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-600 hover:text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Next new update"
          >
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>

        <NuxtLink
          to="/project"
          class="text-xs sm:text-sm font-semibold text-slate-400 hover:text-amber-600 transition-colors flex items-center gap-1 group"
        >
          <span>{{ t('home.popular.seeAll') }}</span>
          <ChevronRight class="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all" />
        </NuxtLink>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl">
      <div
        v-for="n in 3"
        :key="`new-skel-${n}`"
        class="bg-white rounded-[24px] border border-slate-100 p-4 shadow-sm animate-pulse"
      >
        <div class="aspect-[3/4.15] rounded-2xl bg-slate-200/80 mb-4" />
        <div class="h-4 bg-slate-200/80 rounded w-3/4 mb-2.5" />
        <div class="h-3 bg-slate-100 rounded w-1/2 mb-4" />
        <div class="pt-3 border-t border-slate-100 flex justify-between">
          <div class="h-3 w-24 bg-slate-100 rounded" />
          <div class="h-3 w-4 bg-slate-100 rounded" />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="projects.length === 0"
      class="bg-white rounded-3xl border border-dashed border-slate-200 py-14 px-6 text-center"
    >
      <FileText class="w-10 h-10 text-slate-300 mx-auto mb-3" />
      <p class="text-sm font-bold text-slate-700">ยังไม่มีรายการอัปเดตใหม่</p>
    </div>

    <!-- Swiper Portrait Cards + Desktop Next Button -->
    <div v-else class="flex items-center gap-4 lg:gap-8">
      <div class="flex-1 min-w-0">
        <Swiper
          :modules="swiperModules"
          :slides-per-view="1.12"
          :space-between="18"
          :rewind="true"
          :grab-cursor="true"
          :keyboard="{ enabled: true }"
          :breakpoints="{
            640: { slidesPerView: 2.1, spaceBetween: 22 },
            1024: { slidesPerView: 3, spaceBetween: 26 }
          }"
          class="!py-4 !-my-4 !px-1 !-mx-1"
          @swiper="onUpdatesSwiper"
          @slide-change="onUpdatesSlideChange"
        >
          <SwiperSlide
            v-for="(item, idx) in projects"
            :key="item.idsheet || `new-${idx}`"
            class="!h-auto"
          >
            <article
              @click="openProjectDetail(item)"
              class="group bg-white rounded-[26px] border border-slate-200/85 overflow-hidden shadow-[0_6px_24px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_42px_rgba(15,23,42,0.12)] hover:border-amber-300/80 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full cursor-pointer"
            >
              <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <ProjectBanner :sheet="item" overlay="portrait" />

                <div class="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                  <span
                    v-if="item.Subject?.subject_name"
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/60 text-amber-300 border border-white/15 backdrop-blur-md text-[10px] font-bold truncate max-w-[75%]"
                  >
                    <Sparkles class="w-2.5 h-2.5 text-amber-400 shrink-0" />
                    <span class="truncate">{{ item.Subject.subject_name }}</span>
                  </span>
                </div>
              </div>

              <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 class="font-heading font-extrabold text-[15px] sm:text-[17px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-2">
                    {{ item.sheet_name || (currentLang === 'en' ? 'Science and Technology Project' : 'โครงงานวิทยาศาสตร์และเทคโนโลยี') }}
                  </h3>
                  <p class="text-xs text-slate-500 font-medium mt-1.5 truncate">
                    {{ t('home.by') }} {{ formatProjectAuthor(item, t('home.unknownAuthor')) }}
                  </p>
                </div>

                <div class="pt-3 mt-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-medium">
                  <span>{{ formatRelativeProjectDate(item.created_at, currentLang) }}</span>
                  <span class="inline-flex items-center gap-1 font-bold text-amber-600">
                    <span>{{ t('project.viewDetails') }}</span>
                    <ChevronRight class="w-4 h-4 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </span>
                </div>
              </div>
            </article>
          </SwiperSlide>
        </Swiper>
      </div>

      <!-- Desktop Circular Next Button -->
      <button
        v-if="projects.length > 3"
        type="button"
        @click="updatesSwiper?.slideNext()"
        class="hidden md:flex w-12 h-12 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-700 hover:text-white items-center justify-center shrink-0 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-amber-500/25 hover:scale-105 active:scale-95 cursor-pointer"
        title="ถัดไป"
        aria-label="Next updated projects"
      >
        <ArrowRight class="w-5 h-5" />
      </button>
    </div>

    <!-- Progress Dots -->
    <div v-if="projects.length > 3" class="flex items-center justify-center gap-1.5 mt-5">
      <button
        v-for="(_, i) in Math.max(1, projects.length - 2)"
        :key="`new-dot-${i}`"
        type="button"
        @click="updatesSwiper?.slideTo(i)"
        :class="[
          'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
          updatesActiveIndex === i ? 'w-6 bg-amber-500' : 'w-1.5 bg-slate-200 hover:bg-slate-300'
        ]"
        :aria-label="`Go to update slide ${i + 1}`"
      />
    </div>
  </section>
</template>

