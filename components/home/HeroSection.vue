<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  Search,
  ArrowRight,
  GraduationCap,
  Users,
  X,
  FileText,
  ArrowUpRight,
  Loader2,
  FolderKanban
} from 'lucide-vue-next'
import gsap from 'gsap'
import { sheetService } from '~/services'
import { useLanguage } from '~/composables/useLanguage'
import type { Sheet } from '~/model'

defineProps<{
  projectCount: number
  professorCount: number
  studentCount: number
}>()

const { t, currentLang } = useLanguage()

// ================= SEARCH & AUTOCOMPLETE STATE =================
const searchQuery = ref<string>('')
const suggestions = ref<Sheet[]>([])
const isSearching = ref<boolean>(false)
const showDropdown = ref<boolean>(false)
const searchContainerRef = ref<HTMLElement | null>(null)
const heroBadgeRef = ref<HTMLElement | null>(null)
const heroTitleRef = ref<HTMLElement | null>(null)
const heroSearchRef = ref<HTMLElement | null>(null)
const heroTagsRef = ref<HTMLElement | null>(null)
const heroStatsRef = ref<HTMLElement | null>(null)
const isClientMounted = ref<boolean>(false)
const isDesktop = ref<boolean>(false)

let desktopMediaQuery: MediaQueryList | null = null
const updateDesktopMatch = (e?: MediaQueryListEvent) => {
  isDesktop.value = e ? e.matches : Boolean(desktopMediaQuery?.matches)
}

const quickSearchTags = computed(() => [
  { label: t('hero.tag.cs'), to: '/project?major=M01' },
  { label: t('hero.tag.ds'), to: '/project?major=M04' },
  { label: t('hero.tag.env'), to: '/project?major=M02' },
  { label: t('hero.tag.mat'), to: '/project?major=M03' }
])

let debounceTimer: ReturnType<typeof setTimeout> | null = null

const fetchProjectSuggestions = async (query: string) => {
  const clean = query.trim()
  if (!clean) {
    suggestions.value = []
    showDropdown.value = false
    return
  }

  isSearching.value = true
  try {
    const data = await sheetService.searchSuggestions(clean, 5)
    suggestions.value = data || []
    showDropdown.value = true
  } catch (err) {
    console.error('Error fetching search suggestions:', err)
    suggestions.value = []
  } finally {
    isSearching.value = false
  }
}

watch(searchQuery, (newVal) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  const q = newVal.trim()
  if (!q) {
    suggestions.value = []
    showDropdown.value = false
    return
  }
  debounceTimer = setTimeout(() => {
    fetchProjectSuggestions(q)
  }, 180)
})

const handleSearch = () => {
  showDropdown.value = false
  const query = searchQuery.value.trim()
  navigateTo(query ? `/project?q=${encodeURIComponent(query)}` : '/project')
}

const selectProject = (item: Sheet) => {
  showDropdown.value = false
  if (item.idsheet) {
    navigateTo(`/content/${item.idsheet}`)
  } else if (item.sheet_name) {
    navigateTo(`/project?q=${encodeURIComponent(item.sheet_name)}`)
  }
}

const clearSearch = () => {
  searchQuery.value = ''
  suggestions.value = []
  showDropdown.value = false
}

