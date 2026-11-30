<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  GraduationCap,
  User as UserIcon,
  BookOpen,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  X,
  Heart,
  Share2,
  Check,
  Mail,
  Building2,
  Trash2,
  Pencil,
  Users,
  Link2
} from 'lucide-vue-next'
import { useSheets } from '~/composables/useSheets'
import { useAuth } from '~/composables/useAuth'
import { useLanguage } from '~/composables/useLanguage'
import { sheetService } from '~/services'
import {
  resolveBannerForSheet
} from '~/utils/projectBanners'
import { getLocalizedMajorName, getLocalizedProfessorName } from '~/utils/academicConstants'
import { parsePortfolioFromDescription, appendPortfolioToDescription, normalizeProjectUrl } from '~/utils/portfolioMeta'

const route = useRoute()
const idsheet = computed(() => route.params.idsheet as string)

const { currentSheet: sheet, loading, fetchSheetDetail, updateSheetBanner, deleteSheet } = useSheets()
const { currentUser, checkAuth } = useAuth()
const { currentLang } = useLanguage()
const hasLoadedDetail = ref<boolean>(false)

// Active tab matching Figma: 'abstract' | 'picture'
const activeTab = ref<'abstract' | 'picture'>('abstract')
const lightboxImage = ref<{ src: string; alt: string } | null>(null)

// Ownership, Collaborator & Admin check
const isOwner = computed(() => {
  if (!currentUser.value || !sheet.value) return false
  return String(sheet.value.idacc || '') === String(currentUser.value.idacc || '')
})

const canEditSheet = computed(() => {
  if (!currentUser.value || !sheet.value) return false
  const isAdmin = currentUser.value.role?.toLowerCase() === 'admin'
  const isCollabEditor = Boolean((sheet.value as any)?.canEdit)
  return isAdmin || isOwner.value || isCollabEditor
})

const canManageAccess = computed(() => {
  if (!currentUser.value || !sheet.value) return false
  const isAdmin = currentUser.value.role?.toLowerCase() === 'admin'
  return isAdmin || isOwner.value || Boolean((sheet.value as any)?.canManageAccess)
})

const isCollabModalOpen = ref(false)

// Favorite & Share state
const isFavorited = ref(false)
const favoriteCount = ref(0)
const isTogglingFavorite = ref(false)
const favoriteError = ref('')
const copiedLink = ref(false)

// Banner editor state on detail page
const bannerInputRef = ref<HTMLInputElement | null>(null)
const rawBannerDataUrl = ref('')
const showCropperModal = ref(false)
const isSavingBanner = ref(false)
const bannerSavedNotice = ref(false)

// Delete project modal state (uploader only)
const showDeleteModal = ref(false)
const isDeletingSheet = ref(false)

const handleDeleteProject = async () => {
  if (!sheet.value?.idsheet || !isOwner.value || isDeletingSheet.value) return
  isDeletingSheet.value = true
  try {
    await deleteSheet(sheet.value.idsheet, sheet.value.file_path)
    showDeleteModal.value = false
    useToast().success(currentLang.value === 'en' ? 'Project deleted successfully' : 'ลบโครงงานเรียบร้อยแล้ว')
    await navigateTo('/Allearn_profile', { replace: true })
  } catch (err: any) {
    const msg = err?.data?.statusMessage || err?.message || (currentLang.value === 'en' ? 'Failed to delete project' : 'ไม่สามารถลบโครงงานได้')
    useToast().error(msg)
  } finally {
    isDeletingSheet.value = false
  }
}

// Edit project modal state (owner or admin)
const isEditModalOpen = ref(false)

const handleProjectSaved = async () => {
  if (idsheet.value) {
    await fetchSheetDetail(idsheet.value)
  }
  useToast().success(currentLang.value === 'en' ? 'Project updated successfully' : 'บันทึกการแก้ไขโครงงานเรียบร้อยแล้ว')
}

const handleRequestDelete = () => {
  isEditModalOpen.value = false
  showDeleteModal.value = true
}

