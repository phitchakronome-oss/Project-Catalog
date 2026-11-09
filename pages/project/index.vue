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
  Sparkles,
  RotateCcw,
  LayoutGrid,
  StretchHorizontal,
  Upload,
  SlidersHorizontal,
  ChevronRight,
  ExternalLink
} from 'lucide-vue-next'
import { supabase } from '~/composables/useSupabase'
import type { Sheet, Major, Professor, Year } from '~/model'

const route = useRoute()
const router = useRouter()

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
const viewMode = ref<'detailed' | 'portrait'>('detailed')

// Sync search query from URL if user navigates with ?q=
watch(
  () => route.query.q,
  (newQ) => {
    searchQuery.value = (newQ as string) || ''
  }
)

// ================= HELPERS =================
const cleanText = (str?: string | null): string => {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

const formatAuthor = (item: Sheet): string => {
  const acc = item.Account
  if (acc?.name || acc?.surname) {
    return cleanText(`${acc.name || ''} ${acc.surname || ''}`)
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
}

const formatAdvisor = (item: Sheet): string => {
  const prof = item.Professor
  if (prof?.name || prof?.surname) {
    return cleanText(`${prof.name || ''} ${prof.surname || ''}`)
  }
  return 'คณาจารย์ประจำสาขาวิชา'
}

const formatProfessorOption = (prof: Professor): string => {
  return cleanText(`${prof.name || ''} ${prof.surname || ''}`)
}

const getBuddhistYear = (dateStr?: string): string => {
  if (!dateStr) return '2569'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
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

const shortMajorName = (name?: string): string => {
  if (!name) return 'ไม่ระบุสาขา'
  return name.replace(/^วท\.บ\.\s*(สาขาวิชา|สาขา)?/i, '').trim() || name
}

// ================= FETCH CATALOG DATA =================
const fetchCatalogData = async () => {
  loading.value = true
  try {
    const [sheetsRes, majorsRes, profsRes, yearsRes, favRes, commentRes] = await Promise.all([
      supabase
        .from('Sheet')
        .select('*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name)')
        .order('created_at', { ascending: false }),
      supabase.from('Major').select('*').order('idmajor'),
      supabase.from('Professor').select('idprofessor, name, surname').order('idprofessor'),
      supabase.from('Year').select('*').order('idyear'),
      supabase.from('favsheet').select('idsheet'),
      supabase.from('comment').select('idsheet')
    ])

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

    const rawSheets = (sheetsRes.data as unknown as Sheet[]) || []
    allProjects.value = rawSheets.map((s) => {
      const id = String(s.idsheet || '')
      const favs = favMap.get(id) || 0
      const comments = commentMap.get(id) || 0
      return {
        ...s,
        favCount: favs,
        ratingScore: '10/10',
        _popScore: favs * 10 + comments * 5 + ((s.description?.trim().length || 0) > 10 ? 3 : 0)
      } as Sheet & { _popScore?: number }
    })

    majors.value = (majorsRes.data as Major[]) || []
    professors.value = ((profsRes.data as Professor[]) || []).filter(
      (p) => !cleanText(p.name).startsWith('อาจารย์ หมวด') && cleanText(p.surname) !== 'ที่ปรึกษา'
    )
    years.value = (yearsRes.data as Year[]) || []
  } catch (err) {
    console.error('Error loading project catalog:', err)
  } finally {
    loading.value = false
  }
}

// Available Academic Buddhist Years extracted from projects + current defaults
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
    // 1. Search Query Filter (Title, Description, Subject, Author, Advisor)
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

    // 2. Major Filter
    if (selectedMajor.value) {
      const itemMajorId = String(item.idmajor || item.Major?.idmajor || '')
      if (itemMajorId !== selectedMajor.value) {
        return false
      }
    }

    // 3. Advisor (Professor) Filter
    if (selectedAdvisor.value) {
      const itemProfId = String(item.idprofessor || item.Professor?.idprofessor || '')
      if (itemProfId !== selectedAdvisor.value) {
        return false
      }
    }

    // 4. Year Filter (supports both Buddhist Year `be:2569` and Student/Subject Year `yr:Y01`)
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

  // Sort results
  if (sortBy.value === 'popular') {
    return [...list].sort((a: any, b: any) => (b._popScore || 0) - (a._popScore || 0))
  }
  if (sortBy.value === 'name') {
    return [...list].sort((a, b) =>
      (a.sheet_name || '').localeCompare(b.sheet_name || '', 'th')
    )
  }
  // Default: 'latest'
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
  if (route.query.q) {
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
    <section class="relative bg-gradient-to-b from-white via-white to-[#FAFAF9] border-b border-slate-200/70 pt-10 sm:pt-14 pb-8 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/70 text-amber-700 text-xs font-bold mb-3">
              <BookOpen class="w-3.5 h-3.5 text-amber-500" />
              <span>คลังโครงงานและเอกสารวิชาการ</span>
            </div>
            <h1 class="font-heading text-2xl sm:text-3xl md:text-[36px] font-extrabold text-slate-900 tracking-tight leading-tight">
              โครงงานและผลงานนักศึกษา
            </h1>
            <p class="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 max-w-2xl">
              ค้นหาเล่มโครงงาน วิจัย และเอกสารสรุปวิชาเรียนของคณะวิทยาศาสตร์และเทคโนโลยี สามารถกรองตามปี สาขาวิชา และอาจารย์ที่ปรึกษาได้ทันที
            </p>
          </div>

          <!-- Right Action: Upload Project Button -->
          <div class="flex items-center gap-3 shrink-0">
            <NuxtLink
              to="/Allearn_uploadui"
              class="inline-flex items-center gap-2 bg-slate-900 hover:bg-amber-500 text-white hover:text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <Upload class="w-4 h-4" />
              <span>อัปโหลดผลงาน</span>
            </NuxtLink>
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
            ทุกสาขาวิชา ({{ allProjects.length }})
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
    <main class="max-w-7xl mx-auto px-6 pt-6">
      <!-- Filter Control Box -->
      <div class="bg-white rounded-[24px] border border-slate-200/85 p-4 sm:p-5 shadow-[0_6px_24px_rgba(15,23,42,0.035)] mb-7">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
          <!-- 1. Search Input (4 cols) -->
          <div class="lg:col-span-4 relative">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="ค้นหาชื่อโปรเจกต์, ผู้จัดทำ, รายวิชา..."
              class="w-full pl-10 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200/90 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition cursor-pointer"
              title="ล้างคำค้นหา"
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
                <option value="">ทุกสาขาวิชา</option>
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
                <option value="">อาจารย์ที่ปรึกษาทั้งหมด</option>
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
                <option value="">ทุกปี / ชั้นปี</option>
                <optgroup label="ปีการศึกษา (พ.ศ.)">
                  <option
                    v-for="beYr in academicBuddhistYears"
                    :key="`be-${beYr}`"
                    :value="`be:${beYr}`"
                  >
                    ปี พ.ศ. {{ beYr }}
                  </option>
                </optgroup>
                <optgroup v-if="years.length > 0" label="ชั้นปีการศึกษา">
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
          <!-- Left: Result Count & Active Filter Tags -->
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-slate-500">
              แสดง <strong class="text-slate-900 font-extrabold">{{ filteredProjects.length }}</strong> จาก {{ allProjects.length }} รายการ
            </span>

            <!-- Active Chips -->
            <span
              v-if="searchQuery.trim()"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-bold"
            >
              <span>คำค้น: "{{ searchQuery.trim() }}"</span>
              <button type="button" @click="searchQuery = ''" class="hover:text-rose-600 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedMajorLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-bold"
            >
              <span>สาขา: {{ selectedMajorLabel }}</span>
              <button type="button" @click="selectedMajor = ''" class="hover:text-rose-600 cursor-pointer">
                <X class="w-3 h-3" />
              </button>
            </span>

            <span
              v-if="selectedAdvisorLabel"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 text-[#582C83] border border-purple-200/80 text-[11px] font-bold"
            >
              <span>อ.ที่ปรึกษา: {{ selectedAdvisorLabel }}</span>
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
              <span>ล้างตัวกรอง</span>
            </button>
          </div>

          <!-- Right: Sort Dropdown & View Mode Switcher -->
          <div class="flex items-center gap-3 ml-auto">
            <div class="flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal class="w-3.5 h-3.5 text-slate-400" />
              <span class="hidden sm:inline font-medium">เรียงตาม:</span>
              <select
                v-model="sortBy"
                class="bg-slate-100/80 hover:bg-slate-100 text-slate-800 font-bold text-xs px-2.5 py-1.5 rounded-lg outline-none cursor-pointer"
              >
                <option value="latest">อัปเดตล่าสุด</option>
                <option value="popular">ความนิยมสูงสุด</option>
                <option value="name">ชื่อโครงงาน (ก-ฮ)</option>
              </select>
            </div>

            <!-- View Switcher (Detailed Horizontal vs Portrait Book Grid) -->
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
                title="มุมมองการ์ดรายละเอียด (เหมือนหมวด Most Popular)"
              >
                <StretchHorizontal class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="viewMode = 'portrait'"
                :class="[
                  'p-1.5 rounded-lg transition cursor-pointer',
                  viewMode === 'portrait'
                    ? 'bg-white text-amber-600 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                ]"
                title="มุมมองปกเล่มโครงงาน (เหมือนหมวด New Updates)"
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
          v-for="n in 6"
          :key="`proj-skel-${n}`"
          class="bg-white rounded-[24px] border border-slate-100 p-6 shadow-sm animate-pulse"
        >
          <div class="flex gap-5 items-start">
            <div class="w-28 h-38 rounded-xl bg-slate-200/80 shrink-0" />
            <div class="flex-1 space-y-3 pt-2">
              <div class="h-4 bg-slate-200/80 rounded-full w-1/3" />
              <div class="h-5 bg-slate-200/80 rounded-lg w-4/5" />
              <div class="h-3.5 bg-slate-100 rounded-lg w-1/2 mt-3" />
              <div class="h-3.5 bg-slate-100 rounded-lg w-2/3" />
            </div>
          </div>
          <div class="mt-5 pt-3.5 border-t border-slate-100 flex justify-between">
            <div class="h-4 w-24 bg-slate-100 rounded" />
            <div class="h-4 w-28 bg-amber-100/70 rounded" />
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

      <!-- ================= 6A. DETAILED HORIZONTAL CARDS (MATCHING HOMEPAGE MOST POPULAR) ================= -->
      <div
        v-else-if="viewMode === 'detailed'"
        class="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <article
          v-for="(item, idx) in filteredProjects"
          :key="item.idsheet || `det-${idx}`"
          @click="openProject(item)"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_42px_rgba(15,23,42,0.095)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
        >
          <!-- Card Main Body -->
          <div class="p-5 sm:p-6 flex gap-4 sm:gap-6 items-start">
            <!-- Left: Realistic Bound Thesis Cover -->
            <div class="w-[105px] sm:w-[125px] shrink-0">
              <ThesisCover :sheet="item" size="sm" />
            </div>

            <!-- Right: Project Metadata -->
            <div class="flex-1 min-w-0 pt-0.5">
              <!-- Badges Row: Subject & Buddhist Year -->
              <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
                <span
                  v-if="item.Subject?.subject_name"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-[10px] font-bold max-w-full truncate"
                >
                  <Sparkles class="w-2.5 h-2.5 text-amber-500 shrink-0" />
                  <span class="truncate">{{ item.Subject.subject_name }}</span>
                </span>

                <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-mono font-bold">
                  พ.ศ. {{ getBuddhistYear(item.created_at) }}
                </span>
              </div>

              <!-- Project Title -->
              <h2 class="font-heading font-extrabold text-base sm:text-[18px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-2 mb-2.5">
                {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h2>

              <!-- Author, Advisor & Major -->
              <div class="space-y-1 text-xs sm:text-[13px] text-slate-400 font-medium">
                <p class="truncate">
                  <span class="text-slate-400">โดย : </span>
                  <span class="text-slate-700 font-semibold">{{ formatAuthor(item) }}</span>
                </p>
                <p class="truncate">
                  <span class="text-slate-400">อ.ที่ปรึกษา : </span>
                  <span class="text-slate-700">{{ formatAdvisor(item) }}</span>
                </p>
                <p v-if="item.Major?.major_name" class="truncate">
                  <span class="text-slate-400">สาขา : </span>
                  <span class="text-slate-600">{{ shortMajorName(item.Major.major_name) }}</span>
                </p>
              </div>
            </div>
          </div>

          <!-- Card Footer: Rating/Date + Actions -->
          <div class="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-gradient-to-r from-slate-50/50 via-white to-amber-50/20 flex items-center justify-between gap-2">
            <div class="flex items-center gap-3 text-xs">
              <div class="flex items-center gap-1">
                <Star class="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                <span class="font-bold text-slate-700">{{ item.ratingScore || '10/10' }}</span>
              </div>
              <span class="text-slate-300">•</span>
              <span class="text-[11px] text-slate-400 font-medium truncate">
                {{ formatRelativeThaiDate(item.created_at) }}
              </span>
            </div>

            <div class="flex items-center gap-3 shrink-0">
              <a
                v-if="item.file_url"
                :href="item.file_url"
                target="_blank"
                rel="noopener noreferrer"
                @click.stop
                class="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition"
                title="เปิดไฟล์ PDF ต้นฉบับ"
              >
                <FileText class="w-3.5 h-3.5" />
                <span class="hidden sm:inline">PDF</span>
                <ExternalLink class="w-3 h-3" />
              </a>

              <span class="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-amber-500 group-hover:text-amber-600 transition-colors">
                <span>See original</span>
                <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </div>
        </article>
      </div>

      <!-- ================= 6B. PORTRAIT BOOK GRID (MATCHING HOMEPAGE NEW UPDATES) ================= -->
      <div
        v-else
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <article
          v-for="(item, idx) in filteredProjects"
          :key="item.idsheet || `port-${idx}`"
          @click="openProject(item)"
          class="group bg-white rounded-[24px] border border-slate-200/85 p-4 sm:p-5 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_20px_42px_rgba(15,23,42,0.095)] hover:border-amber-300/80 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full cursor-pointer"
        >
          <!-- Top: Large Vertical Thesis Book Cover -->
          <div class="relative">
            <ThesisCover :sheet="item" size="lg" />
          </div>

          <!-- Middle: Metadata -->
          <div class="pt-4 pb-3.5 px-1 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <span
                  v-if="item.Subject?.subject_name"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-[10px] font-bold truncate"
                >
                  {{ item.Subject.subject_name }}
                </span>
                <span class="text-[10px] font-mono font-bold text-slate-400 shrink-0">
                  พ.ศ. {{ getBuddhistYear(item.created_at) }}
                </span>
              </div>

              <h2 class="font-heading font-extrabold text-[15px] sm:text-[17px] text-slate-900 group-hover:text-amber-600 transition-colors leading-snug line-clamp-1">
                {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h2>

              <p class="text-xs text-slate-500 font-medium mt-1.5 truncate">
                โดย {{ formatAuthor(item) }}
              </p>
              <p class="text-xs text-slate-400 font-normal mt-0.5 truncate">
                อ.ที่ปรึกษา: {{ formatAdvisor(item) }}
              </p>
            </div>
          </div>

          <!-- Bottom: Relative Update Time & Chevron -->
          <div class="pt-3 px-1 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-medium">
            <span>{{ formatRelativeThaiDate(item.created_at) }}</span>
            <span class="inline-flex items-center gap-1 font-bold text-amber-500 group-hover:text-amber-600">
              <span>ดูรายละเอียด</span>
              <ChevronRight class="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </span>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>
