<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import {
  Search,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Users,
  ExternalLink,
  X,
  FileText,
  ArrowUpRight,
  Loader2,
  FolderKanban,
  Star,
  ChevronRight,
  Sparkles,
  Upload,
  Play,
  Image as ImageIcon
} from 'lucide-vue-next'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Keyboard, A11y } from 'swiper/modules'
import type { Swiper as SwiperClass } from 'swiper'
import 'swiper/css'

import { supabase } from '~/composables/useSupabase'
import type { Sheet } from '~/model'

const swiperModules = [Keyboard, A11y]

// ================= HERO SEARCH, MEDIA & STATS STATE =================
const searchQuery = ref<string>('')
const suggestions = ref<Sheet[]>([])
const isSearching = ref<boolean>(false)
const showDropdown = ref<boolean>(false)
const searchContainerRef = ref<HTMLElement | null>(null)

const projectCount = ref<number>(0)
const professorCount = ref<number>(0)
const studentCount = ref<number>(0)

// Hero Dynamic Background: Video Mode + Auto-Cycling Image Slideshow
const heroMode = ref<'video' | 'slides'>('video')
const isClientMounted = ref<boolean>(false)
const activeHeroSlide = ref<number>(0)
let heroSlideTimer: ReturnType<typeof setInterval> | null = null

const heroSlides = [
  {
    src: '/images/B-Sci-scaled.jpg',
    caption: 'อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร'
  },
  {
    src: '/images/pepstudy.jpg',
    caption: 'พื้นที่แห่งการค้นคว้าและพัฒนาโครงงานยุคดิจิทัล'
  },
  {
    src: '/images/sarinastudy.jpg',
    caption: 'คลังเอกสารวิชาการและผลงานวิจัยนักศึกษา'
  },
  {
    src: '/images/mark.jpg',
    caption: 'เครือข่ายนักศึกษาคณะวิทยาศาสตร์และเทคโนโลยี'
  }
]

const quickSearchTags = [
  { label: 'วิทยาการคอมพิวเตอร์', to: '/project?major=M01' },
  { label: 'วิทยาการข้อมูล & IT', to: '/project?major=M04' },
  { label: 'สิ่งแวดล้อม', to: '/project?major=M02' },
  { label: 'วัสดุศาสตร์ฯ', to: '/project?major=M03' }
]

const startHeroSlideTimer = () => {
  if (heroSlideTimer) clearInterval(heroSlideTimer)
  heroSlideTimer = setInterval(() => {
    activeHeroSlide.value = (activeHeroSlide.value + 1) % heroSlides.length
  }, 5500)
}

const selectHeroSlide = (idx: number) => {
  heroMode.value = 'slides'
  activeHeroSlide.value = idx
  startHeroSlideTimer()
}

// ================= SHOWCASE CAROUSELS STATE =================
const popularProjects = ref<Sheet[]>([])
const newUpdates = ref<Sheet[]>([])
const loadingProjects = ref<boolean>(true)

const popularSwiper = ref<SwiperClass | null>(null)
const updatesSwiper = ref<SwiperClass | null>(null)
const popularActiveIndex = ref<number>(0)
const updatesActiveIndex = ref<number>(0)

const onPopularSwiper = (swiper: SwiperClass) => {
  popularSwiper.value = swiper
}
const onPopularSlideChange = (swiper: SwiperClass) => {
  popularActiveIndex.value = swiper.realIndex
}

const onUpdatesSwiper = (swiper: SwiperClass) => {
  updatesSwiper.value = swiper
}
const onUpdatesSlideChange = (swiper: SwiperClass) => {
  updatesActiveIndex.value = swiper.realIndex
}

// Ease-out counter animation
const animateCounter = (refVal: { value: number }, target: number, duration = 800) => {
  if (target <= 0) {
    refVal.value = 0
    return
  }
  const startTime = performance.now()
  const step = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)
    refVal.value = Math.floor(ease * target)
    if (progress < 1) {
      requestAnimationFrame(step)
    } else {
      refVal.value = target
    }
  }
  requestAnimationFrame(step)
}

