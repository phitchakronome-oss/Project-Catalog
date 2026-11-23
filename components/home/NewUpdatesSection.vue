<script setup lang="ts">
import { ref } from 'vue'
import { ArrowLeft, ArrowRight, FileText, ChevronRight, Sparkles, Cpu } from 'lucide-vue-next'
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

const onUpdatesSwiper = (swiper: SwiperClass) => {
  updatesSwiper.value = swiper
}

const onUpdatesSlideChange = (swiper: SwiperClass) => {
  updatesActiveIndex.value = swiper.realIndex
}
</script>

<template>
  <section class="relative max-w-7xl mx-auto px-6 py-10 sm:py-14">
    <!-- Section Header + Controls -->
    <div class="flex items-end justify-between gap-4 mb-8 sm:mb-10">
      <div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/90 border border-purple-300 text-[#582C83] text-[10px] font-mono font-extrabold uppercase tracking-widest mb-2.5 shadow-2xs">
          <Cpu class="w-3.5 h-3.5 text-amber-600" />
          <span>LATEST TRANSMISSIONS // NEW UPLOADS</span>
        </div>
        <h2 class="font-heading text-2xl sm:text-3xl md:text-[36px] font-black sci-text-gradient tracking-tight leading-tight">
          {{ t('home.newUpdates.title') }}
        </h2>
        <p class="text-slate-600 text-xs sm:text-sm font-medium mt-1">
          {{ t('home.newUpdates.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <!-- Mobile Slide Controls -->
        <div v-if="projects.length > 1" class="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            @click="updatesSwiper?.slidePrev()"
            class="w-9 h-9 rounded-full bg-white border border-purple-200 hover:bg-[#582C83] text-[#582C83] hover:text-white flex items-center justify-center transition cursor-pointer shadow-xs"
            aria-label="Previous new update"
          >
            <ArrowLeft class="w-4 h-4" />
          </button>
          <button
            type="button"
            @click="updatesSwiper?.slideNext()"
            class="w-9 h-9 rounded-full bg-white border border-purple-200 hover:bg-[#582C83] text-[#582C83] hover:text-white flex items-center justify-center transition cursor-pointer shadow-xs"
            aria-label="Next new update"
          >
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>

        <NuxtLink
          to="/project"
          class="px-4 py-2 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 hover:border-amber-400 text-xs sm:text-sm font-extrabold text-[#582C83] transition-all flex items-center gap-1.5 group shadow-2xs"
        >
          <span>{{ t('home.popular.seeAll') }}</span>
          <ChevronRight class="w-4 h-4 text-amber-500 group-hover:translate-x-0.5 transition-transform" />
        </NuxtLink>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl">
      <div
        v-for="n in 3"
        :key="`new-skel-${n}`"
        class="sci-card rounded-[26px] p-4 animate-pulse"
      >
        <div class="aspect-[16/10] rounded-2xl bg-purple-100/80 mb-4" />
        <div class="h-4 bg-purple-100 rounded w-3/4 mb-2.5" />
        <div class="h-3 bg-purple-50 rounded w-1/2 mb-4" />
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="projects.length === 0"
      class="sci-card rounded-3xl border-dashed py-14 px-6 text-center"
    >
      <FileText class="w-10 h-10 text-amber-500 mx-auto mb-3" />
      <p class="text-sm font-bold text-slate-800">ยังไม่มีรายการอัปเดตใหม่</p>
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
              class="group sci-card rounded-[26px] overflow-hidden hover:-translate-y-2 flex flex-col h-full cursor-pointer"
            >
              <div class="relative aspect-[16/10] w-full overflow-hidden bg-purple-950">
                <ProjectBanner :sheet="item" overlay="portrait" />

                <div class="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                  <span
                    v-if="item.Subject?.subject_name"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#582C83] border border-purple-200 backdrop-blur-md text-[10px] font-extrabold truncate max-w-[78%] shadow-xs"
                  >
                    <Sparkles class="w-2.5 h-2.5 text-amber-500 shrink-0" />
                    <span class="truncate">{{ item.Subject.subject_name }}</span>
                  </span>
                </div>
              </div>

              <div class="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 class="font-heading font-extrabold text-[15px] sm:text-[17px] text-slate-900 group-hover:text-[#582C83] transition-colors leading-snug line-clamp-2">
                    {{ item.sheet_name || (currentLang === 'en' ? 'Science and Technology Project' : 'โครงงานวิทยาศาสตร์และเทคโนโลยี') }}
                  </h3>
                  <p class="text-xs text-slate-500 font-medium mt-2 truncate">
                    {{ t('home.by') }} {{ formatProjectAuthor(item, t('home.unknownAuthor')) }}
                  </p>
                </div>

                <div class="pt-3.5 mt-4 border-t border-purple-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-medium">
                  <span class="font-mono text-[11px]">{{ formatRelativeProjectDate(item.created_at, currentLang) }}</span>
                  <span class="inline-flex items-center gap-1 font-extrabold text-[#582C83] group-hover:text-amber-600">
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
        class="hidden md:flex w-12 h-12 rounded-full bg-white border border-purple-200 hover:bg-gradient-to-r hover:from-[#582C83] hover:to-purple-700 text-[#582C83] hover:text-amber-300 items-center justify-center shrink-0 transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
        title="ถัดไป"
        aria-label="Next updated projects"
      >
        <ArrowRight class="w-5 h-5" />
      </button>
    </div>

    <!-- Progress Dots -->
    <div v-if="projects.length > 3" class="flex items-center justify-center gap-1.5 mt-6">
      <button
        v-for="(_, i) in Math.max(1, projects.length - 2)"
        :key="`new-dot-${i}`"
        type="button"
        @click="updatesSwiper?.slideTo(i)"
        :class="[
          'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
          updatesActiveIndex === i
            ? 'w-7 bg-gradient-to-r from-[#582C83] to-amber-500'
            : 'w-1.5 bg-purple-200 hover:bg-purple-300'
        ]"
        :aria-label="`Go to update slide ${i + 1}`"
      />
    </div>
  </section>
</template>