const cleanText = (str?: string | null): string => {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

const authorName = computed(() => {
  const acc = sheet.value?.Account
  if (acc?.name || acc?.surname) {
    return cleanText(`${acc.name || ''} ${acc.surname || ''}`)
  }
  return currentLang.value === 'en' ? 'Science & Technology Student' : 'นักศึกษาคณะวิทยาศาสตร์ฯ'
})

const advisorName = computed(() => {
  return getLocalizedProfessorName(
    sheet.value?.Professor,
    currentLang.value,
    'คณาจารย์ประจำสาขาวิชา',
    'Faculty Advisor'
  )
})

const departmentName = computed(() => {
  return getLocalizedMajorName(
    sheet.value?.Major || sheet.value?.idmajor,
    currentLang.value
  )
})

const parsedProjectMeta = computed(() => {
  const { cleanDescription } = parsePortfolioFromDescription(sheet.value?.description)
  if (!cleanDescription) {
    return {
      titleEn: '',
      year: '',
      authors: [] as string[],
      projectUrl: '',
      abstractBody: ''
    }
  }

  let titleEn = ''
  let year = ''
  let authors: string[] = []
  let projectUrl = ''
  const bodyLines: string[] = []

  for (const line of cleanDescription.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('ชื่อโครงการภาษาอังกฤษ:')) {
      titleEn = trimmed.replace('ชื่อโครงการภาษาอังกฤษ:', '').trim()
    } else if (trimmed.startsWith('ปีการศึกษา:')) {
      year = trimmed.replace('ปีการศึกษา:', '').trim()
    } else if (trimmed.startsWith('ผู้จัดทำโครงการ:')) {
      authors = trimmed
        .replace('ผู้จัดทำโครงการ:', '')
        .split(',')
        .map((s) => cleanText(s))
        .filter(Boolean)
    } else if (trimmed.startsWith('ลิงก์ผลงาน:')) {
      projectUrl = normalizeProjectUrl(trimmed.replace('ลิงก์ผลงาน:', '').trim())
    } else {
      bodyLines.push(line)
    }
  }

  return {
    titleEn,
    year,
    authors,
    projectUrl,
    abstractBody: bodyLines.join('\n').trim()
  }
})

const displayAuthors = computed(() => {
  if (parsedProjectMeta.value.authors.length > 0) {
    return parsedProjectMeta.value.authors
  }
  return [authorName.value]
})

const formattedDescription = computed(() => {
  const body = parsedProjectMeta.value.abstractBody
  if (!body) {
    return currentLang.value === 'en'
      ? 'No abstract description provided for this project. Please open the original PDF document on the right to view the full report.'
      : 'ไม่มีคำอธิบายบทคัดย่อเพิ่มเติมสำหรับเอกสารโครงงานนี้ สามารถเปิดดูรายละเอียดและเนื้อหาฉบับเต็มได้จากปุ่ม PDF ด้านขวามือ'
  }
  return body
})

const abstractParagraphs = computed(() => {
  return formattedDescription.value
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
})

const buddhistYear = computed(() => {
  if (!sheet.value?.created_at) return '2569'
  const d = new Date(sheet.value.created_at)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
})

const galleryImages = computed(() => {
  const { items: portfolioItems } = parsePortfolioFromDescription(sheet.value?.description)
  const defaultAlt =
    sheet.value?.sheet_name ||
    (currentLang.value === 'en' ? 'Project Featured Image' : 'ภาพประกอบโครงงาน')

  const images: Array<{
    src: string
    alt: string
    caption?: string
    orientation?: 'portrait' | 'landscape'
  }> = portfolioItems.map((item) => ({
    src: item.url,
    alt: item.caption || defaultAlt,
    caption: item.caption || '',
    orientation: item.orientation
  }))

  const banner = resolveBannerForSheet(sheet.value)
  if (banner.isCustom && banner.imageUrl && !images.some((img) => img.src === banner.imageUrl)) {
    images.push({
      src: banner.imageUrl,
      alt: defaultAlt
    })
  }

  return images
})

const triggerBannerFileSelect = () => {
  if (!canEditSheet.value) return
  bannerInputRef.value?.click()
}

const onBannerFileSelected = (e: Event) => {
  if (!canEditSheet.value) return
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      rawBannerDataUrl.value = reader.result
      showCropperModal.value = true
    }
  }
  reader.readAsDataURL(file)
  target.value = ''
}

