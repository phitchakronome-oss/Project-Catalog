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
  FolderKanban,
  Atom,
  Sparkles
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

// Interactive 3D tilt for hero command card
const tiltX = ref(0)
const tiltY = ref(0)

const onHeroMouseMove = (e: MouseEvent) => {
  if (!import.meta.client) return
  const nx = (e.clientX / window.innerWidth) * 2 - 1
  const ny = (e.clientY / window.innerHeight) * 2 - 1
  tiltY.value = nx * 4.5
  tiltX.value = -ny * 4.5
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
    document.addEventListener('click', handleClickOutside)

    // GSAP Cinematic Futuristic Entrance
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(
      heroBadgeRef.value,
      { opacity: 0, y: -20, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7 }
    )
      .fromTo(
        heroTitleRef.value,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.8 },
        '-=0.45'
      )
      .fromTo(
        heroSearchRef.value,
        { opacity: 0, y: 24, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.75 },
        '-=0.5'
      )
      .fromTo(
        heroTagsRef.value,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6 },
        '-=0.45'
      )
      .fromTo(
        heroStatsRef.value,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.75 },
        '-=0.4'
      )
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('click', handleClickOutside)
  }
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <section
    @mousemove="onHeroMouseMove"
    class="relative w-full min-h-[calc(100vh-64px)] py-16 sm:py-20 bg-gradient-to-br from-[#4C1D95] via-[#582C83] to-[#3B1566] overflow-hidden select-none flex items-center justify-center border-b border-purple-300/40"
  >
    <!-- Layer 1: Base Faculty Image (Bright & Vibrant) -->
    <div class="absolute inset-0 overflow-hidden opacity-45">
      <img
        src="/images/B-Sci-scaled.jpg"
        alt="คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
        class="w-full h-full object-cover object-center scale-105 filter saturate-125"
      />
    </div>

    <!-- Layer 2: Official RMUTP Science & Tech Video Background -->
    <div
      v-if="isClientMounted"
      class="absolute inset-0 overflow-hidden pointer-events-none z-[2] opacity-40"
    >
      <iframe
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full min-h-[56.25vw] h-[56.25vw] max-w-none pointer-events-none scale-110"
        src="https://www.youtube.com/embed/Ysr56eUoniM?autoplay=1&mute=1&loop=1&playlist=Ysr56eUoniM&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&start=6"
        title="คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      />
    </div>

    <!-- Layer 3: Vibrant Royal Purple & Warm Golden Aurora Overlays (Never Black!) -->
    <div class="absolute inset-0 bg-gradient-to-b from-[#4C1D95]/70 via-[#582C83]/55 to-[#3B1566]/85 pointer-events-none z-[3]" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.22)_0%,rgba(88,44,131,0.65)_80%)] pointer-events-none z-[3]" />

    <!-- Layer 4: Interactive Three.js 3D Quantum Atomic & Molecular Canvas -->
    <ClientOnly>
      <SciQuantumCanvas variant="hero" class="absolute inset-0 w-full h-full z-[4]" />
    </ClientOnly>

    <!-- Decorative Radiant Gold & Violet Sunflare Orbs -->
    <div class="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[340px] bg-amber-300/25 blur-[130px] rounded-full pointer-events-none z-[4]" />
    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 w-[780px] h-[260px] bg-purple-400/30 blur-[140px] rounded-full pointer-events-none z-[4]" />

    <!-- Center: Luminous Holographic Command Console -->
    <div
      ref="searchContainerRef"
      class="relative w-full max-w-3xl px-4 sm:px-6 z-20 -mt-6"
    >
      <div
        class="transition-transform duration-200 ease-out"
        :style="{
          transform: `perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`
        }"
      >
        <div class="text-center mb-7 sm:mb-9">
          <!-- Quantum Badge -->
          <div
            ref="heroBadgeRef"
            class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-xl border border-amber-300/70 text-amber-200 text-[11px] sm:text-xs font-extrabold tracking-wider mb-5 shadow-[0_4px_25px_rgba(245,158,11,0.3)]"
          >
            <Atom class="w-4 h-4 text-amber-300 animate-spin" style="animation-duration: 8s" />
            <span>{{ t('hero.badge') }}</span>
            <span class="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          </div>

          <div ref="heroTitleRef">
            <h1 class="font-heading text-3xl sm:text-5xl md:text-[54px] font-black tracking-tight leading-[1.12] sci-hero-gradient drop-shadow-[0_4px_22px_rgba(59,21,102,0.65)]">
              {{ t('hero.title') }}
            </h1>
            <p class="text-white/95 text-xs sm:text-base font-medium mt-3.5 max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_8px_rgba(59,21,102,0.6)]">
              {{ t('hero.subtitle') }}
            </p>
          </div>
        </div>

        <!-- Luminous Frosted White Search Bar -->
        <div ref="heroSearchRef" class="relative max-w-2xl mx-auto">
          <!-- Outer Golden-Violet Glow Halo -->
          <div class="absolute -inset-1.5 rounded-full bg-gradient-to-r from-amber-300 via-purple-400 to-amber-300 opacity-60 blur-lg pointer-events-none" />

          <form
            @submit.prevent="handleSearch"
            class="relative w-full bg-white/95 backdrop-blur-2xl rounded-full shadow-[0_20px_55px_rgba(59,21,102,0.45)] border-2 border-white p-2 pl-6 sm:pl-7 pr-2.5 flex items-center gap-2.5 transition-all focus-within:ring-4 focus-within:ring-amber-400/45 focus-within:bg-white"
          >
            <Sparkles class="w-5 h-5 text-amber-500 shrink-0 hidden sm:block animate-pulse" />

            <input
              v-model="searchQuery"
              type="text"
              @focus="searchQuery.trim() && (showDropdown = true)"
              :placeholder="t('hero.searchPlaceholder')"
              class="flex-1 bg-transparent py-2.5 sm:py-3 text-base sm:text-lg text-slate-900 placeholder:text-slate-400 outline-none font-semibold"
            />

            <Loader2 v-if="isSearching" class="w-4 h-4 text-amber-500 animate-spin shrink-0 mr-1" />

            <button
              v-if="searchQuery"
              type="button"
              @click="clearSearch"
              class="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition shrink-0 cursor-pointer"
              :title="t('hero.clearSearch')"
            >
              <X class="w-4 h-4" />
            </button>

            <button
              type="submit"
              class="px-5 h-11 sm:h-12 rounded-full bg-gradient-to-r from-[#582C83] via-purple-700 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white hover:text-slate-950 font-heading font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_6px_20px_rgba(88,44,131,0.35)] cursor-pointer shrink-0"
              :title="t('hero.searchButton')"
            >
              <Search class="w-4 h-4 stroke-[2.5]" />
              <span class="hidden sm:inline">{{ currentLang === 'en' ? 'Search' : 'ค้นหา' }}</span>
            </button>
          </form>

          <!-- Autocomplete 5 Projects Dropdown (Bright Frosted Pearl Glass) -->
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
              class="absolute left-0 right-0 top-full mt-3 bg-white/98 backdrop-blur-2xl rounded-2xl shadow-[0_24px_60px_rgba(59,21,102,0.35)] border border-purple-200 overflow-hidden z-30 text-left"
            >
              <div class="px-5 py-3 border-b border-purple-100 flex items-center justify-between bg-purple-50/70">
                <span class="text-[11px] font-bold text-[#582C83] uppercase tracking-wider flex items-center gap-1.5">
                  <FolderKanban class="w-3.5 h-3.5 text-amber-500" />
                  <span>{{ t('hero.matchingHeader') }}</span>
                </span>
                <span class="text-[11px] font-mono text-purple-600/70">
                  {{ t('hero.foundItems', { count: suggestions.length }) }}
                </span>
              </div>

              <div v-if="suggestions.length > 0" class="divide-y divide-purple-50 max-h-80 overflow-y-auto">
                <div
                  v-for="(item, idx) in suggestions"
                  :key="item.idsheet || idx"
                  @click="selectProject(item)"
                  class="px-5 py-3.5 hover:bg-amber-50/70 transition-colors flex items-center justify-between cursor-pointer group"
                >
                  <div class="flex items-center gap-3.5 min-w-0 flex-1">
                    <div class="w-9 h-9 rounded-xl bg-purple-100/80 text-[#582C83] flex items-center justify-center shrink-0 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                      <FileText class="w-4 h-4" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-extrabold text-slate-900 group-hover:text-[#582C83] transition-colors truncate">
                        {{ item.sheet_name }}
                      </p>
                      <p class="text-xs text-slate-500 font-medium truncate mt-0.5">
                        {{ item.Subject?.subject_name || (currentLang === 'en' ? 'Project Document / Student Work' : 'เอกสารโครงงาน / ผลงานนักศึกษา') }}
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1 text-slate-400 group-hover:text-[#582C83] transition-colors shrink-0 ml-3">
                    <span class="text-xs font-semibold hidden sm:inline">{{ currentLang === 'en' ? 'View' : 'เปิดดู' }}</span>
                    <ArrowUpRight class="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </div>

              <div v-else-if="!isSearching" class="p-6 text-center text-slate-500">
                <p class="text-sm font-bold text-slate-800">{{ t('hero.noResults') }}</p>
                <p class="text-xs text-slate-400 mt-1">
                  {{ currentLang === 'en' ? 'Try searching another keyword or browse all projects' : 'ลองพิมพ์ด้วยคำค้นอื่น หรือกดดูโปรเจกต์ทั้งหมด' }}
                </p>
              </div>

              <div
                @click="handleSearch"
                class="px-5 py-3 bg-purple-50/80 hover:bg-amber-100/70 border-t border-purple-100 text-xs font-extrabold text-[#582C83] hover:text-amber-800 transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{{ t('hero.seeAllResults', { query: searchQuery }) }}</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </div>
            </div>
          </Transition>
        </div>

        <!-- Quick Major Filter Chips -->
        <div ref="heroTagsRef" class="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span class="text-[11px] font-mono uppercase tracking-wider font-extrabold text-amber-200 mr-1 drop-shadow">
            {{ t('hero.quickFilterLabel') }}
          </span>
          <NuxtLink
            v-for="tag in quickSearchTags"
            :key="tag.to"
            :to="tag.to"
            class="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-gradient-to-r hover:from-amber-400 hover:to-yellow-300 text-white hover:text-slate-950 border border-white/40 hover:border-amber-200 backdrop-blur-xl text-xs font-bold transition-all shadow-sm hover:shadow-[0_0_20px_rgba(245,158,11,0.5)] hover:-translate-y-0.5"
          >
            {{ tag.label }}
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Floating Telemetry Stats Dock (Bottom — Luminous Frosted Glass) -->
    <div
      ref="heroStatsRef"
      class="absolute bottom-5 sm:bottom-7 left-3 sm:left-6 md:left-10 right-3 sm:right-auto z-20 pointer-events-auto"
    >
      <div class="bg-white/20 hover:bg-white/30 backdrop-blur-2xl border border-white/45 rounded-2xl p-1.5 sm:p-2.5 shadow-[0_12px_36px_rgba(59,21,102,0.35)] flex items-center justify-around sm:justify-start divide-x divide-white/30 text-white transition-all max-w-full">
        <NuxtLink
          to="/project"
          class="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1 group hover:opacity-95 transition cursor-pointer"
        >
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400/35 border border-amber-200/60 text-amber-200 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
            <FolderKanban class="w-4 h-4" />
          </div>
          <div class="text-left">
            <div class="text-xs sm:text-base font-mono font-black leading-tight flex items-baseline gap-0.5 text-white drop-shadow">
              <span>{{ projectCount }}</span>
              <span class="text-[10px] sm:text-xs text-amber-300 font-bold">+</span>
            </div>
            <p class="text-[9px] sm:text-[11px] text-white/95 whitespace-nowrap mt-0.5 font-medium drop-shadow">{{ t('hero.stat.projects') }}</p>
          </div>
        </NuxtLink>

        <NuxtLink
          to="/Allearn_professor"
          class="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1 group hover:opacity-95 transition cursor-pointer"
        >
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-300/35 border border-purple-200/60 text-white flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-white group-hover:text-[#582C83] transition-all">
            <GraduationCap class="w-4 h-4" />
          </div>
          <div class="text-left">
            <div class="text-xs sm:text-base font-mono font-black leading-tight flex items-baseline gap-1 text-white drop-shadow">
              <span>{{ professorCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-amber-200 font-semibold">{{ currentLang === 'en' ? '' : 'ท่าน' }}</span>
            </div>
            <p class="text-[9px] sm:text-[11px] text-white/95 whitespace-nowrap mt-0.5 font-medium drop-shadow">{{ t('hero.stat.advisors') }}</p>
          </div>
        </NuxtLink>

        <div class="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1">
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-300/30 border border-amber-200/50 text-amber-100 flex items-center justify-center shrink-0">
            <Users class="w-4 h-4" />
          </div>
          <div class="text-left">
            <div class="text-xs sm:text-base font-mono font-black leading-tight flex items-baseline gap-1 text-white drop-shadow">
              <span>{{ studentCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-amber-200 font-semibold">{{ currentLang === 'en' ? '' : 'บัญชี' }}</span>
            </div>
            <p class="text-[9px] sm:text-[11px] text-white/95 whitespace-nowrap mt-0.5 font-medium drop-shadow">{{ t('hero.stat.students') }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