const handleClickOutside = (e: MouseEvent) => {
  if (searchContainerRef.value && !searchContainerRef.value.contains(e.target as Node)) {
    showDropdown.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    isClientMounted.value = true
    desktopMediaQuery = window.matchMedia('(min-width: 768px)')
    updateDesktopMatch()
    desktopMediaQuery.addEventListener('change', updateDesktopMatch)
    document.addEventListener('click', handleClickOutside)

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(
      heroBadgeRef.value,
      { opacity: 0, y: -16, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.65, clearProps: 'transform' }
    )
      .fromTo(
        heroTitleRef.value,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.75, clearProps: 'transform' },
        '-=0.4'
      )
      .fromTo(
        heroSearchRef.value,
        { opacity: 0, y: 20, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, clearProps: 'transform' },
        '-=0.45'
      )
      .fromTo(
        heroTagsRef.value,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, clearProps: 'transform' },
        '-=0.4'
      )
      .fromTo(
        heroStatsRef.value,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.65, clearProps: 'transform' },
        '-=0.35'
      )
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('click', handleClickOutside)
    desktopMediaQuery?.removeEventListener('change', updateDesktopMatch)
  }
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <section class="relative w-full h-[calc(100vh-57px)] min-h-[560px] bg-slate-950 overflow-hidden select-none flex items-center justify-center">
    <!-- Layer 1: Base Background Image -->
    <div class="absolute inset-0 overflow-hidden">
      <img
        src="/images/B-Sci-scaled.jpg"
        alt="คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
        class="w-full h-full object-cover object-center"
      />
    </div>

    <!-- Layer 2: Official RMUTP Science & Tech Video Background (Desktop only) -->
    <div
      v-if="isClientMounted && isDesktop"
      class="hidden md:block absolute inset-0 overflow-hidden pointer-events-none z-10 transform-gpu will-change-transform"
    >
      <iframe
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full min-h-[56.25vw] h-[56.25vw] max-w-none pointer-events-none scale-110"
        src="https://www.youtube.com/embed/Ysr56eUoniM?autoplay=1&mute=1&loop=1&playlist=Ysr56eUoniM&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&start=6"
        title="คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      />
    </div>

    <!-- Layer 3: Faculty Purple Gradient & Vignette Overlay -->
    <div class="absolute inset-0 bg-gradient-to-br from-[#3b1d5e]/85 via-[#582C83]/55 to-slate-950/80 pointer-events-none z-10" />
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(30,16,49,0.55)_100%)] pointer-events-none z-10" />

    <!-- Center: Headline, Search Bar & Quick Tags -->
    <div
      ref="searchContainerRef"
      class="relative w-full max-w-xl sm:max-w-2xl px-4 sm:px-6 z-20 -mt-6"
    >
      <div class="text-center mb-6 sm:mb-7">
        <div
          ref="heroBadgeRef"
          class="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#3b1d5e]/65 backdrop-blur-md border border-amber-400/50 text-amber-300 text-[11px] sm:text-xs font-bold tracking-wide mb-3 shadow-sm"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span>{{ t('hero.badge') }}</span>
        </div>

        <div ref="heroTitleRef">
          <h1 class="font-heading text-2xl sm:text-4xl md:text-[42px] font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            {{ t('hero.title') }}
          </h1>
          <p class="text-white/85 text-xs sm:text-sm font-medium mt-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
            {{ t('hero.subtitle') }}
          </p>
        </div>
      </div>

      <!-- Search Pill -->
      <div ref="heroSearchRef" class="relative">
        <form
          @submit.prevent="handleSearch"
          class="relative w-full bg-white/95 backdrop-blur-md rounded-full shadow-[0_16px_50px_rgba(0,0,0,0.35)] border border-white/95 p-1.5 pl-6 sm:pl-7 pr-2 flex items-center gap-2 hover:bg-white transition-all focus-within:ring-4 focus-within:ring-amber-400/50 focus-within:bg-white"
        >
          <input
            v-model="searchQuery"
            type="text"
            @focus="searchQuery.trim() && (showDropdown = true)"
            :placeholder="t('hero.searchPlaceholder')"
            class="flex-1 bg-transparent py-2.5 sm:py-3.5 text-base sm:text-lg text-slate-800 placeholder:text-slate-400 outline-none font-medium"
          />

          <Loader2 v-if="isSearching" class="w-4 h-4 text-amber-500 animate-spin shrink-0 mr-1" />

          <button
            v-if="searchQuery"
            type="button"
            @click="clearSearch"
            class="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition shrink-0 cursor-pointer"
            :title="t('hero.clearSearch')"
          >
            <X class="w-4 h-4" />
          </button>

          <button
            type="submit"
            class="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-md shadow-amber-500/30 cursor-pointer shrink-0"
            :title="t('hero.searchButton')"
          >
            <Search class="w-5 h-5" />
          </button>
        </form>

        <!-- Autocomplete 5 Projects Dropdown -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-2 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0 scale-100"
          leave-to-class="opacity-0 -translate-y-2 scale-95"
        >
          <div
            v-if="showDropdown && searchQuery.trim()"
            class="absolute left-0 right-0 top-full mt-3 bg-white/98 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-30 text-left"
          >
            <div class="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <FolderKanban class="w-3.5 h-3.5 text-amber-500" />
                <span>{{ t('hero.matchingHeader') }}</span>
              </span>
              <span class="text-[11px] font-mono text-slate-400">
                {{ t('hero.foundItems', { count: suggestions.length }) }}
              </span>
            </div>

            <div v-if="suggestions.length > 0" class="divide-y divide-slate-50 max-h-80 overflow-y-auto">
              <div
                v-for="(item, idx) in suggestions"
                :key="item.idsheet || idx"
                @click="selectProject(item)"
                class="px-5 py-3.5 hover:bg-amber-50/60 transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div class="flex items-center gap-3.5 min-w-0 flex-1">
                  <div class="w-9 h-9 rounded-xl bg-amber-100/70 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                    <FileText class="w-4 h-4" />
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-extrabold text-slate-800 group-hover:text-amber-600 transition-colors truncate">
                      {{ item.sheet_name }}
                    </p>
                    <p class="text-xs text-slate-400 font-medium truncate mt-0.5">
                      {{ item.Subject?.subject_name || (currentLang === 'en' ? 'Project Document / Student Work' : 'เอกสารโครงงาน / ผลงานนักศึกษา') }}
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-1 text-slate-400 group-hover:text-amber-500 transition-colors shrink-0 ml-3">
                  <span class="text-xs font-semibold hidden sm:inline">{{ currentLang === 'en' ? 'View' : 'เปิดดู' }}</span>
                  <ArrowUpRight class="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </div>

            <div v-else-if="!isSearching" class="p-6 text-center text-slate-500">
              <p class="text-sm font-bold text-slate-700">{{ t('hero.noResults') }}</p>
              <p class="text-xs text-slate-400 mt-1">
                {{ currentLang === 'en' ? 'Try searching another keyword or browse all projects' : 'ลองพิมพ์ด้วยคำค้นอื่น หรือกดดูโปรเจกต์ทั้งหมด' }}
              </p>
            </div>

            <div
              @click="handleSearch"
              class="px-5 py-3 bg-amber-50/50 hover:bg-amber-100/70 border-t border-slate-100 text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>{{ t('hero.seeAllResults', { query: searchQuery }) }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </div>
          </div>
        </Transition>
      </div>

      <!-- Quick Major Filter Chips -->
      <div ref="heroTagsRef" class="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span class="text-[11px] font-semibold text-white/75 mr-1 drop-shadow">{{ t('hero.quickFilterLabel') }}</span>
        <NuxtLink
          v-for="tag in quickSearchTags"
          :key="tag.to"
          :to="tag.to"
          class="px-3 py-1 rounded-full bg-white/15 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/25 hover:border-amber-400 backdrop-blur-md text-xs font-semibold transition-all shadow-sm"
        >
          {{ tag.label }}
        </NuxtLink>
      </div>
    </div>

    <!-- Floating Stats Pill (Bottom-Left) -->
    <div ref="heroStatsRef" class="absolute bottom-4 sm:bottom-6 left-3 sm:left-6 md:left-8 right-3 sm:right-auto z-20 pointer-events-auto">
      <div class="bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 rounded-2xl p-1 sm:p-2 shadow-lg flex items-center justify-around sm:justify-start divide-x divide-white/25 text-white transition-all max-w-full">
        <NuxtLink
          to="/project"
          class="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1 group hover:opacity-90 transition cursor-pointer"
        >
          <div class="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <FolderKanban class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div class="text-left">
            <div class="text-[11px] sm:text-sm font-bold leading-tight flex items-baseline gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              <span>{{ projectCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-amber-300 font-semibold">+</span>
            </div>
            <p class="text-[9px] sm:text-[10px] text-white/90 whitespace-nowrap mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">{{ t('hero.stat.projects') }}</p>
          </div>
        </NuxtLink>

        <NuxtLink
          to="/Allearn_professor"
          class="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1 group hover:opacity-90 transition cursor-pointer"
        >
          <div class="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-purple-400/30 text-purple-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <GraduationCap class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div class="text-left">
            <div class="text-[11px] sm:text-sm font-bold leading-tight flex items-baseline gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              <span>{{ professorCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-purple-200 font-semibold">{{ currentLang === 'en' ? '' : 'ท่าน' }}</span>
            </div>
            <p class="text-[9px] sm:text-[10px] text-white/90 whitespace-nowrap mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">{{ t('hero.stat.advisors') }}</p>
          </div>
        </NuxtLink>

        <div class="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1">
          <div class="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-blue-400/30 text-blue-200 flex items-center justify-center shrink-0">
            <Users class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div class="text-left">
            <div class="text-[11px] sm:text-sm font-bold leading-tight flex items-baseline gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              <span>{{ studentCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-blue-200 font-semibold">{{ currentLang === 'en' ? '' : 'บัญชี' }}</span>
            </div>
            <p class="text-[9px] sm:text-[10px] text-white/90 whitespace-nowrap mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">{{ t('hero.stat.students') }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

