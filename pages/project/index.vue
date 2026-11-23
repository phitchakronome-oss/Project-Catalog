<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  Search,
  X,
  BookOpen,
  GraduationCap,
  Calendar,
  FolderKanban,
  ArrowRight,
  FileText,
  Star,
  Heart,
  Sparkles,
  RotateCcw,
  LayoutGrid,
  StretchHorizontal,
  Upload,
  SlidersHorizontal,
  ChevronRight,
  ExternalLink,
  User as UserIcon,
  Image as ImageIcon
} from 'lucide-vue-next'
import { academicService, professorService, sheetService } from '~/services'
import { useLanguage } from '~/composables/useLanguage'
import {
  cleanWhitespace,
  formatProjectAuthor,
  formatProjectAdvisor,
  getBuddhistYear,
  shortMajorName,
  formatRelativeProjectDate
} from '~/utils/projectFormatters'
import type { Sheet, Major, Professor, Year } from '~/model'

const route = useRoute()
const router = useRouter()
const { t, currentLang } = useLanguage()

// ================= DATA STATE =================
const allProjects = ref<Sheet[]>([])
const majors = ref<Major[]>([])
const professors = ref<Professor[]>([])
const years = ref<Year[]>([])
const loading = ref<boolean>(true)

// ================= FILTER & VIEW STATE =================
const searchQuery = ref<string>((route.query.q as string) || '')
const selectedMajor = ref<string>((route.query.major as string) || '')
const selectedAdvisor = ref<string>((route.query.advisor as string) || '')
const selectedYear = ref<string>((route.query.year as string) || '')
const sortBy = ref<'latest' | 'popular' | 'name'>('latest')
const viewMode = ref<'detailed' | 'grid'>('detailed')

watch(
  () => route.query.q,
  (newQ) => {
    searchQuery.value = (newQ as string) || ''
  }
)

watch(
  () => route.query.major,
  (newM) => {
    selectedMajor.value = (newM as string) || ''
  }
)

// ================= HELPERS =================
const formatAuthor = (item: Sheet): string => formatProjectAuthor(item, t('home.unknownAuthor'))
const formatAdvisor = (item: Sheet): string => formatProjectAdvisor(item, currentLang.value, t('home.unknownAdvisor'))
const formatProfessorOption = (prof: Professor): string => cleanWhitespace(`${prof.name || ''} ${prof.surname || ''}`)
const formatRelativeThaiDate = (dateStr?: string): string => formatRelativeProjectDate(dateStr, currentLang.value)

// ================= FETCH CATALOG DATA =================
const fetchCatalogData = async () => {
  loading.value = true
  try {
    const [rawSheets, academicData, profList] = await Promise.all([
      sheetService.getRecommended(200),
      academicService.getAll(),
      professorService.getAllWithDetails()
    ])

    allProjects.value = (rawSheets || []).map((s) => {
      const favs = s.favCount || 0
      return {
        ...s,
        favCount: favs,
        ratingScore: '10/10',
        _popScore: favs * 10 + ((s.description?.trim().length || 0) > 10 ? 3 : 0)
      } as Sheet & { _popScore?: number }
    })

    majors.value = academicData.majors || []
    professors.value = (profList || []).filter(
      (p) => !cleanWhitespace(p.name).startsWith('อาจารย์ หมวด') && cleanWhitespace(p.surname) !== 'ที่ปรึกษา'
    )
    years.value = academicData.years || []
  } catch (err) {
    console.error('Error loading project catalog:', err)
  } finally {
    loading.value = false
  }
}

const academicBuddhistYears = computed<string[]>(() => {
  const set = new Set<string>()
  allProjects.value.forEach((p) => {
    set.add(getBuddhistYear(p.created_at))
  })
  if (set.size === 0) {
    set.add('2569')
  }
  return Array.from(set).sort((a, b) => Number(b) - Number(a))
})

