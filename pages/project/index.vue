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
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  User as UserIcon,
  Image as ImageIcon
} from 'lucide-vue-next'
import { academicService, professorService, sheetService } from '~/services'
import { useLanguage } from '~/composables/useLanguage'
import { getLocalizedProfessorName } from '~/utils/academicConstants'
import {
  cleanWhitespace,
  formatProjectAuthor,
  formatProjectAdvisor,
  getBuddhistYear,
  shortMajorName as formatShortMajorName,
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
const PAGE_SIZE = 12
const currentPage = ref<number>(1)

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
const formatProfessorOption = (prof: Professor): string => getLocalizedProfessorName(prof, currentLang.value)
const shortMajorName = (name?: string): string => formatShortMajorName(name, currentLang.value)
const formatRelativeThaiDate = (dateStr?: string): string => formatRelativeProjectDate(dateStr, currentLang.value)

// ================= FETCH CATALOG DATA =================
const fetchCatalogData = async () => {
  loading.value = true
  try {
    const [rawSheets, academicData, profList] = await Promise.all([
      sheetService.getRecommended(1000),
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

const totalPages = computed<number>(() => {
  return Math.max(1, Math.ceil(filteredProjects.value.length / PAGE_SIZE))
})

const paginatedProjects = computed<Sheet[]>(() => {
  const safePage = Math.min(Math.max(1, currentPage.value), totalPages.value)
  const start = (safePage - 1) * PAGE_SIZE
  return filteredProjects.value.slice(start, start + PAGE_SIZE)
})

const pageRangeText = computed<{ start: number; end: number }>(() => {
  const total = filteredProjects.value.length
  if (total === 0) return { start: 0, end: 0 }
  const safePage = Math.min(Math.max(1, currentPage.value), totalPages.value)
  const start = (safePage - 1) * PAGE_SIZE + 1
  const end = Math.min(safePage * PAGE_SIZE, total)
  return { start, end }
})

const visiblePages = computed<(number | 'ellipsis')[]>(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const pages: (number | 'ellipsis')[] = [1]
  if (current > 3) pages.push('ellipsis')
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  if (current < total - 2) pages.push('ellipsis')
  pages.push(total)
  return pages
})

const goToPage = (page: number) => {
  const next = Math.min(Math.max(1, page), totalPages.value)
  if (next === currentPage.value) return
  currentPage.value = next
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

watch([searchQuery, selectedMajor, selectedAdvisor, selectedYear, sortBy], () => {
  currentPage.value = 1
})

watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) {
    currentPage.value = newTotal
  }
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
  <div class="bg-[#FAFAF9] min-h-screen text-slate-900 font-sans pb-24">
    <!-- ================= 1. PAGE HEADER BANNER ================= -->
    <section class="relative bg-gradient-to-b from-white via-white to-[#FAFAF9] border-b border-slate-200/70 pt-8 sm:pt-14 pb-6 sm:pb-8 px-4 sm:px-6">
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/70 text-amber-700 text-xs font-bold mb-3">
              <BookOpen class="w-3.5 h-3.5 text-amber-500" />
              <span>Project Showcase & Digital Repository</span>
            </div>
            <h1 class="font-heading text-2xl sm:text-3xl md:text-[36px] font-extrabold text-slate-900 tracking-tight leading-tight">
              {{ t('project.title') }}
            </h1>
            <p class="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 max-w-2xl">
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
              'px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border',
              selectedMajor === ''
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200/90 hover:border-amber-400 hover:text-amber-600'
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
              'px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border',
              selectedMajor === String(m.idmajor)
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200/90 hover:border-amber-400 hover:text-amber-600'
            ]"
          >
            {{ shortMajorName(m.major_name) }}
          </button>
        </div>
      </div>
    </section>

    <!-- ================= 3. MAIN FILTER BAR & RESULTS ================= -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6">
      <!-- Filter Control Box -->
      <div class="bg-white rounded-[24px] border border-slate-200/85 p-4 sm:p-5 shadow-[0_6px_24px_rgba(15,23,42,0.035)] mb-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
          <!-- 1. Search Input (4 cols) -->
          <div class="lg:col-span-4 relative">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('project.searchPlaceholder')"
              class="w-full pl-10 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200/90 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition cursor-pointer"
              :title="t('hero.clearSearch')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- 2. Filter by Major (3 cols) -->
          <div class="lg:col-span-3 relative">
            <div class="flex items-center gap-2 px-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 focus-within:bg-white border border-slate-200/90 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/15 rounded-xl transition">
              <FolderKanban class="w-4 h-4 text-amber-500 shrink-0" />
              <select
                v-model="selectedMajor"
                class="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-700 outline-none cursor-pointer truncate"
                aria-label="กรองตามสาขาวิชา"
              >
                <option value="">{{ t('project.filterMajor') }}</option>
                <option
                  v-for="m in majors"
                  :key="m.idmajor"
                  :value="String(m.idmajor)"
                >
                  {{ shortMajorName(m.major_name) }}
                </option>
              </select>
            </div>
          </div>

          <!-- 3. Filter by Advisor / Professor (3 cols) -->
          <div class="lg:col-span-3 relative">
            <div class="flex items-center gap-2 px-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 focus-within:bg-white border border-slate-200/90 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/15 rounded-xl transition">
              <GraduationCap class="w-4 h-4 text-[#582C83] shrink-0" />
              <select
                v-model="selectedAdvisor"
                class="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-700 outline-none cursor-pointer truncate"
                aria-label="กรองตามอาจารย์ที่ปรึกษา"
              >
                <option value="">{{ t('project.filterAdvisor') }}</option>
                <option
                  v-for="p in professors"
                  :key="p.idprofessor"
                  :value="String(p.idprofessor)"
                >
                  {{ formatProfessorOption(p) }}
                </option>
              </select>
            </div>
          </div>

          <!-- 4. Filter by Year (2 cols) -->
          <div class="lg:col-span-2 relative">
            <div class="flex items-center gap-2 px-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 focus-within:bg-white border border-slate-200/90 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/15 rounded-xl transition">
              <Calendar class="w-4 h-4 text-amber-600 shrink-0" />
              <select
                v-model="selectedYear"
                class="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-700 outline-none cursor-pointer truncate"
                aria-label="กรองตามปีการศึกษาหรือชั้นปี"
              >
                <option value="">{{ t('project.filterYear') }}</option>
                <optgroup :label="currentLang === 'en' ? 'Academic Year (B.E.)' : 'ปีการศึกษา (พ.ศ.)'">
                  <option
                    v-for="beYr in academicBuddhistYears"
                    :key="`be-${beYr}`"
                    :value="`be:${beYr}`"
                  >
                    {{ currentLang === 'en' ? `B.E. ${beYr}` : `ปี พ.ศ. ${beYr}` }}
                  </option>
                </optgroup>
                <optgroup v-if="years.length > 0" :label="currentLang === 'en' ? 'Study Year' : 'ชั้นปีการศึกษา'">
                  <option
                    v-for="y in years"
                    :key="y.idyear"
                    :value="`yr:${y.idyear}`"
                  >
                    {{ y.year }}
                  </option>
                </optgroup>
              </select>
            </div>
          </div>
        </div>

        <!-- Bottom Bar of Filter Box: Active Filter Chips + Sort & View Switcher -->
        <div class="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-slate-500">
              <template v-if="totalPages > 1 && filteredProjects.length > 0">
                <span v-if="currentLang === 'en'">
                  Showing <strong class="text-slate-900 font-extrabold">{{ pageRangeText.start }}–{{ pageRangeText.end }}</strong> of {{ filteredProjects.length }} projects
                </span>
                <span v-else>
                  แสดง <strong class="text-slate-900 font-extrabold">{{ pageRangeText.start }}–{{ pageRangeText.end }}</strong> จาก {{ filteredProjects.length }} รายการ
                </span>
              </template>
              <template v-else>
                <span v-if="currentLang === 'en'">Showing <strong class="text-slate-900 font-extrabold">{{ filteredProjects.length }}</strong> of {{ allProjects.length }} projects</span>
                <span v-else>แสดง <strong class="text-slate-900 font-extrabold">{{ filteredProjects.length }}</strong> จาก {{ allProjects.length }} รายการ</span>
              </template>
            </span>

            <span
              v-if="searchQuery.trim()"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-bold"
            >
              <span>{{ currentLang === 'en' ? 'Query:' : 'คำค้น:' }} "{{ searchQuery.trim() }}"</span>
              <button type="button" @click="searchQuery = ''" class="hover:text-rose-600 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedMajorLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-bold"
            >
              <span>{{ currentLang === 'en' ? 'Major:' : 'สาขา:' }} {{ selectedMajorLabel }}</span>
              <button type="button" @click="selectedMajor = ''" class="hover:text-rose-600 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedAdvisorLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 text-[#582C83] border border-purple-200/80 text-[11px] font-bold"
            >
              <span>{{ currentLang === 'en' ? 'Advisor:' : 'อ.ที่ปรึกษา:' }} {{ selectedAdvisorLabel }}</span>
              <button type="button" @click="selectedAdvisor = ''" class="hover:text-rose-600 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedYearLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold"
            >
              <span>{{ selectedYearLabel }}</span>
              <button type="button" @click="selectedYear = ''" class="hover:text-rose-600 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <button
              v-if="hasActiveFilters"
              type="button"
              @click="resetAllFilters"
              class="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline ml-1 cursor-pointer"
            >
              <RotateCcw class="w-3 h-3" />
              <span>{{ t('project.resetFilters') }}</span>
            </button>
          </div>

          <div class="flex items-center gap-3 ml-auto">
            <div class="flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal class="w-3.5 h-3.5 text-slate-400" />
              <span class="hidden sm:inline font-medium">{{ currentLang === 'en' ? 'Sort by:' : 'เรียงตาม:' }}</span>
              <select
                v-model="sortBy"
                class="bg-slate-100/80 hover:bg-slate-100 text-slate-800 font-bold text-xs px-2.5 py-1.5 rounded-lg outline-none cursor-pointer"
              >
                <option value="latest">{{ t('project.sortLatest') }}</option>
                <option value="popular">{{ t('project.sortPopular') }}</option>
                <option value="name">{{ t('project.sortName') }}</option>
              </select>
            </div>

            <!-- View Switcher -->
            <div class="bg-slate-100 p-1 rounded-xl flex items-center gap-1">
              <button
                type="button"
                @click="viewMode = 'detailed'"
                :class="[
                  'p-1.5 rounded-lg transition cursor-pointer',
                  viewMode === 'detailed'
                    ? 'bg-white text-amber-600 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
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
                    ? 'bg-white text-amber-600 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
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
          class="h-[310px] rounded-[28px] bg-slate-200/80 animate-pulse p-6 flex flex-col justify-between"
        >
          <div class="flex justify-between">
            <div class="h-6 w-32 bg-white/60 rounded-full" />
            <div class="h-6 w-16 bg-white/60 rounded-full" />
          </div>
          <div class="bg-white/90 rounded-2xl p-4 space-y-3">
            <div class="h-5 bg-slate-200 rounded w-2/3" />
            <div class="h-3.5 bg-slate-100 rounded w-1/2" />
            <div class="h-3.5 bg-slate-100 rounded w-3/5" />
          </div>
        </div>
      </div>

      <!-- ================= 5. EMPTY STATE ================= -->
      <div
        v-else-if="filteredProjects.length === 0"
        class="bg-white rounded-[28px] border border-dashed border-slate-200 py-16 px-6 text-center shadow-sm"
      >
        <div class="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-4">
          <FolderKanban class="w-7 h-7" />
        </div>
        <h3 class="font-heading text-lg font-extrabold text-slate-800">
          ไม่พบโครงงานที่ตรงกับเงื่อนไขการค้นหา
        </h3>
        <p class="text-xs sm:text-sm text-slate-400 mt-1 max-w-md mx-auto">
          ลองปรับเปลี่ยนสาขาวิชา อาจารย์ที่ปรึกษา หรือล้างตัวกรองเพื่อดูโครงงานทั้งหมดในระบบ
        </p>
        <button
          v-if="hasActiveFilters"
          type="button"
          @click="resetAllFilters"
          class="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-sm cursor-pointer"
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
          v-for="(item, idx) in paginatedProjects"
          :key="item.idsheet || `det-${idx}`"
          @click="openProject(item)"
          class="group relative rounded-[28px] overflow-hidden shadow-[0_12px_36px_rgba(15,23,42,0.08)] hover:shadow-[0_24px_52px_rgba(15,23,42,0.16)] hover:-translate-y-1.5 transition-all duration-500 cursor-pointer min-h-[300px] sm:min-h-[340px] flex flex-col justify-between p-4 sm:p-6 border border-slate-200/60"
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
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] font-bold shadow-sm max-w-[240px] truncate"
              >
                <Sparkles class="w-3 h-3 text-amber-300 shrink-0" />
                <span class="truncate">{{ item.Subject.subject_name }}</span>
              </span>

              <span class="inline-flex items-center px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-amber-300 text-[11px] font-mono font-bold">
                พ.ศ. {{ getBuddhistYear(item.created_at) }}
              </span>
            </div>

            <!-- Right: Heart / Like Count Badge -->
            <div class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 text-slate-900 border border-rose-200/80 text-xs font-extrabold shrink-0 shadow-sm">
              <Heart class="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>{{ item.favCount ?? 0 }}</span>
            </div>
          </div>

          <!-- Bottom Section over Banner: Title + Frosted Info Panel -->
          <div class="relative z-10 mt-auto pt-10">
            <!-- Project Title on Banner -->
            <div class="mb-3.5 px-1">
              <h2 class="font-heading font-extrabold text-xl sm:text-2xl text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h2>
            </div>

            <!-- Frosted Glass Info Dock -->
            <div class="bg-white/95 backdrop-blur-xl rounded-2xl p-4 border border-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.18)]">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <UserIcon class="w-3.5 h-3.5" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold text-slate-400 leading-none">ผู้จัดทำ</p>
                    <p class="font-bold text-slate-800 truncate mt-0.5">{{ formatAuthor(item) }}</p>
                  </div>
                </div>

                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-7 h-7 rounded-lg bg-purple-100 text-[#582C83] flex items-center justify-center shrink-0">
                    <GraduationCap class="w-3.5 h-3.5" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold text-slate-400 leading-none">อ.ที่ปรึกษา</p>
                    <p class="font-bold text-slate-700 truncate mt-0.5">{{ formatAdvisor(item) }}</p>
                  </div>
                </div>
              </div>

              <!-- Footer inside Frosted Dock -->
              <div class="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 text-[11px] text-slate-500 font-medium min-w-0">
                  <span v-if="item.Major?.major_name" class="font-bold text-slate-600 truncate">
                    {{ shortMajorName(item.Major.major_name) }}
                  </span>
                  <span v-if="item.Major?.major_name" class="text-slate-300">•</span>
                  <span class="text-slate-400 shrink-0">{{ formatRelativeThaiDate(item.created_at) }}</span>
                </div>

                <div class="flex items-center gap-2.5 shrink-0">
                  <a
                    v-if="item.file_url"
                    :href="item.file_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    @click.stop
                    class="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-950 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 transition"
                    title="เปิดไฟล์ PDF ต้นฉบับ"
                  >
                    <FileText class="w-3.5 h-3.5" />
                    <span>PDF</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>

                  <span class="inline-flex items-center gap-1 text-xs sm:text-[13px] font-extrabold text-amber-600 group-hover:text-amber-500 transition-colors">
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
          v-for="(item, idx) in paginatedProjects"
          :key="item.idsheet || `port-${idx}`"
          @click="openProject(item)"
          class="group bg-white rounded-[26px] border border-slate-200/85 overflow-hidden shadow-[0_8px_28px_rgba(15,23,42,0.045)] hover:shadow-[0_22px_44px_rgba(15,23,42,0.11)] hover:border-amber-300/80 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full cursor-pointer"
        >
          <!-- Top: 16:9 Project Banner Stage -->
          <div class="relative aspect-[16/10] w-full overflow-hidden">
            <ProjectBanner :sheet="item" overlay="portrait" />

            <!-- Top Floating Badges -->
            <div class="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-10">
              <span
                v-if="item.Subject?.subject_name"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold truncate max-w-[70%]"
              >
                <Sparkles class="w-2.5 h-2.5 text-amber-300 shrink-0" />
                <span class="truncate">{{ item.Subject.subject_name }}</span>
              </span>

              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-amber-300 text-[10px] font-mono font-bold shrink-0">
                พ.ศ. {{ getBuddhistYear(item.created_at) }}
              </span>
            </div>

            <!-- Bottom Title over Banner -->
            <div class="absolute bottom-3 inset-x-4 z-10">
              <h2 class="font-heading font-extrabold text-base sm:text-lg text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h2>
            </div>
          </div>

          <!-- Card Body -->
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div class="space-y-2 text-xs">
              <div class="flex items-center gap-2 text-slate-600">
                <UserIcon class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span class="text-slate-400">โดย:</span>
                <span class="font-bold text-slate-800 truncate">{{ formatAuthor(item) }}</span>
              </div>
              <div class="flex items-center gap-2 text-slate-600">
                <GraduationCap class="w-3.5 h-3.5 text-[#582C83] shrink-0" />
                <span class="text-slate-400">อ.ที่ปรึกษา:</span>
                <span class="font-semibold text-slate-700 truncate">{{ formatAdvisor(item) }}</span>
              </div>
            </div>

            <div class="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-medium">
              <span>{{ formatRelativeThaiDate(item.created_at) }}</span>
              <span class="inline-flex items-center gap-1 font-extrabold text-amber-600 group-hover:text-amber-500">
                <span>ดูโปรเจกต์</span>
                <ChevronRight class="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </span>
            </div>
          </div>
        </article>
      </div>

      <!-- ================= 7. PAGINATION ================= -->
      <nav
        v-if="!loading && totalPages > 1"
        aria-label="Pagination"
        class="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 px-4 sm:px-6 py-3.5 shadow-sm"
      >
        <p class="text-xs font-semibold text-slate-500">
          <span v-if="currentLang === 'en'">
            Page <strong class="text-slate-900 font-extrabold">{{ currentPage }}</strong> of {{ totalPages }}
            ({{ filteredProjects.length }} projects)
          </span>
          <span v-else>
            หน้า <strong class="text-slate-900 font-extrabold">{{ currentPage }}</strong> จาก {{ totalPages }}
            (ทั้งหมด {{ filteredProjects.length }} รายการ)
          </span>
        </p>

        <div class="flex items-center gap-1.5 flex-wrap justify-center">
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ChevronLeft class="w-4 h-4" />
            <span class="hidden sm:inline">{{ currentLang === 'en' ? 'Prev' : 'ก่อนหน้า' }}</span>
          </button>

          <template v-for="(p, idx) in visiblePages" :key="`pg-${idx}-${p}`">
            <span
              v-if="p === 'ellipsis'"
              class="px-2 py-1 text-xs font-bold text-slate-400 select-none"
            >
              ...
            </span>
            <button
              v-else
              type="button"
              @click="goToPage(p)"
              :class="[
                'min-w-[34px] h-[34px] px-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer',
                p === currentPage
                  ? 'bg-amber-500 text-white shadow-sm shadow-amber-500/25'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              ]"
            >
              {{ p }}
            </button>
          </template>

          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <span class="hidden sm:inline">{{ currentLang === 'en' ? 'Next' : 'ถัดไป' }}</span>
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </nav>
    </main>
  </div>
</template>
