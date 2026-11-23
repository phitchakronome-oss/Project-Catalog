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
    class="relative w-full min-h-[calc(100vh-64px)] py-16 sm:py-20 bg-[#06030d] overflow-hidden select-none flex items-center justify-center border-b border-purple-500/25"
  >
    <!-- Layer 1: Base Faculty Image with Deep Cosmic Blend -->
    <div class="absolute inset-0 overflow-hidden opacity-30">
      <img
        src="/images/B-Sci-scaled.jpg"
        alt="คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
        class="w-full h-full object-cover object-center scale-105 filter saturate-150 contrast-125"
      />
    </div>

    <!-- Layer 2: Official RMUTP Science & Tech Video Background (Blended Holographically) -->
    <div
      v-if="isClientMounted"
      class="absolute inset-0 overflow-hidden pointer-events-none z-[2] opacity-25 mix-blend-screen"
    >
      <iframe
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full min-h-[56.25vw] h-[56.25vw] max-w-none pointer-events-none scale-110"
        src="https://www.youtube.com/embed/Ysr56eUoniM?autoplay=1&mute=1&loop=1&playlist=Ysr56eUoniM&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&start=6"
        title="คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      />
    </div>

    <!-- Layer 3: Cosmic Purple & Cyber Gold Gradient Overlays -->
    <div class="absolute inset-0 bg-gradient-to-b from-[#06030d]/85 via-[#110722]/65 to-[#06030d] pointer-events-none z-[3]" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(88,44,131,0.35)_0%,rgba(6,3,13,0.92)_75%)] pointer-events-none z-[3]" />

    <!-- Layer 4: Interactive Three.js 3D Quantum Atomic & Molecular Canvas -->
    <ClientOnly>
      <SciQuantumCanvas variant="hero" class="absolute inset-0 w-full h-full z-[4]" />
    </ClientOnly>

    <!-- Decorative Glowing Orbs & Cyber Grid -->
    <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[320px] bg-amber-500/15 blur-[130px] rounded-full pointer-events-none z-[4]" />
    <div class="absolute bottom-10 left-1/2 -translate-x-1/2 w-[780px] h-[260px] bg-purple-600/25 blur-[140px] rounded-full pointer-events-none z-[4]" />

    <!-- Center: Futuristic Holographic Command Console -->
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
            class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-purple-950/75 backdrop-blur-xl border border-amber-400/45 text-amber-300 text-[11px] sm:text-xs font-extrabold tracking-wider mb-5 shadow-[0_0_25px_rgba(245,158,11,0.25)]"
          >
            <Atom class="w-4 h-4 text-amber-400 animate-spin" style="animation-duration: 8s" />
            <span>{{ t('hero.badge') }}</span>
            <span class="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          </div>

          <div ref="heroTitleRef">
            <h1 class="font-heading text-3xl sm:text-5xl md:text-[54px] font-black tracking-tight leading-[1.12] sci-text-gradient drop-shadow-[0_4px_24px_rgba(139,92,246,0.45)]">
              {{ t('hero.title') }}
            </h1>
            <p class="text-purple-100/85 text-xs sm:text-base font-medium mt-3.5 max-w-xl mx-auto leading-relaxed">
              {{ t('hero.subtitle') }}
            </p>
          </div>
        </div>

        <!-- Futuristic Holographic Search Bar -->
        <div ref="heroSearchRef" class="relative max-w-2xl mx-auto">
          <!-- Outer Neon Glow Halo -->
          <div class="absolute -inset-1 rounded-full bg-gradient-to-r from-purple-600 via-amber-400 to-purple-600 opacity-45 blur-lg pointer-events-none" />

          <form
            @submit.prevent="handleSearch"
            class="relative w-full bg-[#0d061a]/90 backdrop-blur-2xl rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.8)] border border-amber-400/45 hover:border-amber-400/80 p-2 pl-6 sm:pl-7 pr-2.5 flex items-center gap-2.5 transition-all focus-within:ring-4 focus-within:ring-amber-400/30 focus-within:border-amber-300"
          >
            <Sparkles class="w-5 h-5 text-amber-400 shrink-0 hidden sm:block animate-pulse" />

            <input
              v-model="searchQuery"
              type="text"
              @focus="searchQuery.trim() && (showDropdown = true)"
              :placeholder="t('hero.searchPlaceholder')"
              class="flex-1 bg-transparent py-2.5 sm:py-3 text-base sm:text-lg text-white placeholder:text-purple-300/50 outline-none font-medium"
            />

            <Loader2 v-if="isSearching" class="w-4 h-4 text-amber-400 animate-spin shrink-0 mr-1" />

            <button
              v-if="searchQuery"
              type="button"
              @click="clearSearch"
              class="p-1.5 text-purple-300 hover:text-amber-300 rounded-full hover:bg-purple-800/40 transition shrink-0 cursor-pointer"
              :title="t('hero.clearSearch')"
            >
              <X class="w-4 h-4" />
            </button>

            <button
              type="submit"
              class="px-5 h-11 sm:h-12 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-slate-950 font-heading font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_24px_rgba(245,158,11,0.5)] cursor-pointer shrink-0"
              :title="t('hero.searchButton')"
            >
              <Search class="w-4 h-4 stroke-[2.5]" />
              <span class="hidden sm:inline">{{ currentLang === 'en' ? 'Search' : 'ค้นหา' }}</span>
            </button>
          </form>

          <!-- Autocomplete 5 Projects Dropdown (Holographic Dark Glass) -->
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
              class="absolute left-0 right-0 top-full mt-3 bg-[#110822]/95 backdrop-blur-2xl rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_30px_rgba(139,92,246,0.25)] border border-purple-500/40 overflow-hidden z-30 text-left"
            >
              <div class="px-5 py-3 border-b border-purple-500/25 flex items-center justify-between bg-purple-950/50">
                <span class="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <FolderKanban class="w-3.5 h-3.5 text-amber-400" />
                  <span>{{ t('hero.matchingHeader') }}</span>
                </span>
                <span class="text-[11px] font-mono text-purple-300/70">
                  {{ t('hero.foundItems', { count: suggestions.length }) }}
                </span>
              </div>

              <div v-if="suggestions.length > 0" class="divide-y divide-purple-500/15 max-h-80 overflow-y-auto">
                <div
                  v-for="(item, idx) in suggestions"
                  :key="item.idsheet || idx"
                  @click="selectProject(item)"
                  class="px-5 py-3.5 hover:bg-purple-900/40 transition-colors flex items-center justify-between cursor-pointer group"
                >
                  <div class="flex items-center gap-3.5 min-w-0 flex-1">
                    <div class="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                      <FileText class="w-4 h-4" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-extrabold text-white group-hover:text-amber-300 transition-colors truncate">
                        {{ item.sheet_name }}
                      </p>
                      <p class="text-xs text-purple-300/70 font-medium truncate mt-0.5">
                        {{ item.Subject?.subject_name || (currentLang === 'en' ? 'Project Document / Student Work' : 'เอกสารโครงงาน / ผลงานนักศึกษา') }}
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1 text-purple-300/70 group-hover:text-amber-300 transition-colors shrink-0 ml-3">
                    <span class="text-xs font-semibold hidden sm:inline">{{ currentLang === 'en' ? 'View' : 'เปิดดู' }}</span>
                    <ArrowUpRight class="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </div>

              <div v-else-if="!isSearching" class="p-6 text-center text-purple-200/70">
                <p class="text-sm font-bold text-white">{{ t('hero.noResults') }}</p>
                <p class="text-xs text-purple-300/60 mt-1">
                  {{ currentLang === 'en' ? 'Try searching another keyword or browse all projects' : 'ลองพิมพ์ด้วยคำค้นอื่น หรือกดดูโปรเจกต์ทั้งหมด' }}
                </p>
              </div>

              <div
                @click="handleSearch"
                class="px-5 py-3 bg-purple-950/70 hover:bg-amber-500/20 border-t border-purple-500/25 text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{{ t('hero.seeAllResults', { query: searchQuery }) }}</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </div>
            </div>
          </Transition>
        </div>

        <!-- Quick Major Filter Chips -->
        <div ref="heroTagsRef" class="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span class="text-[11px] font-mono uppercase tracking-wider font-semibold text-amber-300/80 mr-1">
            {{ t('hero.quickFilterLabel') }}
          </span>
          <NuxtLink
            v-for="tag in quickSearchTags"
            :key="tag.to"
            :to="tag.to"
            class="px-3.5 py-1.5 rounded-full bg-purple-950/65 hover:bg-gradient-to-r hover:from-amber-500 hover:to-amber-400 text-purple-100 hover:text-slate-950 border border-purple-400/35 hover:border-amber-300 backdrop-blur-xl text-xs font-bold transition-all shadow-[0_4px_15px_rgba(0,0,0,0.4)] hover:shadow-[0_0_20px_rgba(245,158,11,0.45)] hover:-translate-y-0.5"
          >
            {{ tag.label }}
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Floating Telemetry Stats Dock (Bottom) -->
    <div
      ref="heroStatsRef"
      class="absolute bottom-5 sm:bottom-7 left-3 sm:left-6 md:left-10 right-3 sm:right-auto z-20 pointer-events-auto"
    >
      <div class="bg-[#0e071c]/85 hover:bg-[#140a28]/95 backdrop-blur-2xl border border-purple-500/35 hover:border-amber-400/50 rounded-2xl p-1.5 sm:p-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.75),0_0_25px_rgba(88,44,131,0.35)] flex items-center justify-around sm:justify-start divide-x divide-purple-500/25 text-white transition-all max-w-full">
        <NuxtLink
          to="/project"
          class="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1 group hover:opacity-95 transition cursor-pointer"
        >
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <FolderKanban class="w-4 h-4" />
          </div>
          <div class="text-left">
            <div class="text-xs sm:text-base font-mono font-black leading-tight flex items-baseline gap-0.5 text-white">
              <span>{{ projectCount }}</span>
              <span class="text-[10px] sm:text-xs text-amber-400 font-bold">+</span>
            </div>
            <p class="text-[9px] sm:text-[11px] text-purple-200/80 whitespace-nowrap mt-0.5 font-medium">{{ t('hero.stat.projects') }}</p>
          </div>
        </NuxtLink>

        <NuxtLink
          to="/Allearn_professor"
          class="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1 group hover:opacity-95 transition cursor-pointer"
        >
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-200 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all shadow-[0_0_15px_rgba(168,85,247,0.25)]">
            <GraduationCap class="w-4 h-4" />
          </div>
          <div class="text-left">
            <div class="text-xs sm:text-base font-mono font-black leading-tight flex items-baseline gap-1 text-white">
              <span>{{ professorCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-purple-300 font-semibold">{{ currentLang === 'en' ? '' : 'ท่าน' }}</span>
            </div>
            <p class="text-[9px] sm:text-[11px] text-purple-200/80 whitespace-nowrap mt-0.5 font-medium">{{ t('hero.stat.advisors') }}</p>
          </div>
        </NuxtLink>

        <div class="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1">
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400/10 border border-amber-300/30 text-amber-200 flex items-center justify-center shrink-0">
            <Users class="w-4 h-4" />
          </div>
          <div class="text-left">
            <div class="text-xs sm:text-base font-mono font-black leading-tight flex items-baseline gap-1 text-white">
              <span>{{ studentCount }}</span>
              <span class="text-[9px] sm:text-[10px] text-amber-300 font-semibold">{{ currentLang === 'en' ? '' : 'บัญชี' }}</span>
            </div>
            <p class="text-[9px] sm:text-[11px] text-purple-200/80 whitespace-nowrap mt-0.5 font-medium">{{ t('hero.stat.students') }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
