<script setup lang="ts">
import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, FolderKanban, Heart, ChevronRight, Sparkles } from 'lucide-vue-next'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Keyboard, A11y } from 'swiper/modules'
import type { Swiper as SwiperClass } from 'swiper'
import 'swiper/css'

import { useLanguage } from '~/composables/useLanguage'
import { formatProjectAuthor, formatProjectAdvisor, openProjectDetail } from '~/utils/projectFormatters'
import type { Sheet } from '~/model'

defineProps<{
  projects: Sheet[]
  loading: boolean
}>()

const { t, currentLang } = useLanguage()
const swiperModules = [Keyboard, A11y]
const popularSwiper = ref<SwiperClass | null>(null)
const popularActiveIndex = ref<number>(0)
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

const onPopularSwiper = (swiper: SwiperClass) => {
  popularSwiper.value = swiper
}

const onPopularSlideChange = (swiper: SwiperClass) => {
  popularActiveIndex.value = swiper.realIndex
}
</script>

<template>
  <section ref="sectionRef" class="max-w-7xl mx-auto px-6 pt-14 sm:pt-20 pb-8">
    <!-- Section Header + Controls -->
    <div class="flex items-end justify-between gap-4 mb-7 sm:mb-9">
      <div>
        <h2 class="font-heading text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-900 tracking-tight leading-tight">
          {{ t('home.popular.title') }}
        </h2>
        <p class="text-slate-500 text-xs sm:text-sm font-medium mt-1">
          {{ t('home.popular.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <!-- Mobile Slide Controls -->
        <div v-if="projects.length > 1" class="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            @click="popularSwiper?.slidePrev()"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-600 hover:text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Previous popular project"
          >
            <ArrowLeft class="w-4 h-4" />
          </button>
          <button
            type="button"
            @click="popularSwiper?.slideNext()"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-600 hover:text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Next popular project"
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
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div
        v-for="n in 2"
        :key="`pop-skel-${n}`"
        class="bg-white rounded-[24px] border border-slate-100 p-6 shadow-sm animate-pulse"
      >
        <div class="flex gap-5 items-start">
          <div class="w-28 h-38 rounded-xl bg-slate-200/80 shrink-0" />
          <div class="flex-1 space-y-3 pt-2">
            <div class="h-5 bg-slate-200/80 rounded-lg w-4/5" />
            <div class="h-4 bg-slate-200/60 rounded-lg w-3/5" />
            <div class="h-3.5 bg-slate-100 rounded-lg w-1/2 mt-4" />
            <div class="h-3.5 bg-slate-100 rounded-lg w-2/5" />
          </div>
        </div>
        <div class="mt-5 pt-3.5 border-t border-slate-100 flex justify-between">
          <div class="h-4 w-24 bg-slate-100 rounded" />
          <div class="h-4 w-24 bg-amber-100/70 rounded" />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="projects.length === 0"
      class="bg-white rounded-3xl border border-dashed border-slate-200 py-14 px-6 text-center"
    >
      <FolderKanban class="w-10 h-10 text-slate-300 mx-auto mb-3" />
      <p class="text-sm font-bold text-slate-700">ยังไม่มีโครงงานในระบบ</p>
      <p class="text-xs text-slate-400 mt-1">ร่วมแบ่งปันโครงงานแรกของคณะได้เลยวันนี้</p>
    </div>

    <!-- Swiper Horizontal Cards + Desktop Next Button -->
    <div v-else class="flex items-center gap-4 lg:gap-6">
      <div class="flex-1 min-w-0">
        <Swiper
          :modules="swiperModules"
          :slides-per-view="1"
          :space-between="20"
          :rewind="true"
          :grab-cursor="true"
          :keyboard="{ enabled: true }"
          :breakpoints="{
            640: { slidesPerView: 1.15, spaceBetween: 20 },
            960: { slidesPerView: 2, spaceBetween: 24 }
          }"
          class="!py-4 !-my-4 !px-1 !-mx-1"
          @swiper="onPopularSwiper"
          @slide-change="onPopularSlideChange"
        >
          <SwiperSlide
            v-for="(item, idx) in projects"
            :key="item.idsheet || `pop-${idx}`"
            class="!h-auto"
          >
            <article
              @click="openProjectDetail(item)"
              class="group relative rounded-[26px] border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_22px_48px_rgba(15,23,42,0.16)] hover:border-amber-400/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full min-h-[260px] cursor-pointer overflow-hidden bg-slate-900"
            >
              <div class="absolute inset-0">
                <ProjectBanner :sheet="item" overlay="card" />
              </div>

              <!-- Top Floating Badges -->
              <div class="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 text-amber-300 border border-white/15 backdrop-blur-md text-[11px] font-bold truncate max-w-[72%]">
                  <Sparkles class="w-3 h-3 text-amber-400 shrink-0" />
                  <span class="truncate">{{ item.Subject?.subject_name || 'โครงงานวิทยาศาสตร์ฯ' }}</span>
                </span>

                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 border border-rose-200/80 text-[11px] font-extrabold shadow-sm shrink-0">
                  <Heart class="w-3 h-3 fill-rose-500 text-rose-500" />
                  <span>{{ item.favCount ?? 0 }}</span>
                </span>
              </div>

              <!-- Bottom Frosted Glass Content Dock -->
              <div class="relative z-10 p-4 sm:p-5 pt-6 flex flex-col justify-end">
                <h3 class="font-heading font-extrabold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] mb-3">
                  {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
                </h3>

                <div class="rounded-2xl bg-white/95 backdrop-blur-md border border-white/80 px-4 py-3 shadow-lg flex items-center justify-between gap-3">
                  <div class="min-w-0 space-y-0.5 text-xs">
                    <p class="truncate font-bold text-slate-800">
                      <span class="text-slate-400 font-medium">{{ t('home.by') }} : </span>
                      <span>{{ formatProjectAuthor(item, t('home.unknownAuthor')) }}</span>
                    </p>
                    <p class="truncate text-[11px] text-slate-500 font-medium">
                      <span class="text-slate-400">{{ t('home.advisor') }} : </span>
                      <span>{{ formatProjectAdvisor(item, currentLang, t('home.unknownAdvisor')) }}</span>
                    </p>
                  </div>

                  <span class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 group-hover:bg-amber-500 text-amber-700 group-hover:text-slate-950 text-xs font-extrabold transition-colors">
                    <span>{{ t('home.seeOriginal') }}</span>
                    <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </article>
          </SwiperSlide>
        </Swiper>
      </div>

      <!-- Desktop Circular Next Button -->
      <button
        v-if="projects.length > 2"
        type="button"
        @click="popularSwiper?.slideNext()"
        class="hidden md:flex w-12 h-12 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-700 hover:text-white items-center justify-center shrink-0 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-amber-500/25 hover:scale-105 active:scale-95 cursor-pointer"
        title="ถัดไป"
        aria-label="Next popular projects"
      >
        <ArrowRight class="w-5 h-5" />
      </button>
    </div>

    <!-- Progress Dots -->
    <div v-if="projects.length > 2" class="flex items-center justify-center gap-1.5 mt-5">
      <button
        v-for="(_, i) in Math.max(1, projects.length - 1)"
        :key="`pop-dot-${i}`"
        type="button"
        @click="popularSwiper?.slideTo(i)"
        :class="[
          'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
          popularActiveIndex === i ? 'w-6 bg-amber-500' : 'w-1.5 bg-slate-200 hover:bg-slate-300'
        ]"
        :aria-label="`Go to slide ${i + 1}`"
      />
    </div>
  </section>
</template>

