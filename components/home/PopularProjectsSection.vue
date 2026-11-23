<script setup lang="ts">
import { ref } from 'vue'
import { ArrowLeft, ArrowRight, FolderKanban, Heart, ChevronRight, Sparkles, Flame } from 'lucide-vue-next'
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

const onPopularSwiper = (swiper: SwiperClass) => {
  popularSwiper.value = swiper
}

const onPopularSlideChange = (swiper: SwiperClass) => {
  popularActiveIndex.value = swiper.realIndex
}
</script>

<template>
  <section class="relative max-w-7xl mx-auto px-6 pt-16 sm:pt-22 pb-10">
    <!-- Section Header + Controls -->
    <div class="flex items-end justify-between gap-4 mb-8 sm:mb-10">
      <div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest mb-2.5">
          <Flame class="w-3.5 h-3.5 text-amber-400" />
          <span>TRENDING RESEARCH // TOP SHOWCASE</span>
        </div>
        <h2 class="font-heading text-2xl sm:text-3xl md:text-[36px] font-black text-white tracking-tight leading-tight">
          {{ t('home.popular.title') }}
        </h2>
        <p class="text-purple-200/70 text-xs sm:text-sm font-medium mt-1">
          {{ t('home.popular.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <!-- Mobile Slide Controls -->
        <div v-if="projects.length > 1" class="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            @click="popularSwiper?.slidePrev()"
            class="w-9 h-9 rounded-full bg-purple-950/80 border border-purple-500/40 hover:bg-amber-500 text-purple-200 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Previous popular project"
          >
            <ArrowLeft class="w-4 h-4" />
          </button>
          <button
            type="button"
            @click="popularSwiper?.slideNext()"
            class="w-9 h-9 rounded-full bg-purple-950/80 border border-purple-500/40 hover:bg-amber-500 text-purple-200 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Next popular project"
          >
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>

        <NuxtLink
          to="/project"
          class="px-4 py-2 rounded-xl bg-purple-950/60 hover:bg-amber-500/20 border border-purple-500/30 hover:border-amber-400/50 text-xs sm:text-sm font-bold text-amber-300 transition-all flex items-center gap-1.5 group"
        >
          <span>{{ t('home.popular.seeAll') }}</span>
          <ChevronRight class="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </NuxtLink>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div
        v-for="n in 2"
        :key="`pop-skel-${n}`"
        class="sci-card rounded-[26px] p-6 animate-pulse min-h-[270px]"
      >
        <div class="flex gap-5 items-start">
          <div class="w-28 h-38 rounded-xl bg-purple-900/40 shrink-0" />
          <div class="flex-1 space-y-3 pt-2">
            <div class="h-5 bg-purple-800/40 rounded-lg w-4/5" />
            <div class="h-4 bg-purple-900/40 rounded-lg w-3/5" />
            <div class="h-3.5 bg-purple-900/30 rounded-lg w-1/2 mt-4" />
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="projects.length === 0"
      class="sci-card rounded-3xl border-dashed py-14 px-6 text-center"
    >
      <FolderKanban class="w-10 h-10 text-amber-400/60 mx-auto mb-3" />
      <p class="text-sm font-bold text-white">ยังไม่มีโครงงานในระบบ</p>
      <p class="text-xs text-purple-200/60 mt-1">ร่วมแบ่งปันโครงงานแรกของคณะได้เลยวันนี้</p>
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
              class="group relative rounded-[28px] border border-purple-500/35 shadow-[0_14px_45px_rgba(0,0,0,0.65)] hover:shadow-[0_24px_60px_rgba(245,158,11,0.22),0_0_30px_rgba(139,92,246,0.3)] hover:border-amber-400/80 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full min-h-[280px] cursor-pointer overflow-hidden bg-[#0e071c]"
            >
              <div class="absolute inset-0">
                <ProjectBanner :sheet="item" overlay="card" />
              </div>

              <!-- Top Floating Badges -->
              <div class="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#090414]/80 text-amber-300 border border-amber-400/35 backdrop-blur-xl text-[11px] font-bold truncate max-w-[72%] shadow-md">
                  <Sparkles class="w-3 h-3 text-amber-400 shrink-0" />
                  <span class="truncate">{{ item.Subject?.subject_name || 'โครงงานวิทยาศาสตร์ฯ' }}</span>
                </span>

                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#120824]/90 text-rose-200 border border-rose-500/40 backdrop-blur-xl text-[11px] font-extrabold shadow-md shrink-0">
                  <Heart class="w-3 h-3 fill-rose-500 text-rose-500" />
                  <span>{{ item.favCount ?? 0 }}</span>
                </span>
              </div>

              <!-- Bottom Holographic Dark Glass Dock -->
              <div class="relative z-10 p-4 sm:p-5 pt-6 flex flex-col justify-end">
                <h3 class="font-heading font-extrabold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] mb-3.5">
                  {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
                </h3>

                <div class="rounded-2xl bg-[#0b0518]/90 backdrop-blur-xl border border-purple-500/35 group-hover:border-amber-400/45 px-4 py-3 shadow-2xl flex items-center justify-between gap-3 transition-colors">
                  <div class="min-w-0 space-y-0.5 text-xs">
                    <p class="truncate font-bold text-slate-100">
                      <span class="text-purple-300/70 font-medium">{{ t('home.by') }} : </span>
                      <span>{{ formatProjectAuthor(item, t('home.unknownAuthor')) }}</span>
                    </p>
                    <p class="truncate text-[11px] text-purple-200/75 font-medium">
                      <span class="text-purple-300/60">{{ t('home.advisor') }} : </span>
                      <span>{{ formatProjectAdvisor(item, currentLang, t('home.unknownAdvisor')) }}</span>
                    </p>
                  </div>

                  <span class="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-purple-600/20 group-hover:from-amber-500 group-hover:to-amber-400 border border-amber-400/40 text-amber-300 group-hover:text-slate-950 text-xs font-extrabold transition-all shadow-sm">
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
        class="hidden md:flex w-12 h-12 rounded-full bg-purple-950/80 border border-purple-500/40 hover:bg-gradient-to-r hover:from-amber-500 hover:to-amber-400 hover:border-amber-300 text-amber-300 hover:text-slate-950 items-center justify-center shrink-0 transition-all duration-300 shadow-[0_0_20px_rgba(88,44,131,0.4)] hover:shadow-[0_0_28px_rgba(245,158,11,0.55)] hover:scale-105 active:scale-95 cursor-pointer"
        title="ถัดไป"
        aria-label="Next popular projects"
      >
        <ArrowRight class="w-5 h-5" />
      </button>
    </div>

    <!-- Progress Dots -->
    <div v-if="projects.length > 2" class="flex items-center justify-center gap-1.5 mt-6">
      <button
        v-for="(_, i) in Math.max(1, projects.length - 1)"
        :key="`pop-dot-${i}`"
        type="button"
        @click="popularSwiper?.slideTo(i)"
        :class="[
          'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
          popularActiveIndex === i
            ? 'w-7 bg-gradient-to-r from-amber-400 to-yellow-300 shadow-[0_0_12px_rgba(245,158,11,0.7)]'
            : 'w-1.5 bg-purple-800/60 hover:bg-purple-600'
        ]"
        :aria-label="`Go to slide ${i + 1}`"
      />
    </div>
  </section>
</template>
