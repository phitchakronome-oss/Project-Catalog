<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  Search,
  X,
  GraduationCap,
  Mail,
  BookOpen,
  FolderKanban,
  ArrowLeft,
  ArrowRight,
  Star,
  Sparkles,
  FileText,
  ExternalLink,
  Users,
  ChevronRight
} from 'lucide-vue-next'
import { academicService, professorService, sheetService } from '~/services'
import type { Professor, Major, Sheet, Subject } from '~/model'

interface EnrichedProfessor extends Professor {
  idmajor?: string | number
  subjectsList: Subject[]
  projectCount: number
  isGeneralGroup: boolean
}

const route = useRoute()
const router = useRouter()

const currentId = computed(() => (route.query.id as string) || '')

// ================= DATA STATE =================
const allProfessors = ref<EnrichedProfessor[]>([])
const allSheets = ref<Sheet[]>([])
const majors = ref<Major[]>([])
const loading = ref<boolean>(true)

// ================= DIRECTORY FILTER STATE =================
const searchQuery = ref<string>('')
const selectedMajor = ref<string>('')
const categoryTab = ref<'faculty' | 'all' | 'general'>('faculty')

// ================= HELPERS =================
const cleanText = (str?: string | null): string => {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

const fullProfName = (p?: Professor | null): string => {
  if (!p) return 'ไม่ระบุชื่ออาจารย์'
  return cleanText(`${p.name || ''} ${p.surname || ''}`)
}

const cleanEmail = (email?: string | null): string => {
  if (!email) return ''
  // Fix known typo in DB `.ac.thh` -> `.ac.th`
  return email.trim().replace(/\.ac\.thh$/i, '.ac.th')
}

const shortMajorName = (name?: string): string => {
  if (!name) return 'คณะวิทยาศาสตร์และเทคโนโลยี'
  return name.replace(/^วท\.บ\.\s*(สาขาวิชา|สาขา)?/i, '').trim() || name
}

const formatAuthor = (item: Sheet): string => {
  const acc = item.Account
  if (acc?.name || acc?.surname) {
    return cleanText(`${acc.name || ''} ${acc.surname || ''}`)
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
}

const getBuddhistYear = (dateStr?: string): string => {
  if (!dateStr) return '2569'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
}

const handleImgError = (e: Event, profId?: string | number) => {
  const target = e.target as HTMLImageElement
  if (!target) return
  const localFallback = profId ? `/images/${profId}.jpg` : '/images/Exprofile.png'
  if (!target.src.endsWith(localFallback) && !target.src.endsWith('/images/Exprofile.png')) {
    target.src = localFallback
  } else if (!target.src.endsWith('/images/Exprofile.png')) {
    target.src = '/images/Exprofile.png'
  }
}

// ================= FETCH ALL ADVISOR DATA =================
const fetchAdvisorDirectory = async () => {
  loading.value = true
  try {
    const [detailedProfs, rawSheets, majorList] = await Promise.all([
      professorService.getAllWithDetails(),
      sheetService.getRecommended(200),
      academicService.getMajors()
    ])

    allSheets.value = rawSheets || []
    majors.value = majorList || []

    // Count projects supervised by each professor
    const projCountMap = new Map<string, number>()
    rawSheets.forEach((s) => {
      const pid = String(s.idprofessor || s.Professor?.idprofessor || '')
      if (pid) {
        projCountMap.set(pid, (projCountMap.get(pid) || 0) + 1)
      }
    })

    allProfessors.value = detailedProfs.map((p) => {
      const pid = String(p.idprofessor || '')
      const cName = cleanText(p.name)
      const cSurname = cleanText(p.surname)
      const isGeneralGroup =
        cName === 'อาจารย์' &&
        (cSurname.startsWith('หมวด') || cSurname === 'ที่ปรึกษา')

      return {
        ...p,
        name: cName,
        surname: cSurname,
        professor_email: cleanEmail(p.professor_email),
        subjectsList: p.subjectsList || [],
        projectCount: projCountMap.get(pid) || 0,
        isGeneralGroup
      }
    })
  } catch (err) {
    console.error('Error fetching advisor directory:', err)
  } finally {
    loading.value = false
  }
}

// ================= COMPUTED DIRECTORY LIST =================
const facultyCount = computed(() => allProfessors.value.filter((p) => !p.isGeneralGroup).length)
const generalGroupCount = computed(() => allProfessors.value.filter((p) => p.isGeneralGroup).length)

const filteredProfessors = computed<EnrichedProfessor[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()

  return allProfessors.value.filter((p) => {
    // 1. Category Tab Filter
    if (categoryTab.value === 'faculty' && p.isGeneralGroup) return false
    if (categoryTab.value === 'general' && !p.isGeneralGroup) return false

    // 2. Major Filter
    if (selectedMajor.value) {
      const mId = String(p.idmajor || p.Major?.idmajor || '')
      if (mId !== selectedMajor.value) return false
    }

    // 3. Search Query (Thai name, English name, Email, or Subject name)
    if (q) {
      const nameMatch = fullProfName(p).toLowerCase().includes(q)
      const engMatch = (p.Eng_name || '').toLowerCase().includes(q)
      const emailMatch = (p.professor_email || '').toLowerCase().includes(q)
      const subMatch = p.subjectsList.some((s) =>
        (s.subject_name || '').toLowerCase().includes(q)
      )
      if (!nameMatch && !engMatch && !emailMatch && !subMatch) {
        return false
      }
    }

    return true
  })
})

// ================= COMPUTED DETAIL VIEW DATA =================
const selectedProfessor = computed<EnrichedProfessor | null>(() => {
  if (!currentId.value) return null
  return (
    allProfessors.value.find(
      (p) => String(p.idprofessor) === String(currentId.value)
    ) || null
  )
})

const advisorProjects = computed<Sheet[]>(() => {
  if (!currentId.value) return []
  return allSheets.value.filter(
    (s) =>
      String(s.idprofessor || s.Professor?.idprofessor || '') ===
      String(currentId.value)
  )
})

const otherProfessors = computed<EnrichedProfessor[]>(() => {
  return allProfessors.value
    .filter(
      (p) =>
        !p.isGeneralGroup &&
        String(p.idprofessor) !== String(currentId.value)
    )
    .slice(0, 5)
})

const openProject = (item: Sheet) => {
  if (item.idsheet) {
    navigateTo(`/content/${item.idsheet}`)
  } else if (item.file_url && import.meta.client) {
    window.open(item.file_url, '_blank', 'noopener,noreferrer')
  }
}

watch(
  () => route.query.id,
  () => {
    if (import.meta.client) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)

onMounted(() => {
  fetchAdvisorDirectory()
})

useHead({
  title: computed(() =>
    selectedProfessor.value
      ? `${fullProfName(selectedProfessor.value)} — อาจารย์ที่ปรึกษา RMUTP.SCI`
      : 'อาจารย์ที่ปรึกษาและคณาจารย์ — RMUTP.SCI'
  )
})
</script>

<template>
  <div class="min-h-screen text-slate-100 font-sans pb-24">
    <!-- ============================================================================
         CASE 1: ADVISOR PROFILE DETAIL VIEW (When ?id=P01 is selected)
         ============================================================================ -->
    <div v-if="currentId" class="max-w-6xl mx-auto px-6 pt-10 sm:pt-14">
      <!-- Back Link -->
      <div class="mb-6">
        <NuxtLink
          to="/Allearn_professor"
          class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-950/60 border border-purple-500/30 text-xs sm:text-sm font-bold text-purple-200 hover:text-amber-300 hover:border-amber-400/50 transition-all"
        >
          <ArrowLeft class="w-4 h-4 text-amber-400" />
          <span>กลับไปหน้าทำเนียบอาจารย์ทั้งหมด</span>
        </NuxtLink>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="sci-card rounded-[28px] p-8 sm:p-10 animate-pulse">
        <div class="flex flex-col md:flex-row gap-8">
          <div class="w-48 h-60 rounded-2xl bg-purple-900/40 shrink-0 mx-auto md:mx-0" />
          <div class="flex-1 space-y-4">
            <div class="h-5 bg-purple-800/40 rounded-full w-40" />
            <div class="h-8 bg-purple-800/40 rounded-xl w-2/3" />
            <div class="h-4 bg-purple-900/40 rounded w-1/3" />
            <div class="h-24 bg-purple-900/30 rounded-2xl w-full mt-4" />
          </div>
        </div>
      </div>

      <!-- Not Found -->
      <div
        v-else-if="!selectedProfessor"
        class="sci-card rounded-[28px] border-dashed py-20 px-6 text-center"
      >
        <GraduationCap class="w-12 h-12 text-amber-400/70 mx-auto mb-3" />
        <p class="text-base font-bold text-white">ไม่พบข้อมูลอาจารย์ที่ระบุ</p>
        <NuxtLink
          to="/Allearn_professor"
          class="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-extrabold"
        >
          ดูรายชื่ออาจารย์ทั้งหมด
        </NuxtLink>
      </div>

      <!-- Advisor Detail Content -->
      <div v-else class="space-y-12">
        <!-- 1. Main Profile Card -->
        <section class="relative sci-card rounded-[28px] p-6 sm:p-10 overflow-hidden">
          <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500" />

          <div class="flex flex-col md:flex-row gap-8 sm:gap-10 items-center md:items-start pt-2">
            <!-- Portrait Photo with Neon Frame -->
            <div class="relative w-44 sm:w-52 aspect-[3/3.7] rounded-2xl overflow-hidden border border-amber-400/45 shadow-[0_0_30px_rgba(245,158,11,0.2)] shrink-0 bg-slate-950">
              <img
                :src="selectedProfessor.img_professor || `/images/${selectedProfessor.idprofessor}.jpg`"
                :alt="fullProfName(selectedProfessor)"
                class="w-full h-full object-cover object-top"
                @error="(e) => handleImgError(e, selectedProfessor?.idprofessor)"
              />
            </div>

            <!-- Right Details -->
            <div class="flex-1 min-w-0 w-full text-center md:text-left">
              <div class="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/40 text-xs font-bold">
                  <GraduationCap class="w-3.5 h-3.5 text-amber-400" />
                  <span>{{ selectedProfessor.Major?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี' }}</span>
                </span>

                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/40 text-xs font-bold">
                  <FolderKanban class="w-3.5 h-3.5 text-amber-400" />
                  <span>ที่ปรึกษา {{ advisorProjects.length }} โครงงาน</span>
                </span>
              </div>

              <h1 class="font-heading text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
                {{ fullProfName(selectedProfessor) }}
              </h1>
              <p v-if="selectedProfessor.Eng_name" class="text-purple-200/75 text-sm sm:text-base font-medium mt-1">
                {{ selectedProfessor.Eng_name }}
              </p>

              <!-- Contact & Quick Action Row -->
              <div class="mt-5 pt-5 border-t border-purple-500/20 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <a
                  v-if="selectedProfessor.professor_email"
                  :href="`mailto:${selectedProfessor.professor_email}`"
                  class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-950/70 hover:bg-purple-900/90 border border-purple-500/35 text-xs sm:text-sm font-semibold text-purple-100 hover:text-amber-300 transition"
                >
                  <Mail class="w-4 h-4 text-amber-400" />
                  <span>{{ selectedProfessor.professor_email }}</span>
                </a>
                <span
                  v-else
                  class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-950/40 border border-purple-500/20 text-xs text-purple-300/60"
                >
                  <Mail class="w-4 h-4" />
                  <span>ไม่ระบุอีเมลติดต่อ</span>
                </span>

                <NuxtLink
                  :to="`/project?advisor=${selectedProfessor.idprofessor}`"
                  class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs sm:text-sm font-extrabold transition shadow-[0_0_20px_rgba(245,158,11,0.4)]"
                >
                  <FolderKanban class="w-4 h-4" />
                  <span>กรองดูโปรเจกต์ในหน้าคลังผลงาน</span>
                </NuxtLink>
              </div>

              <!-- Subjects Taught Section -->
              <div class="mt-6 pt-5 border-t border-purple-500/20 text-left">
                <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 mb-3 flex items-center gap-1.5">
                  <BookOpen class="w-3.5 h-3.5 text-amber-400" />
                  <span>รายวิชาที่รับผิดชอบสอน ({{ selectedProfessor.subjectsList.length }} วิชา)</span>
                </h2>

                <div v-if="selectedProfessor.subjectsList.length > 0" class="flex flex-wrap gap-2">
                  <span
                    v-for="sub in selectedProfessor.subjectsList"
                    :key="sub.idsubject"
                    class="inline-flex items-center gap-2 bg-[#090414]/80 hover:bg-purple-900/50 border border-purple-500/30 hover:border-amber-400/50 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-100 transition"
                  >
                    <span class="font-mono text-[10px] text-amber-300 bg-amber-500/15 border border-amber-400/30 px-1.5 py-0.5 rounded">
                      {{ sub.idsubject }}
                    </span>
                    <span>{{ sub.subject_name }}</span>
                  </span>
                </div>
                <p v-else class="text-xs text-purple-300/60">
                  ยังไม่มีข้อมูลรายวิชาที่เชื่อมโยงในระบบ
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- 2. Supervised Projects by this Advisor -->
        <section>
          <div class="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 class="font-heading text-xl sm:text-2xl font-black text-white">
                โครงงานนักศึกษาในที่ปรึกษา
              </h2>
              <p class="text-xs sm:text-sm text-purple-200/75 mt-0.5">
                ผลงานโครงงานและเอกสารวิชาการที่มี {{ fullProfName(selectedProfessor) }} เป็นอาจารย์ที่ปรึกษา
              </p>
            </div>
            <span class="text-xs font-mono font-bold text-amber-300 bg-amber-500/15 border border-amber-400/35 px-3 py-1 rounded-full shrink-0">
              {{ advisorProjects.length }} ผลงาน
            </span>
          </div>

          <div
            v-if="advisorProjects.length === 0"
            class="sci-card rounded-[24px] border-dashed py-14 px-6 text-center"
          >
            <FolderKanban class="w-9 h-9 text-amber-400/60 mx-auto mb-2.5" />
            <p class="text-sm font-bold text-white">ยังไม่มีโครงงานที่ระบุอาจารย์ที่ปรึกษาท่านนี้ในระบบ</p>
            <p class="text-xs text-purple-200/70 mt-1">นักศึกษาสามารถเลือกอาจารย์ที่ปรึกษาได้เมื่ออัปโหลดผลงานใหม่</p>
          </div>

          <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <article
              v-for="(item, idx) in advisorProjects"
              :key="item.idsheet || idx"
              @click="openProject(item)"
              class="group sci-card rounded-[24px] hover:-translate-y-1.5 flex flex-col justify-between cursor-pointer overflow-hidden"
            >
              <div class="p-4 sm:p-6 flex gap-3.5 sm:gap-6 items-start">
                <div class="w-[90px] sm:w-[115px] shrink-0 rounded-xl overflow-hidden border border-purple-500/30">
                  <ThesisCover :sheet="item" size="sm" />
                </div>

                <div class="flex-1 min-w-0 pt-0.5">
                  <div class="flex flex-wrap items-center gap-1.5 mb-2">
                    <span
                      v-if="item.Subject?.subject_name"
                      class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/35 text-[10px] font-bold max-w-full truncate"
                    >
                      <Sparkles class="w-2.5 h-2.5 text-amber-400 shrink-0" />
                      <span class="truncate">{{ item.Subject.subject_name }}</span>
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-200 text-[10px] font-mono font-bold">
                      พ.ศ. {{ getBuddhistYear(item.created_at) }}
                    </span>
                  </div>

                  <h3 class="font-heading font-extrabold text-base sm:text-[17px] text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2 mb-2.5">
                    {{ item.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
                  </h3>

                  <div class="space-y-1 text-xs text-purple-200/75">
                    <p class="truncate">
                      <span class="text-purple-300/60">โดย : </span>
                      <span class="font-semibold text-white">{{ formatAuthor(item) }}</span>
                    </p>
                    <p v-if="item.Major?.major_name" class="truncate">
                      <span class="text-purple-300/60">สาขา : </span>
                      <span>{{ shortMajorName(item.Major.major_name) }}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div class="px-5 sm:px-6 py-3 border-t border-purple-500/20 bg-purple-950/35 flex items-center justify-between text-xs">
                <div class="flex items-center gap-1.5">
                  <Star class="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span class="font-bold text-amber-200">10/10</span>
                </div>
                <span class="inline-flex items-center gap-1.5 font-extrabold text-amber-400 group-hover:text-amber-300">
                  <span>เปิดดูรายละเอียด</span>
                  <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </article>
          </div>
        </section>

        <!-- 3. Other Advisors in the Faculty -->
        <section v-if="otherProfessors.length > 0" class="pt-6 border-t border-purple-500/25">
          <div class="flex items-center justify-between mb-5">
            <h2 class="font-heading text-lg sm:text-xl font-extrabold text-white">
              คณาจารย์ท่านอื่นในคณะ
            </h2>
            <NuxtLink
              to="/Allearn_professor"
              class="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>ดูทั้งหมด</span>
              <ChevronRight class="w-4 h-4" />
            </NuxtLink>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            <NuxtLink
              v-for="other in otherProfessors"
              :key="other.idprofessor"
              :to="`/Allearn_professor?id=${other.idprofessor}`"
              class="group sci-card rounded-2xl p-4 text-center hover:-translate-y-1.5"
            >
              <div class="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 ring-2 ring-purple-500/40 group-hover:ring-amber-400 transition">
                <img
                  :src="other.img_professor || `/images/${other.idprofessor}.jpg`"
                  :alt="fullProfName(other)"
                  class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform"
                  @error="(e) => handleImgError(e, other.idprofessor)"
                />
              </div>
              <p class="font-heading font-bold text-xs text-white group-hover:text-amber-300 line-clamp-1">
                {{ other.name }}
              </p>
              <p class="text-[11px] text-purple-200/70 line-clamp-1">
                {{ other.surname }}
              </p>
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>

    <!-- ============================================================================
         CASE 2: MAIN ADVISOR DIRECTORY VIEW (/Allearn_professor)
         ============================================================================ -->
    <div v-else>
      <!-- 1. Header Banner -->
      <section class="relative bg-gradient-to-b from-[#130926]/90 via-[#0d061a]/80 to-transparent border-b border-purple-500/25 pt-8 sm:pt-14 pb-6 sm:pb-8 px-4 sm:px-6 overflow-hidden">
        <div class="absolute -top-24 left-1/3 w-96 h-48 bg-purple-600/20 blur-[120px] rounded-full pointer-events-none" />
        <div class="max-w-7xl mx-auto relative z-10">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold mb-3">
                <GraduationCap class="w-3.5 h-3.5 text-amber-400" />
                <span>FACULTY ADVISORS &amp; LECTURERS</span>
              </div>
              <h1 class="font-heading text-2xl sm:text-4xl md:text-[40px] font-black sci-text-gradient tracking-tight leading-tight">
                อาจารย์ที่ปรึกษาและคณาจารย์
              </h1>
              <p class="text-purple-200/75 text-xs sm:text-sm font-medium mt-1.5 max-w-2xl">
                ทำเนียบคณาจารย์ประจำคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร ดูรายวิชาที่รับผิดชอบและผลงานโครงงานนักศึกษาในที่ปรึกษาของอาจารย์แต่ละท่าน
              </p>
            </div>

            <!-- Summary Pill -->
            <div class="flex items-center gap-3 self-start md:self-auto">
              <div class="sci-card rounded-2xl px-4 py-2.5 flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center">
                  <Users class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-xs font-mono font-extrabold text-white">{{ facultyCount }} ท่าน</p>
                  <p class="text-[11px] text-purple-200/70">คณาจารย์ประจำสาขา</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Category Filter Pills -->
          <div class="mt-7 flex flex-wrap items-center gap-2">
            <button
              type="button"
              @click="categoryTab = 'faculty'"
              :class="[
                'px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer border',
                categoryTab === 'faculty'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                  : 'bg-purple-950/60 text-purple-200 border-purple-500/30 hover:border-amber-400/60 hover:text-amber-300'
              ]"
            >
              คณาจารย์ประจำสาขา ({{ facultyCount }})
            </button>

            <button
              type="button"
              @click="categoryTab = 'all'"
              :class="[
                'px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer border',
                categoryTab === 'all'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                  : 'bg-purple-950/60 text-purple-200 border-purple-500/30 hover:border-amber-400/60 hover:text-amber-300'
              ]"
            >
              ทั้งหมด ({{ allProfessors.length }})
            </button>

            <button
              v-if="generalGroupCount > 0"
              type="button"
              @click="categoryTab = 'general'"
              :class="[
                'px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer border',
                categoryTab === 'general'
                  ? 'bg-gradient-to-r from-purple-600 to-[#582C83] text-amber-300 border-amber-400/50 shadow-[0_0_20px_rgba(139,92,246,0.4)]'
                  : 'bg-purple-950/60 text-purple-200 border-purple-500/30 hover:border-purple-400 hover:text-amber-300'
              ]"
            >
              หมวดวิชาศึกษาทั่วไป ({{ generalGroupCount }})
            </button>
          </div>
        </div>
      </section>

      <!-- 2. Search & Filter Bar -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6">
        <div class="sci-card rounded-[26px] p-4 sm:p-5 mb-8">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
            <!-- Search Input -->
            <div class="md:col-span-8 relative">
              <Search class="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="ค้นหาชื่ออาจารย์ (ไทย/อังกฤษ), อีเมล หรือรายวิชาที่สอน..."
                class="w-full pl-10 pr-9 py-2.5 bg-[#090414]/85 focus:bg-[#090414] border border-purple-500/35 rounded-xl text-xs sm:text-sm font-medium text-white placeholder:text-purple-300/45 outline-none focus:border-amber-400 transition"
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-purple-300 hover:text-amber-300 rounded-full hover:bg-purple-800/40 transition cursor-pointer"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Major Filter -->
            <div class="md:col-span-4">
              <div class="flex items-center gap-2 px-3.5 py-2.5 bg-[#090414]/85 border border-purple-500/35 focus-within:border-amber-400 rounded-xl transition">
                <FolderKanban class="w-4 h-4 text-amber-400 shrink-0" />
                <select
                  v-model="selectedMajor"
                  class="w-full bg-transparent text-xs sm:text-sm font-medium text-white outline-none cursor-pointer truncate"
                >
                  <option value="" class="bg-[#0e071c] text-white">ทุกสาขาวิชา</option>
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
          </div>
        </div>

        <!-- 3. Loading Skeleton -->
        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="n in 6"
            :key="`prof-skel-${n}`"
            class="sci-card rounded-[24px] p-6 animate-pulse"
          >
            <div class="flex gap-4 items-center mb-4">
              <div class="w-20 h-24 rounded-2xl bg-purple-900/40 shrink-0" />
              <div class="flex-1 space-y-2.5">
                <div class="h-4 bg-purple-800/40 rounded w-3/4" />
                <div class="h-3 bg-purple-900/40 rounded w-1/2" />
                <div class="h-3 bg-purple-900/40 rounded w-2/3" />
              </div>
            </div>
            <div class="h-12 bg-purple-950/60 rounded-xl mb-4" />
          </div>
        </div>

        <!-- 4. Empty State -->
        <div
          v-else-if="filteredProfessors.length === 0"
          class="sci-card rounded-[28px] border-dashed py-16 px-6 text-center"
        >
          <GraduationCap class="w-12 h-12 text-amber-400/70 mx-auto mb-3" />
          <h3 class="font-heading text-base sm:text-lg font-extrabold text-white">
            ไม่พบข้อมูลอาจารย์ที่ตรงกับคำค้นหา
          </h3>
          <p class="text-xs sm:text-sm text-purple-200/70 mt-1">
            ลองเปลี่ยนคำค้นหา หรือเลือกดูคณาจารย์ทั้งหมด
          </p>
        </div>

        <!-- 5. Advisor Cards Grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <article
            v-for="p in filteredProfessors"
            :key="p.idprofessor"
            class="group sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
          >
            <!-- Card Top & Middle (Clickable to Advisor Profile) -->
            <NuxtLink
              :to="`/Allearn_professor?id=${p.idprofessor}`"
              class="p-6 flex-1 flex flex-col justify-between"
            >
              <div>
                <!-- Profile Header: Portrait + Name -->
                <div class="flex items-start gap-4 mb-5">
                  <div class="relative w-20 h-24 rounded-2xl overflow-hidden border border-purple-400/35 shadow-lg shrink-0 bg-slate-950 group-hover:border-amber-400 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all">
                    <img
                      :src="p.img_professor || `/images/${p.idprofessor}.jpg`"
                      :alt="fullProfName(p)"
                      class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      @error="(e) => handleImgError(e, p.idprofessor)"
                    />
                  </div>

                  <div class="min-w-0 flex-1 pt-0.5">
                    <span class="inline-block px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/35 text-[10px] font-bold mb-1.5 max-w-full truncate">
                      {{ shortMajorName(p.Major?.major_name) }}
                    </span>

                    <h2 class="font-heading font-extrabold text-base sm:text-[17px] text-white group-hover:text-amber-300 transition-colors leading-snug">
                      {{ fullProfName(p) }}
                    </h2>

                    <p v-if="p.Eng_name" class="text-xs text-purple-200/70 font-medium truncate mt-0.5">
                      {{ p.Eng_name }}
                    </p>

                    <p v-if="p.professor_email" class="text-[11px] text-purple-200/80 flex items-center gap-1.5 mt-2 truncate">
                      <Mail class="w-3 h-3 text-amber-400 shrink-0" />
                      <span class="truncate">{{ p.professor_email }}</span>
                    </p>
                  </div>
                </div>

                <!-- Subjects Taught Pills Preview -->
                <div class="pt-3.5 border-t border-purple-500/20">
                  <p class="text-[11px] font-mono font-bold text-purple-300/70 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>รายวิชาที่รับผิดชอบ</span>
                    <span class="text-amber-300">{{ p.subjectsList.length }} วิชา</span>
                  </p>

                  <div v-if="p.subjectsList.length > 0" class="flex flex-wrap gap-1.5">
                    <span
                      v-for="sub in p.subjectsList.slice(0, 2)"
                      :key="sub.idsubject"
                      class="px-2.5 py-1 rounded-lg bg-[#090414]/80 border border-purple-500/30 text-[11px] font-medium text-purple-100 truncate max-w-full"
                    >
                      {{ sub.subject_name }}
                    </span>
                    <span
                      v-if="p.subjectsList.length > 2"
                      class="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-bold"
                    >
                      +{{ p.subjectsList.length - 2 }} วิชา
                    </span>
                  </div>
                  <p v-else class="text-xs text-purple-300/50 italic">
                    อาจารย์ประจำหมวดวิชา
                  </p>
                </div>
              </div>
            </NuxtLink>

            <!-- Card Footer: Project Count Link + Profile Link -->
            <div class="px-6 py-3.5 border-t border-purple-500/20 bg-purple-950/35 flex items-center justify-between gap-2">
              <NuxtLink
                :to="`/project?advisor=${p.idprofessor}`"
                class="inline-flex items-center gap-1.5 text-xs font-bold text-purple-200 hover:text-amber-300 transition-colors"
                title="ดูโครงงานที่อาจารย์ท่านนี้เป็นที่ปรึกษา"
              >
                <FolderKanban class="w-3.5 h-3.5 text-amber-400" />
                <span>ที่ปรึกษา {{ p.projectCount }} โครงงาน</span>
              </NuxtLink>

              <NuxtLink
                :to="`/Allearn_professor?id=${p.idprofessor}`"
                class="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 group-hover:text-amber-300 transition-colors"
              >
                <span>ดูประวัติและผลงาน</span>
                <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </NuxtLink>
            </div>
          </article>
        </div>
      </main>
    </div>
  </div>
</template>