const fetchHeroStats = async () => {
  try {
    const [sheetsRes, profRes, accRes] = await Promise.all([
      supabase.from('Sheet').select('*', { count: 'exact', head: true }),
      supabase.from('Professor').select('*', { count: 'exact', head: true }),
      supabase.from('Account').select('*', { count: 'exact', head: true })
    ])

    const p = sheetsRes.count ?? 0
    const prof = profRes.count ?? 0
    const s = accRes.count ?? 0

    animateCounter(projectCount, p)
    animateCounter(professorCount, prof)
    animateCounter(studentCount, s)
  } catch (err) {
    console.error('Error fetching hero stats:', err)
  }
}

const fetchHomeProjects = async () => {
  loadingProjects.value = true
  try {
    const [sheetsRes, favRes, commentRes] = await Promise.all([
      supabase
        .from('Sheet')
        .select('*, Account(name, surname), Subject(subject_name), Professor(name, surname), Major(major_name)')
        .order('created_at', { ascending: false })
        .limit(12),
      supabase.from('favsheet').select('idsheet'),
      supabase.from('comment').select('idsheet')
    ])

    const rawSheets = (sheetsRes.data as unknown as Sheet[]) || []

    const favMap = new Map<string, number>()
    ;(favRes.data || []).forEach((row: any) => {
      const key = String(row.idsheet || '')
      if (key) favMap.set(key, (favMap.get(key) || 0) + 1)
    })

    const commentMap = new Map<string, number>()
    ;(commentRes.data || []).forEach((row: any) => {
      const key = String(row.idsheet || '')
      if (key) commentMap.set(key, (commentMap.get(key) || 0) + 1)
    })

    const enriched = rawSheets.map((s) => {
      const id = String(s.idsheet || '')
      const favs = favMap.get(id) || 0
      const comments = commentMap.get(id) || 0
      return {
        ...s,
        favCount: favs,
        ratingScore: '10/10',
        _popScore: favs * 10 + comments * 5 + ((s.description?.trim().length || 0) > 10 ? 3 : 0)
      }
    })

    // New Updates: strictly chronological newest projects first
    newUpdates.value = enriched.map(({ _popScore, ...rest }) => rest)

    // Most Popular: ranked by engagement & project completeness
    popularProjects.value = [...enriched]
      .sort((a, b) => b._popScore - a._popScore)
      .map(({ _popScore, ...rest }) => rest)
  } catch (err) {
    console.error('Error fetching home showcase projects:', err)
  } finally {
    loadingProjects.value = false
  }
}

// ================= FORMATTING HELPERS =================
const formatAuthor = (item: Sheet): string => {
  const acc = item.Account
  if (acc?.name || acc?.surname) {
    return `${acc.name || ''} ${acc.surname || ''}`.replace(/\s+/g, ' ').trim()
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
}

const formatAdvisor = (item: Sheet): string => {
  const prof = item.Professor
  if (prof?.name || prof?.surname) {
    return `${prof.name || ''} ${prof.surname || ''}`.replace(/\s+/g, ' ').trim()
  }
  if (item.Subject?.subject_name) {
    return `วิชา${item.Subject.subject_name}`
  }
  return 'คณาจารย์ประจำสาขาวิชา'
}

const formatRelativeThaiDate = (dateStr?: string): string => {
  if (!dateStr) return 'อัปเดตล่าสุด'
  const created = new Date(dateStr)
  if (Number.isNaN(created.getTime())) return 'อัปเดตล่าสุด'

  const now = new Date()
  const diffMs = Math.max(0, now.getTime() - created.getTime())
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return 'อัปเดตเมื่อสักครู่'
  if (diffMins < 60) return `อัปเดต ${diffMins} นาทีที่แล้ว`
  if (diffHours < 24) return `อัปเดต ${diffHours} ชั่วโมงที่แล้ว`
  if (diffDays === 1) return 'อัปเดตเมื่อวานนี้'
  if (diffDays < 30) return `อัปเดต ${diffDays} วันที่แล้ว`
  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths < 12) return `อัปเดต ${diffMonths} เดือนที่แล้ว`
  const diffYears = Math.floor(diffDays / 365)
  return `อัปเดต ${diffYears} ปีที่แล้ว`
}

const openProject = (item: Sheet) => {
  if (item.idsheet) {
    navigateTo(`/content/${item.idsheet}`)
  } else if (item.file_url && import.meta.client) {
    window.open(item.file_url, '_blank', 'noopener,noreferrer')
  }
}