// ================= FILTERED & SORTED PROJECTS =================
const filteredProjects = computed<Sheet[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const list = allProjects.value.filter((item) => {
    if (q) {
      const titleMatch = (item.sheet_name || '').toLowerCase().includes(q)
      const descMatch = (item.description || '').toLowerCase().includes(q)
      const subMatch = (item.Subject?.subject_name || '').toLowerCase().includes(q)
      const authorMatch = formatAuthor(item).toLowerCase().includes(q)
      const advisorMatch = formatAdvisor(item).toLowerCase().includes(q)
      if (!titleMatch && !descMatch && !subMatch && !authorMatch && !advisorMatch) {
        return false
      }
    }

    if (selectedMajor.value) {
      const itemMajorId = String(item.idmajor || item.Major?.idmajor || '')
      if (itemMajorId !== selectedMajor.value) {
        return false
      }
    }

    if (selectedAdvisor.value) {
      const itemProfId = String(item.idprofessor || item.Professor?.idprofessor || '')
      if (itemProfId !== selectedAdvisor.value) {
        return false
      }
    }

    if (selectedYear.value) {
      if (selectedYear.value.startsWith('be:')) {
        const targetBe = selectedYear.value.replace('be:', '')
        if (getBuddhistYear(item.created_at) !== targetBe) {
          return false
        }
      } else if (selectedYear.value.startsWith('yr:')) {
        const targetYrId = selectedYear.value.replace('yr:', '')
        const subYr = String(item.Subject?.idyear || '')
        const accYr = String(item.Account?.idyear || '')
        if (subYr !== targetYrId && accYr !== targetYrId) {
          return false
        }
      }
    }

    return true
  })

  if (sortBy.value === 'popular') {
    return [...list].sort((a: any, b: any) => (b._popScore || 0) - (a._popScore || 0))
  }
  if (sortBy.value === 'name') {
    return [...list].sort((a, b) =>
      (a.sheet_name || '').localeCompare(b.sheet_name || '', 'th')
    )
  }
  return [...list].sort((a, b) => {
    const tA = a.created_at ? new Date(a.created_at).getTime() : 0
    const tB = b.created_at ? new Date(b.created_at).getTime() : 0
    return tB - tA
  })
})

const hasActiveFilters = computed<boolean>(() => {
  return Boolean(
    searchQuery.value.trim() ||
      selectedMajor.value ||
      selectedAdvisor.value ||
      selectedYear.value
  )
})

const selectedMajorLabel = computed<string>(() => {
  const found = majors.value.find((m) => String(m.idmajor) === selectedMajor.value)
  return found ? shortMajorName(found.major_name) : ''
})

const selectedAdvisorLabel = computed<string>(() => {
  const found = professors.value.find((p) => String(p.idprofessor) === selectedAdvisor.value)
  return found ? formatProfessorOption(found) : ''
})

const selectedYearLabel = computed<string>(() => {
  if (!selectedYear.value) return ''
  if (selectedYear.value.startsWith('be:')) {
    return `ปี พ.ศ. ${selectedYear.value.replace('be:', '')}`
  }
  if (selectedYear.value.startsWith('yr:')) {
    const id = selectedYear.value.replace('yr:', '')
    const found = years.value.find((y) => String(y.idyear) === id)
    return found ? String(found.year) : id
  }
  return selectedYear.value
})

const resetAllFilters = () => {
  searchQuery.value = ''
  selectedMajor.value = ''
  selectedAdvisor.value = ''
  selectedYear.value = ''
  if (route.query.q || route.query.major) {
    router.replace({ query: {} })
  }
}

const openProject = (item: Sheet) => {
  if (item.idsheet) {
    navigateTo(`/content/${item.idsheet}`)
  } else if (item.file_url && import.meta.client) {
    window.open(item.file_url, '_blank', 'noopener,noreferrer')
  }
}

onMounted(() => {
  fetchCatalogData()
})