const onBannerCropped = async (file: File, _previewUrl?: string) => {
  showCropperModal.value = false
  if (!sheet.value?.idsheet || !canEditSheet.value || !file) return

  isSavingBanner.value = true
  try {
    await updateSheetBanner(sheet.value.idsheet, file, null)
    bannerSavedNotice.value = true
    setTimeout(() => {
      bannerSavedNotice.value = false
    }, 3000)
  } catch (err) {
    console.error('Failed to update banner:', err)
    useToast().error(currentLang.value === 'en' ? 'Failed to update banner' : 'ไม่สามารถอัปเดตแบนเนอร์ได้')
  } finally {
    isSavingBanner.value = false
  }
}

const loadFavoriteStatus = async () => {
  if (!idsheet.value) return
  try {
    const status = await sheetService.getFavoriteStatus(idsheet.value, currentUser.value?.idacc)
    isFavorited.value = status.isFavorited
    favoriteCount.value = status.count
  } catch (err) {
    console.error('Failed to load favorite status:', err)
  }
}

const handleToggleFavorite = async () => {
  if (!currentUser.value?.idacc) {
    navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  if (!sheet.value?.idsheet || isTogglingFavorite.value) return

  favoriteError.value = ''
  isTogglingFavorite.value = true
  try {
    const res = await sheetService.toggleFavorite(sheet.value.idsheet, currentUser.value.idacc)
    isFavorited.value = res.isFavorited
    favoriteCount.value = res.count
    if (res.isFavorited) {
      useToast().success('บันทึกโครงงานลงรายการที่ถูกใจแล้ว')
    } else {
      useToast().info('นำออกจากรายการที่ถูกใจแล้ว')
    }
  } catch (err: any) {
    console.error('Failed to toggle favorite:', err)
    favoriteError.value = err?.message || (currentLang.value === 'en' ? 'Unable to save like right now.' : 'ไม่สามารถบันทึกการกดถูกใจได้ในขณะนี้')
    useToast().error(favoriteError.value)
    setTimeout(() => {
      favoriteError.value = ''
    }, 5000)
  } finally {
    isTogglingFavorite.value = false
  }
}

const handleShareLink = async () => {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(window.location.href)
    copiedLink.value = true
    setTimeout(() => {
      copiedLink.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy link:', err)
  }
}

const loadDetailPage = async () => {
  hasLoadedDetail.value = false
  try {
    await Promise.all([
      checkAuth(),
      idsheet.value ? fetchSheetDetail(idsheet.value) : Promise.resolve(null),
      idsheet.value ? loadFavoriteStatus() : Promise.resolve()
    ])
  } finally {
    hasLoadedDetail.value = true
  }
}

onMounted(loadDetailPage)

useHead({
  title: computed(() =>
    sheet.value?.sheet_name
      ? `${sheet.value.sheet_name} — RMUTP.SCI`
      : 'รายละเอียดโครงงาน — RMUTP.SCI'
  )
})
</script>

<template>
  <div class="min-h-screen bg-white font-sans pb-24 text-slate-900">
    <!-- Loading State (shown during initial SSR/hydration and while fetching) -->
    <div v-if="loading || !hasLoadedDetail" class="bg-[#F4F4F5] border-b border-slate-200 animate-pulse">
      <div class="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div class="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-5">
          <span class="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          <span>{{ currentLang === 'en' ? 'Loading project details...' : 'กำลังโหลดข้อมูลโครงงาน...' }}</span>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div class="lg:col-span-6 space-y-4">
            <div class="h-9 bg-slate-200 rounded-xl w-4/5" />
            <div class="h-4 bg-slate-200 rounded w-1/3 mt-4" />
            <div class="h-4 bg-slate-200 rounded w-1/2 mt-6" />
            <div class="h-4 bg-slate-200 rounded w-2/3" />
          </div>
          <div class="lg:col-span-6">
            <div class="aspect-[16/9] bg-slate-200 rounded-2xl w-full" />
            <div class="grid grid-cols-3 gap-3 mt-4">
              <div class="h-10 bg-slate-200 rounded-xl" />
              <div class="h-10 bg-slate-200 rounded-xl" />
              <div class="h-10 bg-slate-200 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not Found -->
    <div v-else-if="!sheet" class="max-w-4xl mx-auto px-4 py-20 text-center">
      <div class="bg-slate-50 rounded-3xl border border-dashed border-slate-200 py-16 px-6">
        <FileText class="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p class="text-base font-bold text-slate-700">
          {{ currentLang === 'en' ? 'Project not found' : 'ไม่พบข้อมูลโครงงานที่ต้องการ' }}
        </p>
        <NuxtLink
          to="/project"
          class="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>{{ currentLang === 'en' ? 'Back to Projects' : 'กลับหน้าคลังโครงงาน' }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Main Figma Layout: View Project Details _ Abstract -->
    <template v-else>
      <!-- ================= 1. TOP HERO SECTION (Light Gray Surface) ================= -->
      <section class="bg-[#F4F4F5] border-b border-slate-200/80">
        <div class="max-w-6xl mx-auto px-4 sm:px-8 pt-6 sm:pt-9">
          <!-- Back Link + Saved Notice -->
          <div class="mb-5 flex items-center justify-between gap-4">
            <NuxtLink
              to="/project"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 transition-colors"
            >
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>{{ currentLang === 'en' ? 'Back to Projects' : 'กลับไปหน้าคลังโครงงาน' }}</span>
            </NuxtLink>

            <div
              v-if="bannerSavedNotice"
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold"
            >
              <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500" />
              <span>{{ currentLang === 'en' ? 'Banner updated' : 'บันทึกแบนเนอร์เรียบร้อยแล้ว' }}</span>
            </div>
          </div>

          <!-- 2-Column Hero Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <!-- LEFT (PC) / SECOND (Mobile): Title, Authors, Faculty Metadata -->
            <div class="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <div class="space-y-1.5">
                <h1 class="font-heading text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-slate-900 leading-snug tracking-tight">
                  {{ sheet.sheet_name || (currentLang === 'en' ? 'Science and Technology Project' : 'โครงงานวิทยาศาสตร์และเทคโนโลยี') }}
                </h1>
                <p
                  v-if="parsedProjectMeta.titleEn"
                  class="text-sm sm:text-base font-semibold text-slate-500 leading-snug"
                >
                  {{ parsedProjectMeta.titleEn }}
                </p>
              </div>

              <!-- Author(s) -->
              <div class="text-sm text-slate-500 space-y-1 font-medium">
                <p v-for="(author, idx) in displayAuthors" :key="idx">{{ author }}</p>
              </div>

              <!-- Structured Metadata -->
              <div class="text-sm text-slate-500 space-y-1.5 pt-1 leading-relaxed">
                <p>
                  <span class="text-slate-500">{{ currentLang === 'en' ? 'Faculty :' : 'คณะ :' }}</span>
                  <span class="text-slate-600 font-medium ml-1">
                    {{ currentLang === 'en' ? 'Science and Technology' : 'วิทยาศาสตร์และเทคโนโลยี' }}
                  </span>
                </p>
                <p>
                  <span class="text-slate-500">{{ currentLang === 'en' ? 'Department :' : 'สาขาวิชา :' }}</span>
                  <span class="text-slate-600 font-medium ml-1">
                    {{ departmentName }}
                  </span>
                </p>
                <p>
                  <span class="text-slate-500">{{ currentLang === 'en' ? 'Project Advisor :' : 'ที่ปรึกษาโครงงาน :' }}</span>
                  <span class="text-slate-600 font-medium ml-1">{{ advisorName }}</span>
                </p>
                <p>
                  <span class="text-slate-500">{{ currentLang === 'en' ? 'Academic Year :' : 'ปีการศึกษา :' }}</span>
                  <span class="text-slate-600 font-medium ml-1">{{ parsedProjectMeta.year || buddhistYear }}</span>
                </p>
                <div v-if="parsedProjectMeta.projectUrl" class="pt-1.5">
                  <a
                    :href="parsedProjectMeta.projectUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-800 text-xs font-bold transition max-w-full"
                  >
                    <Link2 class="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span class="shrink-0">{{ currentLang === 'en' ? 'Project Link :' : 'ลิงก์ผลงาน :' }}</span>
                    <span class="truncate underline decoration-amber-400/70 underline-offset-2">{{ parsedProjectMeta.projectUrl }}</span>
                    <ArrowUpRight class="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            <!-- RIGHT (PC) / TOP (Mobile): 16:9 Banner + Action Pills -->
            <div class="lg:col-span-6 order-1 lg:order-2">
              <!-- Hidden File Input for Banner Upload -->
              <input
                ref="bannerInputRef"
                type="file"
                class="hidden"
                accept="image/jpeg,image/png,image/webp"
                @change="onBannerFileSelected"
              />

              <!-- Banner Box -->
              <div class="relative rounded-2xl overflow-hidden aspect-[16/9] w-full bg-slate-900 shadow-sm border border-slate-200/80 group">
                <ProjectBanner :sheet="sheet" overlay="none" />

                <!-- Customize Banner Trigger Button (Only Owner or Admin) -->
                <button
                  v-if="canEditSheet"
                  type="button"
                  :disabled="isSavingBanner"
                  @click="triggerBannerFileSelect"
                  class="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 backdrop-blur-md text-xs font-bold transition shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <ImageIcon class="w-3.5 h-3.5" />
                  <span>{{ isSavingBanner ? (currentLang === 'en' ? 'Saving...' : 'กำลังบันทึก...') : (currentLang === 'en' ? 'Edit Banner' : 'เปลี่ยนแบนเนอร์') }}</span>
                </button>
              </div>

              <!-- Action Pills Below Banner -->
              <div class="grid grid-cols-2 gap-3 mt-4">
                <!-- Pill 1: Favorite -->
                <button
                  type="button"
                  :disabled="isTogglingFavorite"
                  @click="handleToggleFavorite"
                  :class="[
                    'h-10 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50',
                    isFavorited
                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                      : 'bg-[#E2E4E8] hover:bg-[#D5D8DD] text-slate-700'
                  ]"
                >
                  <Heart :class="['w-3.5 h-3.5 shrink-0', isFavorited ? 'fill-rose-500 text-rose-500' : 'text-slate-600']" />
                  <span class="truncate">{{ isFavorited ? (currentLang === 'en' ? 'Liked' : 'ถูกใจแล้ว') : (currentLang === 'en' ? 'Like' : 'ถูกใจ') }} ({{ favoriteCount }})</span>
                </button>

                <!-- Pill 2: Share / Copy Link -->
                <button
                  type="button"
                  @click="handleShareLink"
                  class="h-10 px-3 rounded-xl bg-[#E2E4E8] hover:bg-[#D5D8DD] text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Check v-if="copiedLink" class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <Share2 v-else class="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span class="truncate">{{ copiedLink ? (currentLang === 'en' ? 'Copied!' : 'คัดลอกแล้ว') : (currentLang === 'en' ? 'Share' : 'แชร์ลิงก์') }}</span>
                </button>
              </div>

              <div v-if="canEditSheet || canManageAccess" class="mt-3 flex items-center gap-2.5">
                <button
                  v-if="canEditSheet"
                  type="button"
                  @click="isEditModalOpen = true"
                  class="flex-1 h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/80 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                >
                  <Pencil class="w-3.5 h-3.5 text-amber-500" />
                  <span>{{ currentLang === 'en' ? 'Edit Project' : 'แก้ไขโครงงาน' }}</span>
                </button>

                <button
                  v-if="canManageAccess"
                  type="button"
                  @click="isCollabModalOpen = true"
                  class="flex-1 h-10 px-4 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#582C83] border border-purple-200/80 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                >
                  <Users class="w-3.5 h-3.5" />
                  <span>{{ currentLang === 'en' ? 'Manage Access' : 'จัดการสิทธิ์' }}</span>
                </button>
              </div>

              <p
                v-if="favoriteError"
                class="mt-2.5 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
              >
                {{ favoriteError }}
              </p>
            </div>
          </div>

          <!-- ================= TABS: Abstract | Picture ================= -->
          <div class="mt-8 flex items-center gap-8">
            <button
              type="button"
              @click="activeTab = 'abstract'"
              :class="[
                'pb-3 text-sm font-bold transition-colors relative cursor-pointer',
                activeTab === 'abstract'
                  ? 'text-slate-900 border-b-[3px] border-amber-500'
                  : 'text-slate-500 hover:text-slate-800 border-b-[3px] border-transparent'
              ]"
            >
              {{ currentLang === 'en' ? 'Abstract' : 'บทคัดย่อ' }}
            </button>

            <button
              type="button"
              @click="activeTab = 'picture'"
              :class="[
                'pb-3 text-sm font-bold transition-colors relative cursor-pointer',
                activeTab === 'picture'
                  ? 'text-slate-900 border-b-[3px] border-amber-500'
                  : 'text-slate-500 hover:text-slate-800 border-b-[3px] border-transparent'
              ]"
            >
              {{ currentLang === 'en' ? 'Picture' : 'รูปภาพ' }}
            </button>
          </div>
        </div>
      </section>

      <!-- ================= 2. LOWER CONTENT SECTION: 2 COLUMNS ================= -->
      <section class="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <!-- LEFT COLUMN (8 cols): Abstract OR Picture Tab Content -->
          <div class="lg:col-span-8">
            <!-- TAB 1: ABSTRACT -->
            <div v-if="activeTab === 'abstract'">
              <h2 class="font-heading text-2xl sm:text-[26px] font-bold text-slate-900 text-center mb-6">
                {{ currentLang === 'en' ? 'Abstract' : 'บทคัดย่อ' }}
              </h2>

              <div class="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-[1.95] whitespace-pre-line">
                <p
                  v-for="(para, idx) in abstractParagraphs"
                  :key="idx"
                  :class="parsedProjectMeta.abstractBody ? 'indent-6 sm:indent-8 text-justify sm:text-left' : 'text-slate-500'"
                >
                  {{ para }}
                </p>
              </div>
            </div>

            <!-- TAB 2: PICTURE -->
            <div v-else>
              <h2 class="font-heading text-2xl sm:text-[26px] font-bold text-slate-900 text-center mb-6">
                {{ currentLang === 'en' ? 'Picture' : 'รูปภาพ' }}
              </h2>

              <!-- Empty State when user did not upload any pictures -->
              <div
                v-if="galleryImages.length === 0"
                class="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-14 px-6 text-center"
              >
                <div class="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-400 mx-auto mb-3">
                  <ImageIcon class="w-5 h-5" />
                </div>
                <p class="text-sm font-bold text-slate-700">
                  {{ currentLang === 'en' ? 'No pictures available' : 'ไม่มีรูปภาพ' }}
                </p>
                <p class="text-xs text-slate-500 mt-1">
                  {{ currentLang === 'en' ? 'The author has not uploaded any pictures for this project yet.' : 'ผู้จัดทำยังไม่ได้อัปโหลดรูปภาพสำหรับโครงงานนี้' }}
                </p>
              </div>

              <!-- Uploaded Pictures (Masonry so landscape cards never stretch to match portrait height) -->
              <div
                v-else
                :class="[
                  galleryImages.length === 1
                    ? 'max-w-md mx-auto'
                    : 'columns-1 sm:columns-2 gap-4'
                ]"
              >
                <div
                  v-for="(img, idx) in galleryImages"
                  :key="idx"
                  class="break-inside-avoid mb-4 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col"
                >
                  <button
                    type="button"
                    @click="lightboxImage = img"
                    :class="[
                      'group relative w-full bg-slate-100 overflow-hidden cursor-pointer',
                      img.orientation === 'portrait' ? 'aspect-[4/5]' : 'aspect-[16/10]'
                    ]"
                  >
                    <img
                      :src="img.src"
                      :alt="img.alt"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </button>
                  <p
                    v-if="img.caption"
                    class="px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed bg-white border-t border-slate-100"
                  >
                    {{ img.caption }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN (4 cols): Project Cover + Title + Maroon PDF Button -->
          <div class="lg:col-span-4 flex flex-col items-center lg:items-start">
            <div class="w-full max-w-[230px]">
              <h2 class="font-heading text-2xl sm:text-[26px] font-bold text-slate-900 mb-4 text-center lg:text-left">
                {{ currentLang === 'en' ? 'Project' : 'เล่มโครงงาน' }}
              </h2>

              <!-- Realistic Thesis Cover (Always keeps classic hardcover book style) -->
              <div class="group rounded-2xl overflow-hidden shadow-md">
                <ThesisCover :sheet="sheet" size="lg" :force-book-style="true" />
              </div>

              <!-- Project Title Caption Below Cover -->
              <p class="text-xs text-slate-600 font-medium mt-3 leading-snug text-center lg:text-left line-clamp-2">
                {{ sheet.sheet_name }}
              </p>

              <!-- Dark Red/Maroon PDF Button matching Figma -->
              <a
                v-if="sheet.file_url"
                :href="sheet.file_url"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#7A2021] hover:bg-[#611718] text-white font-bold text-sm py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition active:scale-95"
              >
                <span>PDF</span>
                <ArrowUpRight class="w-4 h-4" />
              </a>
              <button
                v-else
                type="button"
                disabled
                class="mt-4 w-full inline-flex items-center justify-center gap-2 bg-slate-200 text-slate-400 font-bold text-sm py-3 px-6 rounded-xl cursor-not-allowed"
              >
                <span>{{ currentLang === 'en' ? 'PDF (Unavailable)' : 'ไม่พบไฟล์ PDF' }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- 16:9 Banner Cropper Modal -->
    <BannerCropperModal
      v-if="showCropperModal && rawBannerDataUrl"
      :image-src="rawBannerDataUrl"
      @crop="onBannerCropped"
      @cancel="showCropperModal = false"
    />

    <!-- Image Lightbox Modal -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="lightboxImage"
        @click="lightboxImage = null"
        class="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      >
        <button
          type="button"
          @click="lightboxImage = null"
          class="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          aria-label="Close image preview"
        >
          <X class="w-5 h-5" />
        </button>

        <img
          :src="lightboxImage.src"
          :alt="lightboxImage.alt"
          @click.stop
          class="max-w-full max-h-[88vh] rounded-2xl shadow-2xl object-contain"
        />
      </div>
    </Transition>

    <!-- Delete Confirmation Modal (Uploader Only) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showDeleteModal && isOwner"
        @click="!isDeletingSheet && (showDeleteModal = false)"
        class="fixed inset-0 z-[130] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <div
          @click.stop
          class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200"
        >
          <div class="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
            <Trash2 class="w-6 h-6" />
          </div>
          <h3 class="font-heading text-lg font-extrabold text-slate-900 mb-1.5">
            {{ currentLang === 'en' ? 'Delete this project?' : 'ยืนยันการลบโครงงาน' }}
          </h3>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
            {{
              currentLang === 'en'
                ? `Are you sure you want to permanently delete "${sheet?.sheet_name || 'this project'}"? This action cannot be undone.`
                : `คุณต้องการลบโครงงาน "${sheet?.sheet_name || ''}" และไฟล์ PDF ออกจากระบบอย่างถาวรใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`
            }}
          </p>
          <div class="flex items-center justify-end gap-2.5">
            <button
              type="button"
              :disabled="isDeletingSheet"
              @click="showDeleteModal = false"
              class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              {{ currentLang === 'en' ? 'Cancel' : 'ยกเลิก' }}
            </button>
            <button
              type="button"
              :disabled="isDeletingSheet"
              @click="handleDeleteProject"
              class="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>{{ isDeletingSheet ? (currentLang === 'en' ? 'Deleting...' : 'กำลังลบ...') : (currentLang === 'en' ? 'Delete' : 'ยืนยันการลบ') }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Edit Project Modal -->
    <EditProjectModal
      :sheet="sheet"
      :is-open="isEditModalOpen"
      :can-delete="isOwner"
      @close="isEditModalOpen = false"
      @saved="handleProjectSaved"
      @request-delete="handleRequestDelete"
    />

    <!-- Manage Collaborators Modal -->
    <ManageCollaboratorsModal
      :is-open="isCollabModalOpen"
      :sheet="sheet"
      @close="isCollabModalOpen = false"
    />
  </div>
</template>