// ================= SEARCH AUTOCOMPLETE LOGIC =================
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
    const { data, error } = await supabase
      .from('Sheet')
      .select('idsheet, sheet_name, sheet_cover, Subject(subject_name)')
      .ilike('sheet_name', `%${clean}%`)
      .limit(5)

    if (!error && data) {
      suggestions.value = data as unknown as Sheet[]
      showDropdown.value = true
    } else {
      suggestions.value = []
    }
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
  if (query) {
    navigateTo(`/project?q=${encodeURIComponent(query)}`)
  } else {
    navigateTo('/project')
  }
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
  }
  startHeroSlideTimer()
  fetchHeroStats()
  fetchHomeProjects()
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('click', handleClickOutside)
  }
  if (debounceTimer) clearTimeout(debounceTimer)
  if (heroSlideTimer) clearInterval(heroSlideTimer)
})

useHead({
  title: 'Science and Technology — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-[#FAFAF9] min-h-screen font-sans text-slate-900">
    <!-- ================= 1. HERO SECTION (DYNAMIC VIDEO + SLIDESHOW) ================= -->
    <section class="relative w-full h-[calc(100vh-57px)] min-h-[560px] bg-slate-950 overflow-hidden select-none flex items-center justify-center">
      <!-- Layer 1: Auto-Cycling Ken Burns Image Slideshow (Always active as base & slideshow mode) -->
      <div class="absolute inset-0 overflow-hidden">
        <div
          v-for="(slide, idx) in heroSlides"
          :key="slide.src"
          :class="[
            'absolute inset-0 transition-opacity duration-1000 ease-in-out',
            activeHeroSlide === idx ? 'opacity-100 z-10' : 'opacity-0 z-0'
          ]"
        >
          <img
            :src="slide.src"
            :alt="slide.caption"
            :class="[
              'w-full h-full object-cover object-center transition-transform duration-[6000ms] ease-out',
              activeHeroSlide === idx ? 'scale-110' : 'scale-100'
            ]"
          />
        </div>
      </div>

      <!-- Layer 2: Official RMUTP Science & Tech Video Background (When in Video Mode) -->
      <Transition
        enter-active-class="transition-opacity duration-700 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-500 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="heroMode === 'video' && isClientMounted"
          class="absolute inset-0 overflow-hidden pointer-events-none z-10"
        >
          <iframe
            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full min-h-[56.25vw] h-[56.25vw] max-w-none pointer-events-none scale-110"
            src="https://www.youtube.com/embed/Ysr56eUoniM?autoplay=1&mute=1&loop=1&playlist=Ysr56eUoniM&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&start=6"
            title="คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>
      </Transition>

      <!-- Layer 3: Rich Cinematic Gradient & Vignette Overlay for Contrast -->
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-slate-950/50 pointer-events-none z-10" />
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(2,6,23,0.45)_100%)] pointer-events-none z-10" />

      <!-- ================= TOP-RIGHT: VIDEO / SLIDESHOW SWITCHER ================= -->
      <div class="absolute top-4 sm:top-6 right-4 sm:right-8 z-20 flex items-center gap-2">
        <div class="bg-black/35 backdrop-blur-md border border-white/20 rounded-full p-1 flex items-center gap-1 shadow-lg">
          <button
            type="button"
            @click="heroMode = 'video'"
            :class="[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer',
              heroMode === 'video'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            ]"
          >
            <Play class="w-3 h-3 fill-current" />
            <span>วิดีโอคณะวิทย์ฯ</span>
          </button>

          <button
            type="button"
            @click="heroMode = 'slides'"
            :class="[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer',
              heroMode === 'slides'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            ]"
          >
            <ImageIcon class="w-3.5 h-3.5" />
            <span>สไลด์ภาพ</span>
          </button>
        </div>

        <!-- Slide Dots when in Slideshow Mode -->
        <div
          v-if="heroMode === 'slides'"
          class="hidden sm:flex items-center gap-1.5 bg-black/35 backdrop-blur-md border border-white/20 rounded-full px-3 py-2"
        >
          <button
            v-for="(slide, idx) in heroSlides"
            :key="`hero-dot-${idx}`"
            type="button"
            @click="selectHeroSlide(idx)"
            :class="[
              'h-2 rounded-full transition-all duration-300 cursor-pointer',
              activeHeroSlide === idx ? 'w-6 bg-amber-400' : 'w-2 bg-white/45 hover:bg-white/80'
            ]"
            :title="slide.caption"
          />
        </div>
      </div>

      <!-- ================= CENTER: HEADLINE, SEARCH BAR & QUICK TAGS ================= -->
      <div
        ref="searchContainerRef"
        class="relative w-full max-w-xl sm:max-w-2xl px-4 sm:px-6 z-20 -mt-6"
      >
        <!-- Hero Title & Subtitle Above Search -->
        <div class="text-center mb-6 sm:mb-7">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-amber-300 text-[11px] sm:text-xs font-bold tracking-wide mb-3 shadow-sm">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>FACULTY OF SCIENCE & TECHNOLOGY • RMUTP</span>
          </div>

          <h1 class="font-heading text-2xl sm:text-4xl md:text-[42px] font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            คลังโครงงานและผลงานวิจัยนักศึกษา
          </h1>
          <p class="text-white/85 text-xs sm:text-sm font-medium mt-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
            สืบค้นเล่มโปรเจกต์ วิทยานิพนธ์ และเอกสารวิชาการ คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
          </p>
        </div>

        <!-- The Main Search Input Pill -->
        <div class="relative">
          <form
            @submit.prevent="handleSearch"
            class="relative w-full bg-white/95 backdrop-blur-md rounded-full shadow-[0_16px_50px_rgba(0,0,0,0.35)] border border-white/95 p-1.5 pl-6 sm:pl-7 pr-2 flex items-center gap-2 hover:bg-white transition-all focus-within:ring-4 focus-within:ring-amber-400/50 focus-within:bg-white"
          >
            <input
              v-model="searchQuery"
              type="text"
              @focus="searchQuery.trim() && (showDropdown = true)"
              placeholder="ค้นหาชื่อโปรเจกต์, หัวข้องานวิจัย, รายวิชา..."
              class="flex-1 bg-transparent py-2.5 sm:py-3.5 text-base sm:text-lg text-slate-800 placeholder:text-slate-400 outline-none font-medium"
            />

            <!-- Loading Indicator -->
            <Loader2 v-if="isSearching" class="w-4 h-4 text-amber-500 animate-spin shrink-0 mr-1" />

            <!-- Clear Button (✕) -->
            <button
              v-if="searchQuery"
              type="button"
              @click="clearSearch"
              class="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition shrink-0 cursor-pointer"
              title="ล้างข้อความ"
            >
              <X class="w-4 h-4" />
            </button>

            <!-- Search Submit Button -->
            <button
              type="submit"
              class="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-md shadow-amber-500/30 cursor-pointer shrink-0"
              title="ค้นหาโปรเจกต์"
            >
              <Search class="w-5 h-5" />
            </button>
          </form>

          <!-- ================= AUTOCOMPLETE 5 CLOSEST PROJECTS DROPDOWN ================= -->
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
              <!-- Dropdown Header -->
              <div class="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <FolderKanban class="w-3.5 h-3.5 text-amber-500" />
                  <span>โปรเจกต์ที่ตรงกับคำค้นหา</span>
                </span>
                <span class="text-[11px] font-mono text-slate-400">
                  พบ {{ suggestions.length }} รายการ
                </span>
              </div>

              <!-- List of 5 Closest Projects -->
              <div v-if="suggestions.length > 0" class="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                <div
                  v-for="(item, idx) in suggestions"
                  :key="item.idsheet || idx"
                  @click="selectProject(item)"
                  class="px-5 py-3.5 hover:bg-amber-50/60 transition-colors flex items-center justify-between cursor-pointer group"
                >
                  <div class="flex items-center gap-3.5 min-w-0 flex-1">
                    <!-- Thumbnail / Icon -->
                    <div class="w-9 h-9 rounded-xl bg-amber-100/70 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                      <FileText class="w-4 h-4" />
                    </div>

                    <!-- Project Info -->
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-extrabold text-slate-800 group-hover:text-amber-600 transition-colors truncate">
                        {{ item.sheet_name }}
                      </p>
                      <p class="text-xs text-slate-400 font-medium truncate mt-0.5">
                        {{ item.Subject?.subject_name || 'เอกสารโครงงาน / ผลงานนักศึกษา' }}
                      </p>
                    </div>
                  </div>

                  <div class="flex items-center gap-1 text-slate-400 group-hover:text-amber-500 transition-colors shrink-0 ml-3">
                    <span class="text-xs font-semibold hidden sm:inline">เปิดดู</span>
                    <ArrowUpRight class="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </div>

              <!-- Empty State when no match -->
              <div v-else-if="!isSearching" class="p-6 text-center text-slate-500">
                <p class="text-sm font-bold text-slate-700">ไม่พบโปรเจกต์ที่ชื่อใกล้เคียงกับ "{{ searchQuery }}"</p>
                <p class="text-xs text-slate-400 mt-1">ลองพิมพ์ด้วยคำค้นอื่น หรือกดดูโปรเจกต์ทั้งหมด</p>
              </div>

              <!-- Footer: View All in Library -->
              <div
                @click="handleSearch"
                class="px-5 py-3 bg-amber-50/50 hover:bg-amber-100/70 border-t border-slate-100 text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>ค้นหาโปรเจกต์ทั้งหมดในระบบสำหรับ "{{ searchQuery }}"</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </div>
            </div>
          </Transition>
        </div>

        <!-- Quick Major Filter Chips Below Search Bar -->
        <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span class="text-[11px] font-semibold text-white/75 mr-1 drop-shadow">สาขาวิชา:</span>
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

      <!-- ================= FLOATING STATS PILL (BOTTOM-LEFT CORNER) ================= -->
      <div class="absolute bottom-5 sm:bottom-6 left-4 sm:left-6 md:left-8 z-20 pointer-events-auto">
        <div class="bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 rounded-2xl p-1.5 sm:p-2 shadow-lg flex items-center divide-x divide-white/25 text-white transition-all">
          <!-- Stat 1: Projects -->
          <NuxtLink
            to="/project"
            class="flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1 group hover:opacity-90 transition cursor-pointer"
          >
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FolderKanban class="w-4 h-4" />
            </div>
            <div class="text-left">
              <div class="text-xs sm:text-sm font-bold leading-tight flex items-baseline gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                <span>{{ projectCount }}</span>
                <span class="text-[10px] text-amber-300 font-semibold">+</span>
              </div>
              <p class="text-[10px] text-white/90 whitespace-nowrap mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">โปรเจกต์</p>
            </div>
          </NuxtLink>

          <!-- Stat 2: Faculty Professors -->
          <NuxtLink
            to="/Allearn_professor"
            class="flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1 group hover:opacity-90 transition cursor-pointer"
          >
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-purple-400/30 text-purple-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <GraduationCap class="w-4 h-4" />
            </div>
            <div class="text-left">
              <div class="text-xs sm:text-sm font-bold leading-tight flex items-baseline gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                <span>{{ professorCount }}</span>
                <span class="text-[10px] text-purple-200 font-semibold">ท่าน</span>
              </div>
              <p class="text-[10px] text-white/90 whitespace-nowrap mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">อาจารย์</p>
            </div>
          </NuxtLink>

          <!-- Stat 3: Student User Accounts -->
          <div class="flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1">
            <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-400/30 text-blue-200 flex items-center justify-center shrink-0">
              <Users class="w-4 h-4" />
            </div>
            <div class="text-left">
              <div class="text-xs sm:text-sm font-bold leading-tight flex items-baseline gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                <span>{{ studentCount }}</span>
                <span class="text-[10px] text-blue-200 font-semibold">บัญชี</span>
              </div>
              <p class="text-[10px] text-white/90 whitespace-nowrap mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">นักศึกษา</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= 2. MOST POPULAR SECTION ================= -->
    <section class="max-w-7xl mx-auto px-6 pt-14 sm:pt-20 pb-8">
      <!-- Section Header -->
      <div class="flex items-end justify-between gap-4 mb-7 sm:mb-9">
        <div>
          <h2 class="font-heading text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-900 tracking-tight leading-tight">
            Most Popular
          </h2>
          <p class="text-slate-500 text-xs sm:text-sm font-medium mt-1">
            Highly popular projects that received an excellent rating
          </p>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <!-- Mobile Slide Controls -->
          <div v-if="popularProjects.length > 1" class="flex md:hidden items-center gap-1.5">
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
            <span>See All</span>
            <ChevronRight class="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all" />
          </NuxtLink>
        </div>
      </div>

      <!-- Loading Skeleton (2-Column Horizontal Cards) -->
      <div v-if="loadingProjects" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
        v-else-if="popularProjects.length === 0"
        class="bg-white rounded-3xl border border-dashed border-slate-200 py-14 px-6 text-center"
      >
        <FolderKanban class="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p class="text-sm font-bold text-slate-700">ยังไม่มีโครงงานในระบบ</p>
        <p class="text-xs text-slate-400 mt-1">ร่วมแบ่งปันโครงงานแรกของคณะได้เลยวันนี้</p>
      </div>

      <!-- Swiper Horizontal Cards + Right Circular Arrow -->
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
              v-for="(item, idx) in popularProjects"
              :key="item.idsheet || `pop-${idx}`"
              class="!h-auto"
            >
              <article
                @click="openProject(item)"
                class="group bg-white rounded-[24px] border border-slate-200/75 shadow-[0_8px_30px_rgba(15,23,42,0.045)] hover:shadow-[0_20px_42px_rgba(15,23,42,0.095)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full cursor-pointer overflow-hidden"
              >
                <!-- Card Main Body -->
                <div class="p-5 sm:p-6 flex gap-4 sm:gap-6 items-start">
                  <!-- Left: Realistic Bound Thesis Cover -->
                  <div class="w-[100px] sm:w-[120px] shrink-0">
                    <ThesisCover :sheet="item" size="sm" />
                  </div>

                  <!-- Right: Project Details -->
                  <div class="flex-1 min-w-0 pt-1">
                    <span
                      v-if="item.Subject?.subject_name"
                      class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-[10px] font-bold mb-2 max-w-full truncate"
                    >
                      <Sparkles class="w-2.5 h-2.5 text-amber-500 shrink-0" />
                      <span class="truncate">{{ item.Subject.subject_name }}</span>
                    </span>

                    <h3 class="font-heading font-extrabold text-base sm:text-[18px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-2 mb-3">
                      {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
                    </h3>

                    <div class="space-y-1.5 text-xs sm:text-[13px] text-slate-400 font-medium">
                      <p class="truncate">
                        <span class="text-slate-400">โดย : </span>
                        <span class="text-slate-600">{{ formatAuthor(item) }}</span>
                      </p>
                      <p class="truncate">
                        <span class="text-slate-400">อ.ที่ปรึกษา : </span>
                        <span class="text-slate-600">{{ formatAdvisor(item) }}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Card Footer: Star Rating & See Original -->
                <div class="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-gradient-to-r from-slate-50/50 via-white to-amber-50/20 flex items-center justify-between">
                  <div class="flex items-center gap-1.5 text-xs sm:text-[13px]">
                    <Star class="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                    <span class="text-slate-400 font-medium">คะแนน</span>
                    <span class="font-bold text-slate-700">{{ item.ratingScore || '10/10' }}</span>
                  </div>

                  <span class="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-amber-500 group-hover:text-amber-600 transition-colors">
                    <span>See original</span>
                    <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </article>
            </SwiperSlide>
          </Swiper>
        </div>

        <!-- Desktop Circular Next Button (Matching Figma) -->
        <button
          v-if="popularProjects.length > 2"
          type="button"
          @click="popularSwiper?.slideNext()"
          class="hidden md:flex w-12 h-12 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-700 hover:text-white items-center justify-center shrink-0 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-amber-500/25 hover:scale-105 active:scale-95 cursor-pointer"
          title="ถัดไป"
          aria-label="Next popular projects"
        >
          <ArrowRight class="w-5 h-5" />
        </button>
      </div>

      <!-- Subtle Progress Dots -->
      <div v-if="popularProjects.length > 2" class="flex items-center justify-center gap-1.5 mt-5">
        <button
          v-for="(_, i) in Math.max(1, popularProjects.length - 1)"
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

    <!-- ================= 3. NEW UPDATES SECTION ================= -->
    <section class="max-w-7xl mx-auto px-6 py-10 sm:py-14">
      <!-- Section Header -->
      <div class="flex items-end justify-between gap-4 mb-7 sm:mb-9">
        <div>
          <h2 class="font-heading text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-900 tracking-tight leading-tight">
            New Updates
          </h2>
          <p class="text-slate-500 text-xs sm:text-sm font-medium mt-1">
            Projects that have been approved and most recently updated
          </p>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <!-- Mobile Slide Controls -->
          <div v-if="newUpdates.length > 1" class="flex md:hidden items-center gap-1.5">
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
            <span>See All</span>
            <ChevronRight class="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all" />
          </NuxtLink>
        </div>
      </div>

      <!-- Loading Skeleton (3-Column Portrait Cards) -->
      <div v-if="loadingProjects" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl">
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
        v-else-if="newUpdates.length === 0"
        class="bg-white rounded-3xl border border-dashed border-slate-200 py-14 px-6 text-center"
      >
        <FileText class="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p class="text-sm font-bold text-slate-700">ยังไม่มีรายการอัปเดตใหม่</p>
      </div>

      <!-- Swiper Portrait Cards + Right Circular Arrow -->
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
              v-for="(item, idx) in newUpdates"
              :key="item.idsheet || `new-${idx}`"
              class="!h-auto"
            >
              <article
                @click="openProject(item)"
                class="group bg-white rounded-[24px] border border-slate-200/85 p-4 sm:p-5 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_20px_42px_rgba(15,23,42,0.095)] hover:border-amber-300/80 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full cursor-pointer"
              >
                <!-- Top: Large Vertical Thesis Book Cover -->
                <div class="relative">
                  <ThesisCover :sheet="item" size="lg" />
                </div>

                <!-- Middle: Title & Author -->
                <div class="pt-4 pb-3.5 px-1 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 class="font-heading font-extrabold text-[15px] sm:text-[17px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-1">
                      {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
                    </h3>
                    <p class="text-xs text-slate-400 font-medium mt-1.5 truncate">
                      โดย {{ formatAuthor(item) }}
                    </p>
                  </div>
                </div>

                <!-- Bottom: Relative Update Time & Chevron -->
                <div class="pt-3 px-1 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-medium">
                  <span>{{ formatRelativeThaiDate(item.created_at) }}</span>
                  <ChevronRight class="w-4 h-4 text-slate-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </article>
            </SwiperSlide>
          </Swiper>
        </div>

        <!-- Desktop Circular Next Button (Matching Figma) -->
        <button
          v-if="newUpdates.length > 3"
          type="button"
          @click="updatesSwiper?.slideNext()"
          class="hidden md:flex w-12 h-12 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-700 hover:text-white items-center justify-center shrink-0 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-amber-500/25 hover:scale-105 active:scale-95 cursor-pointer"
          title="ถัดไป"
          aria-label="Next updated projects"
        >
          <ArrowRight class="w-5 h-5" />
        </button>
      </div>

      <!-- Subtle Progress Dots -->
      <div v-if="newUpdates.length > 3" class="flex items-center justify-center gap-1.5 mt-5">
        <button
          v-for="(_, i) in Math.max(1, newUpdates.length - 2)"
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

    <!-- ================= 4. QUICK ACCESS & DIRECTORY ================= -->
    <section class="max-w-7xl mx-auto px-6 py-8 sm:py-12">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Card 1: Browse Projects by Major/Subject -->
        <NuxtLink
          to="/project"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 text-amber-600 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500 flex items-center justify-center transition-colors duration-300 shadow-sm">
                <BookOpen class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-slate-500 bg-slate-100/80 px-3 py-1 rounded-full">
                {{ projectCount > 0 ? `${projectCount} ผลงานในระบบ` : 'คลังเอกสาร PDF' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg text-slate-900 group-hover:text-amber-600 transition-colors mb-2">
              เลือกดูโครงงานตามสาขาวิชา
            </h3>
            <p class="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
              ค้นหาเล่มโปรเจกต์จบ งานวิจัย และเอกสารสรุปวิชาเรียน แยกตามสาขาและปีการศึกษา เปิดอ่านไฟล์ต้นฉบับได้ทันที
            </p>
          </div>

          <div class="px-6 sm:px-7 py-3.5 border-t border-slate-100 bg-slate-50/50 group-hover:bg-amber-50/40 flex items-center justify-between transition-colors">
            <span class="text-xs font-bold text-slate-700 group-hover:text-amber-700 transition-colors">
              ดูโครงงานทั้งหมด
            </span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
          </div>
        </NuxtLink>

        <!-- Card 2: Faculty Advisors Directory -->
        <NuxtLink
          to="/Allearn_professor"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-purple-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200/60 text-[#582C83] group-hover:bg-[#582C83] group-hover:text-white group-hover:border-[#582C83] flex items-center justify-center transition-colors duration-300 shadow-sm">
                <GraduationCap class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-slate-500 bg-slate-100/80 px-3 py-1 rounded-full">
                {{ professorCount > 0 ? `อาจารย์ ${professorCount} ท่าน` : 'อาจารย์ที่ปรึกษา' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg text-slate-900 group-hover:text-[#582C83] transition-colors mb-2">
              ข้อมูลอาจารย์ที่ปรึกษา
            </h3>
            <p class="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
              ดูรายชื่อคณาจารย์ประจำคณะ สาขาความเชี่ยวชาญ และตัวอย่างหัวข้อโครงงานที่อาจารย์แต่ละท่านดูแล
            </p>
          </div>

          <div class="px-6 sm:px-7 py-3.5 border-t border-slate-100 bg-slate-50/50 group-hover:bg-purple-50/40 flex items-center justify-between transition-colors">
            <span class="text-xs font-bold text-slate-700 group-hover:text-[#582C83] transition-colors">
              ดูทำเนียบอาจารย์
            </span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-[#582C83] group-hover:translate-x-1 transition-all" />
          </div>
        </NuxtLink>

        <!-- Card 3: Upload Student Project -->
        <NuxtLink
          to="/Allearn_uploadui"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/80 text-slate-700 group-hover:bg-slate-900 group-hover:text-amber-400 group-hover:border-slate-900 flex items-center justify-center transition-colors duration-300 shadow-sm">
                <Upload class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/60 px-3 py-1 rounded-full">
                สำหรับนักศึกษา
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg text-slate-900 group-hover:text-amber-600 transition-colors mb-2">
              อัปโหลดเล่มโปรเจกต์ของคุณ
            </h3>
            <p class="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
              ฝากไฟล์เล่มโครงงานหรือสรุปเนื้อหาวิชาเรียนไว้ในระบบคณะ เพื่อเก็บเป็นคลังผลงานและเป็นแนวทางให้รุ่นน้อง
            </p>
          </div>

          <div class="px-6 sm:px-7 py-3.5 border-t border-slate-100 bg-slate-50/50 group-hover:bg-amber-50/40 flex items-center justify-between transition-colors">
            <span class="text-xs font-bold text-slate-700 group-hover:text-amber-700 transition-colors">
              อัปโหลดผลงาน
            </span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- ================= 5. ABOUT FACULTY BANNER ================= -->
    <section class="py-10 sm:py-12 px-6 max-w-7xl mx-auto pb-20">
      <div class="relative bg-gradient-to-br from-[#582C83] via-[#4B2373] to-[#361757] text-white rounded-3xl p-8 sm:p-12 shadow-lg flex flex-col md:flex-row gap-10 items-center overflow-hidden">
        <!-- Subtle decorative glow -->
        <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />

        <div class="md:w-1/2 space-y-4 relative z-10">
          <div class="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white/90 text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>ระบบจัดเก็บโครงงานและผลงานนักศึกษา</span>
          </div>
          <h2 class="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
            คณะวิทยาศาสตร์และเทคโนโลยี <br />
            <span class="text-amber-400">มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร</span>
          </h2>
          <p class="text-purple-100/90 text-xs sm:text-sm leading-relaxed">
            มุ่งเน้นการจัดการศึกษาเพื่อผลิตบัณฑิตนักปฏิบัติที่มีคุณธรรม เชี่ยวชาญด้านวิทยาศาสตร์ประยุกต์และเทคโนโลยี สร้างสรรค์งานวิจัยและนวัตกรรมที่ตอบสนองความต้องการของสังคมและภาคอุตสาหกรรมยุคดิจิทัล
          </p>
          <div class="pt-2 flex flex-wrap items-center gap-3">
            <NuxtLink
              to="/Allearn_uploadui"
              class="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 px-5 py-2.5 rounded-xl font-bold text-xs transition active:scale-95 shadow-sm"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>อัปโหลดผลงานของคุณ</span>
            </NuxtLink>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 rounded-xl font-bold text-xs transition active:scale-95"
            >
              <span>ติดต่อคณะ</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
            <a
              href="https://sci.rmutp.ac.th"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-xs text-purple-200 hover:text-white px-2 py-2 transition"
            >
              <span>เว็บไซต์ทางการ</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>

        <div class="md:w-1/2 w-full relative z-10">
          <img
            src="/images/B-Sci-scaled.jpg"
            alt="อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
            class="rounded-2xl w-full h-64 sm:h-72 object-cover border border-white/15 shadow-2xl"
          />
        </div>
      </div>
    </section>
  </div>
</template>