useHead({
  title: 'คลังโครงงานและผลงานนักศึกษา — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen text-slate-100 font-sans pb-24">
    <!-- ================= 1. FUTURISTIC PAGE HEADER BANNER ================= -->
    <section class="relative bg-gradient-to-b from-[#130926]/90 via-[#0d061a]/80 to-transparent border-b border-purple-500/25 pt-8 sm:pt-14 pb-6 sm:pb-8 px-4 sm:px-6 overflow-hidden">
      <div class="absolute -top-24 right-1/4 w-96 h-48 bg-amber-500/15 blur-[120px] rounded-full pointer-events-none" />
      <div class="max-w-7xl mx-auto relative z-10">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold mb-3 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              <BookOpen class="w-3.5 h-3.5 text-amber-400" />
              <span>QUANTUM REPOSITORY // PROJECT ARCHIVE</span>
            </div>
            <h1 class="font-heading text-2xl sm:text-4xl md:text-[40px] font-black sci-text-gradient tracking-tight leading-tight">
              {{ t('project.title') }}
            </h1>
            <p class="text-purple-200/75 text-xs sm:text-sm font-medium mt-1.5 max-w-2xl">
              {{ t('project.subtitle') }}
            </p>
          </div>
        </div>

        <!-- ================= 2. QUICK MAJOR PILLS ================= -->
        <div class="mt-7 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            @click="selectedMajor = ''"
            :class="[
              'px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border',
              selectedMajor === ''
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                : 'bg-purple-950/60 text-purple-200 border-purple-500/30 hover:border-amber-400/60 hover:text-amber-300'
            ]"
          >
            {{ t('project.filterMajor') }} ({{ allProjects.length }})
          </button>

          <button
            v-for="m in majors"
            :key="m.idmajor"
            type="button"
            @click="selectedMajor = String(m.idmajor) === selectedMajor ? '' : String(m.idmajor)"
            :class="[
              'px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border',
              selectedMajor === String(m.idmajor)
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                : 'bg-purple-950/60 text-purple-200 border-purple-500/30 hover:border-amber-400/60 hover:text-amber-300'
            ]"
          >
            {{ shortMajorName(m.major_name) }}
          </button>
        </div>
      </div>
    </section>

    <!-- ================= 3. MAIN FILTER BAR & RESULTS ================= -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6">
      <!-- Holographic Filter Control Box -->
      <div class="sci-card rounded-[26px] p-4 sm:p-5 mb-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
          <!-- 1. Search Input (4 cols) -->
          <div class="lg:col-span-4 relative">
            <Search class="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('project.searchPlaceholder')"
              class="w-full pl-10 pr-9 py-2.5 bg-[#090414]/85 focus:bg-[#090414] border border-purple-500/35 rounded-xl text-xs sm:text-sm font-medium text-white placeholder:text-purple-300/45 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-purple-300 hover:text-amber-300 rounded-full hover:bg-purple-800/40 transition cursor-pointer"
              :title="t('hero.clearSearch')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- 2. Filter by Major (3 cols) -->
          <div class="lg:col-span-3 relative">
            <div class="flex items-center gap-2 px-3.5 py-2.5 bg-[#090414]/85 border border-purple-500/35 focus-within:border-amber-400 rounded-xl transition">
              <FolderKanban class="w-4 h-4 text-amber-400 shrink-0" />
              <select
                v-model="selectedMajor"
                class="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-100 outline-none cursor-pointer truncate"
                aria-label="กรองตามสาขาวิชา"
              >
                <option value="" class="bg-[#0e071c] text-white">{{ t('project.filterMajor') }}</option>
                <option
                  v-for="m in majors"
                  :key="m.idmajor"
                  :value="String(m.idmajor)"
                  class="bg-[#0e071c] text-white"
                >
                  {{ shortMajorName(m.major_name) }}
                </option>
              </select>
            </div>
          </div>

          <!-- 3. Filter by Advisor / Professor (3 cols) -->
          <div class="lg:col-span-3 relative">
            <div class="flex items-center gap-2 px-3.5 py-2.5 bg-[#090414]/85 border border-purple-500/35 focus-within:border-amber-400 rounded-xl transition">
              <GraduationCap class="w-4 h-4 text-purple-400 shrink-0" />
              <select
                v-model="selectedAdvisor"
                class="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-100 outline-none cursor-pointer truncate"
                aria-label="กรองตามอาจารย์ที่ปรึกษา"
              >
                <option value="" class="bg-[#0e071c] text-white">{{ t('project.filterAdvisor') }}</option>
                <option
                  v-for="p in professors"
                  :key="p.idprofessor"
                  :value="String(p.idprofessor)"
                  class="bg-[#0e071c] text-white"
                >
                  {{ formatProfessorOption(p) }}
                </option>
              </select>
            </div>
          </div>

          <!-- 4. Filter by Year (2 cols) -->
          <div class="lg:col-span-2 relative">
            <div class="flex items-center gap-2 px-3.5 py-2.5 bg-[#090414]/85 border border-purple-500/35 focus-within:border-amber-400 rounded-xl transition">
              <Calendar class="w-4 h-4 text-amber-400 shrink-0" />
              <select
                v-model="selectedYear"
                class="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-100 outline-none cursor-pointer truncate"
                aria-label="กรองตามปีการศึกษาหรือชั้นปี"
              >
                <option value="" class="bg-[#0e071c] text-white">{{ t('project.filterYear') }}</option>
                <optgroup :label="currentLang === 'en' ? 'Academic Year (B.E.)' : 'ปีการศึกษา (พ.ศ.)'" class="bg-[#0e071c] text-amber-300">
                  <option
                    v-for="beYr in academicBuddhistYears"
                    :key="`be-${beYr}`"
                    :value="`be:${beYr}`"
                    class="bg-[#0e071c] text-white"
                  >
                    {{ currentLang === 'en' ? `B.E. ${beYr}` : `ปี พ.ศ. ${beYr}` }}
                  </option>
                </optgroup>
                <optgroup v-if="years.length > 0" :label="currentLang === 'en' ? 'Study Year' : 'ชั้นปีการศึกษา'" class="bg-[#0e071c] text-amber-300">
                  <option
                    v-for="y in years"
                    :key="y.idyear"
                    :value="`yr:${y.idyear}`"
                    class="bg-[#0e071c] text-white"
                  >
                    {{ y.year }}
                  </option>
                </optgroup>
              </select>
            </div>
          </div>
        </div>

        <!-- Bottom Bar of Filter Box: Active Filter Chips + Sort & View Switcher -->
        <div class="mt-4 pt-3.5 border-t border-purple-500/20 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-purple-200/75">
              <span v-if="currentLang === 'en'">Showing <strong class="text-amber-300 font-extrabold">{{ filteredProjects.length }}</strong> of {{ allProjects.length }} projects</span>
              <span v-else>แสดง <strong class="text-amber-300 font-extrabold">{{ filteredProjects.length }}</strong> จาก {{ allProjects.length }} รายการ</span>
            </span>

            <span
              v-if="searchQuery.trim()"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/40 text-[11px] font-bold"
            >
              <span>{{ currentLang === 'en' ? 'Query:' : 'คำค้น:' }} "{{ searchQuery.trim() }}"</span>
              <button type="button" @click="searchQuery = ''" class="hover:text-rose-400 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedMajorLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/40 text-[11px] font-bold"
            >
              <span>{{ currentLang === 'en' ? 'Major:' : 'สาขา:' }} {{ selectedMajorLabel }}</span>
              <button type="button" @click="selectedMajor = ''" class="hover:text-rose-400 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedAdvisorLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/40 text-[11px] font-bold"
            >
              <span>{{ currentLang === 'en' ? 'Advisor:' : 'อ.ที่ปรึกษา:' }} {{ selectedAdvisorLabel }}</span>
              <button type="button" @click="selectedAdvisor = ''" class="hover:text-rose-400 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedYearLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-950/80 text-amber-200 border border-purple-500/40 text-[11px] font-bold"
            >
              <span>{{ selectedYearLabel }}</span>
              <button type="button" @click="selectedYear = ''" class="hover:text-rose-400 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <button
              v-if="hasActiveFilters"
              type="button"
              @click="resetAllFilters"
              class="inline-flex items-center gap-1 text-xs font-bold text-rose-400 hover:text-rose-300 hover:underline ml-1 cursor-pointer"
            >
              <RotateCcw class="w-3 h-3" />
              <span>{{ t('project.resetFilters') }}</span>
            </button>
          </div>

          <div class="flex items-center gap-3 ml-auto">
            <div class="flex items-center gap-1.5 text-xs text-purple-200/75">
              <SlidersHorizontal class="w-3.5 h-3.5 text-amber-400" />
              <span class="hidden sm:inline font-medium">{{ currentLang === 'en' ? 'Sort by:' : 'เรียงตาม:' }}</span>
              <select
                v-model="sortBy"
                class="bg-[#090414] border border-purple-500/35 text-amber-300 font-bold text-xs px-2.5 py-1.5 rounded-lg outline-none cursor-pointer"
              >
                <option value="latest" class="bg-[#0e071c] text-white">{{ t('project.sortLatest') }}</option>
                <option value="popular" class="bg-[#0e071c] text-white">{{ t('project.sortPopular') }}</option>
                <option value="name" class="bg-[#0e071c] text-white">{{ t('project.sortName') }}</option>
              </select>
            </div>

            <!-- View Switcher -->
            <div class="bg-[#090414] border border-purple-500/30 p-1 rounded-xl flex items-center gap-1">
              <button
                type="button"
                @click="viewMode = 'detailed'"
                :class="[
                  'p-1.5 rounded-lg transition cursor-pointer',
                  viewMode === 'detailed'
                    ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                    : 'text-purple-300/60 hover:text-amber-300'
                ]"
                title="มุมมองแบนเนอร์เต็มใบ (Immersive Banner Card)"
              >
                <StretchHorizontal class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="viewMode = 'grid'"
                :class="[
                  'p-1.5 rounded-lg transition cursor-pointer',
                  viewMode === 'grid'
                    ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                    : 'text-purple-300/60 hover:text-amber-300'
                ]"
                title="มุมมองการ์ดแบนเนอร์ 3 คอลัมน์ (Grid View)"
              >
                <LayoutGrid class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= 4. LOADING SKELETON ================= -->
      <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          v-for="n in 4"
          :key="`proj-skel-${n}`"
          class="h-[310px] rounded-[28px] sci-card animate-pulse p-6 flex flex-col justify-between"
        >
          <div class="flex justify-between">
            <div class="h-6 w-32 bg-purple-800/40 rounded-full" />
            <div class="h-6 w-16 bg-purple-800/40 rounded-full" />
          </div>
          <div class="bg-purple-950/60 rounded-2xl p-4 space-y-3">
            <div class="h-5 bg-purple-800/40 rounded w-2/3" />
            <div class="h-3.5 bg-purple-900/40 rounded w-1/2" />
          </div>
        </div>
      </div>

      <!-- ================= 5. EMPTY STATE ================= -->
      <div
        v-else-if="filteredProjects.length === 0"
        class="sci-card rounded-[28px] border-dashed py-16 px-6 text-center"
      >
        <div class="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-400 flex items-center justify-center mx-auto mb-4">
          <FolderKanban class="w-7 h-7" />
        </div>
        <h3 class="font-heading text-lg font-extrabold text-white">
          ไม่พบโครงงานที่ตรงกับเงื่อนไขการค้นหา
        </h3>
        <p class="text-xs sm:text-sm text-purple-200/70 mt-1 max-w-md mx-auto">
          ลองปรับเปลี่ยนสาขาวิชา อาจารย์ที่ปรึกษา หรือล้างตัวกรองเพื่อดูโครงงานทั้งหมดในระบบ
        </p>
        <button
          v-if="hasActiveFilters"
          type="button"
          @click="resetAllFilters"
          class="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-extrabold transition shadow-[0_0_20px_rgba(245,158,11,0.4)] cursor-pointer"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          <span>ล้างตัวกรองทั้งหมด</span>
        </button>
      </div>

      <!-- ================= 6A. IMMERSIVE BANNER BACKGROUND CARDS (2-COL) ================= -->
      <div
        v-else-if="viewMode === 'detailed'"
        class="grid grid-cols-1 lg:grid-cols-2 gap-7"
      >
        <article
          v-for="(item, idx) in filteredProjects"
          :key="item.idsheet || `det-${idx}`"
          @click="openProject(item)"
          class="group relative rounded-[28px] overflow-hidden border border-purple-500/35 shadow-[0_14px_45px_rgba(0,0,0,0.65)] hover:shadow-[0_24px_60px_rgba(245,158,11,0.2),0_0_30px_rgba(139,92,246,0.3)] hover:border-amber-400/80 hover:-translate-y-1.5 transition-all duration-500 cursor-pointer min-h-[310px] sm:min-h-[345px] flex flex-col justify-between p-4 sm:p-6 bg-[#0e071c]"
        >
          <!-- Full-Card Project Banner Background -->
          <div class="absolute inset-0 z-0">
            <ProjectBanner :sheet="item" overlay="card" />
          </div>

          <!-- Top Floating Glass Badges over Banner Background -->
          <div class="relative z-10 flex items-start justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <span
                v-if="item.Subject?.subject_name"
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#090414]/80 backdrop-blur-xl border border-amber-400/35 text-amber-300 text-[11px] font-bold shadow-md max-w-[240px] truncate"
              >
                <Sparkles class="w-3 h-3 text-amber-400 shrink-0" />
                <span class="truncate">{{ item.Subject.subject_name }}</span>
              </span>

              <span class="inline-flex items-center px-2.5 py-1 rounded-full bg-purple-950/85 backdrop-blur-md border border-purple-400/35 text-purple-200 text-[11px] font-mono font-bold">
                พ.ศ. {{ getBuddhistYear(item.created_at) }}
              </span>
            </div>

            <!-- Right: Heart / Like Count Badge -->
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#120824]/90 text-rose-200 border border-rose-500/40 backdrop-blur-xl text-xs font-extrabold shrink-0 shadow-md">
              <Heart class="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>{{ item.favCount ?? 0 }}</span>
            </div>
          </div>

          <!-- Bottom Section over Banner: Title + Holographic Dark Glass Panel -->
          <div class="relative z-10 mt-auto pt-10">
            <div class="mb-3.5 px-1">
              <h2 class="font-heading font-extrabold text-xl sm:text-2xl text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h2>
            </div>

            <!-- Holographic Dark Glass Info Dock -->
            <div class="bg-[#0b0518]/90 backdrop-blur-2xl rounded-2xl p-4 border border-purple-500/35 group-hover:border-amber-400/45 shadow-2xl transition-colors">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
                    <UserIcon class="w-3.5 h-3.5" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold text-purple-300/70 leading-none">ผู้จัดทำ</p>
                    <p class="font-bold text-white truncate mt-0.5">{{ formatAuthor(item) }}</p>
                  </div>
                </div>

                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-400/35 text-purple-200 flex items-center justify-center shrink-0">
                    <GraduationCap class="w-3.5 h-3.5" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold text-purple-300/70 leading-none">อ.ที่ปรึกษา</p>
                    <p class="font-bold text-purple-100 truncate mt-0.5">{{ formatAdvisor(item) }}</p>
                  </div>
                </div>
              </div>

              <!-- Footer inside Dock -->
              <div class="mt-3 pt-2.5 border-t border-purple-500/20 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 text-[11px] text-purple-200/75 font-medium min-w-0">
                  <span v-if="item.Major?.major_name" class="font-bold text-amber-300/90 truncate">
                    {{ shortMajorName(item.Major.major_name) }}
                  </span>
                  <span v-if="item.Major?.major_name" class="text-purple-500">•</span>
                  <span class="text-purple-300/70 shrink-0 font-mono text-[10px]">{{ formatRelativeThaiDate(item.created_at) }}</span>
                </div>

                <div class="flex items-center gap-2.5 shrink-0">
                  <a
                    v-if="item.file_url"
                    :href="item.file_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    @click.stop
                    class="inline-flex items-center gap-1 text-xs font-bold text-purple-200 hover:text-slate-950 px-2.5 py-1 rounded-lg bg-purple-950/80 hover:bg-amber-400 border border-purple-500/35 transition"
                    title="เปิดไฟล์ PDF ต้นฉบับ"
                  >
                    <FileText class="w-3.5 h-3.5" />
                    <span>PDF</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>

                  <span class="inline-flex items-center gap-1 text-xs sm:text-[13px] font-extrabold text-amber-400 group-hover:text-amber-300 transition-colors">
                    <span>ดูโปรเจกต์</span>
                    <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- ================= 6B. 3-COLUMN BANNER SHOWCASE GRID ================= -->
      <div
        v-else
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <article
          v-for="(item, idx) in filteredProjects"
          :key="item.idsheet || `port-${idx}`"
          @click="openProject(item)"
          class="group sci-card rounded-[26px] overflow-hidden hover:-translate-y-2 flex flex-col h-full cursor-pointer"
        >
          <!-- Top: 16:9 Project Banner Stage -->
          <div class="relative aspect-[16/10] w-full overflow-hidden">
            <ProjectBanner :sheet="item" overlay="portrait" />

            <!-- Top Floating Badges -->
            <div class="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-10">
              <span
                v-if="item.Subject?.subject_name"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#090414]/80 backdrop-blur-md border border-amber-400/35 text-amber-300 text-[10px] font-bold truncate max-w-[70%]"
              >
                <Sparkles class="w-2.5 h-2.5 text-amber-400 shrink-0" />
                <span class="truncate">{{ item.Subject.subject_name }}</span>
              </span>

              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-950/85 backdrop-blur-md border border-purple-400/35 text-purple-200 text-[10px] font-mono font-bold shrink-0">
                พ.ศ. {{ getBuddhistYear(item.created_at) }}
              </span>
            </div>

            <!-- Bottom Title over Banner -->
            <div class="absolute bottom-3 inset-x-4 z-10">
              <h2 class="font-heading font-extrabold text-base sm:text-lg text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h2>
            </div>
          </div>

          <!-- Card Body -->
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div class="space-y-2 text-xs">
              <div class="flex items-center gap-2 text-purple-200/80">
                <UserIcon class="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span class="text-purple-300/60">โดย:</span>
                <span class="font-bold text-white truncate">{{ formatAuthor(item) }}</span>
              </div>
              <div class="flex items-center gap-2 text-purple-200/80">
                <GraduationCap class="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span class="text-purple-300/60">อ.ที่ปรึกษา:</span>
                <span class="font-semibold text-purple-100 truncate">{{ formatAdvisor(item) }}</span>
              </div>
            </div>

            <div class="pt-3.5 mt-4 border-t border-purple-500/20 flex items-center justify-between text-[11px] sm:text-xs text-purple-300/70 font-medium">
              <span class="font-mono">{{ formatRelativeThaiDate(item.created_at) }}</span>
              <span class="inline-flex items-center gap-1 font-extrabold text-amber-400 group-hover:text-amber-300">
                <span>ดูโปรเจกต์</span>
                <ChevronRight class="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </span>
            </div>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>
