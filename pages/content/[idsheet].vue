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
  Pencil
} from 'lucide-vue-next'
import { useSheets } from '~/composables/useSheets'
import { useAuth } from '~/composables/useAuth'
import { useLanguage } from '~/composables/useLanguage'
import { sheetService } from '~/services'
import {
  resolveBannerForSheet
} from '~/utils/projectBanners'

const route = useRoute()
const idsheet = computed(() => route.params.idsheet as string)

const { currentSheet: sheet, loading, fetchSheetDetail, updateSheetBanner, deleteSheet } = useSheets()
const { currentUser, checkAuth } = useAuth()
const { currentLang } = useLanguage()

// Active tab matching Figma: 'abstract' | 'picture'
const activeTab = ref<'abstract' | 'picture'>('abstract')
const lightboxImage = ref<{ src: string; alt: string } | null>(null)

// Ownership & Admin check
const isOwner = computed(() => {
  if (!currentUser.value || !sheet.value) return false
  return String(sheet.value.idacc || '') === String(currentUser.value.idacc || '')
})

const canEditSheet = computed(() => {
  if (!currentUser.value || !sheet.value) return false
  const isAdmin = currentUser.value.role?.toLowerCase() === 'admin'
  return isAdmin || isOwner.value
})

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
  const prof = sheet.value?.Professor
  if (prof?.name || prof?.surname) {
    return cleanText(`${prof.name || ''} ${prof.surname || ''}`)
  }
  return currentLang.value === 'en' ? 'Faculty Advisor' : 'คณาจารย์ประจำสาขาวิชา'
})

const buddhistYear = computed(() => {
  if (!sheet.value?.created_at) return '2569'
  const d = new Date(sheet.value.created_at)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
})

const galleryImages = computed(() => {
  const banner = resolveBannerForSheet(sheet.value)
  const featuredImage = banner.isCustom ? banner.imageUrl : '/images/pepstudy.jpg'
  return {
    topLeft: {
      src: '/images/B-Sci-scaled.jpg',
      alt: currentLang.value === 'en' ? 'Faculty of Science and Technology Building' : 'อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร'
    },
    bottomLeft: {
      src: '/images/samo.jpg',
      alt: currentLang.value === 'en' ? 'Student Activities' : 'กิจกรรมนักศึกษาคณะวิทยาศาสตร์และเทคโนโลยี'
    },
    rightTall: {
      src: featuredImage,
      alt: sheet.value?.sheet_name || (currentLang.value === 'en' ? 'Project Featured Image' : 'ภาพประกอบโครงงาน')
    }
  }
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

const onBannerCropped = async (payload: { file: File; previewUrl: string }) => {
  showCropperModal.value = false
  if (!sheet.value?.idsheet || !canEditSheet.value) return

  isSavingBanner.value = true
  try {
    await updateSheetBanner(sheet.value.idsheet, payload.file, null)
    bannerSavedNotice.value = true
    setTimeout(() => {
      bannerSavedNotice.value = false
    }, 3000)
  } catch (err) {
    console.error('Failed to update banner:', err)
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

onMounted(async () => {
  await checkAuth()
  if (idsheet.value) {
    await Promise.all([fetchSheetDetail(idsheet.value), loadFavoriteStatus()])
  }
})

useHead({
  title: computed(() =>
    sheet.value?.sheet_name
      ? `${sheet.value.sheet_name} — RMUTP.SCI`
      : 'รายละเอียดโครงงาน — RMUTP.SCI'
  )
})
</script>

<template>
  <div class="min-h-screen font-sans pb-24 text-slate-100">
    <!-- Loading State -->
    <div v-if="loading" class="bg-[#0e071c]/80 border-b border-purple-500/25 animate-pulse">
      <div class="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div class="lg:col-span-6 space-y-4">
            <div class="h-9 bg-purple-800/40 rounded-xl w-4/5" />
            <div class="h-4 bg-purple-900/40 rounded w-1/3 mt-4" />
            <div class="h-4 bg-purple-900/40 rounded w-1/2 mt-6" />
            <div class="h-4 bg-purple-900/40 rounded w-2/3" />
          </div>
          <div class="lg:col-span-6">
            <div class="aspect-[16/9] bg-purple-800/40 rounded-2xl w-full" />
            <div class="grid grid-cols-2 gap-3 mt-4">
              <div class="h-10 bg-purple-900/40 rounded-xl" />
              <div class="h-10 bg-purple-900/40 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not Found -->
    <div v-else-if="!sheet" class="max-w-4xl mx-auto px-4 py-20 text-center">
      <div class="sci-card rounded-3xl border-dashed py-16 px-6">
        <FileText class="w-10 h-10 text-amber-400/70 mx-auto mb-3" />
        <p class="text-base font-bold text-white">
          {{ currentLang === 'en' ? 'Project not found' : 'ไม่พบข้อมูลโครงงานที่ต้องการ' }}
        </p>
        <NuxtLink
          to="/project"
          class="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-extrabold shadow-[0_0_20px_rgba(245,158,11,0.4)]"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>{{ currentLang === 'en' ? 'Back to Projects' : 'กลับหน้าคลังโครงงาน' }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Main Futuristic Sci-Lab Project Details Layout -->
    <template v-else>
      <!-- ================= 1. TOP HERO SECTION (Cosmic Glass Surface) ================= -->
      <section class="relative bg-gradient-to-b from-[#150a2a]/90 via-[#0e071c]/85 to-[#090414]/80 border-b border-purple-500/30 backdrop-blur-xl">
        <div class="max-w-6xl mx-auto px-4 sm:px-8 pt-6 sm:pt-9">
          <!-- Back Link + Saved Notice -->
          <div class="mb-5 flex items-center justify-between gap-4">
            <NuxtLink
              to="/project"
              class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-950/60 border border-purple-500/30 text-xs font-bold text-purple-200 hover:text-amber-300 hover:border-amber-400/50 transition-all"
            >
              <ArrowLeft class="w-3.5 h-3.5 text-amber-400" />
              <span>{{ currentLang === 'en' ? 'Back to Projects' : 'กลับไปหน้าคลังโครงงาน' }}</span>
            </NuxtLink>

            <div
              v-if="bannerSavedNotice"
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold"
            >
              <CheckCircle2 class="w-3.5 h-3.5 text-emerald-400" />
              <span>{{ currentLang === 'en' ? 'Banner updated' : 'บันทึกแบนเนอร์เรียบร้อยแล้ว' }}</span>
            </div>
          </div>

          <!-- 2-Column Hero Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <!-- LEFT: Title, Authors, Faculty Metadata -->
            <div class="lg:col-span-6 space-y-5">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-mono font-bold">
                <span>SCI.RESEARCH // {{ buddhistYear }}</span>
              </div>

              <h1 class="font-heading text-2xl sm:text-3xl lg:text-[34px] font-black text-white leading-snug tracking-tight drop-shadow-[0_2px_16px_rgba(139,92,246,0.3)]">
                {{ sheet.sheet_name || (currentLang === 'en' ? 'Science and Technology Project' : 'โครงงานวิทยาศาสตร์และเทคโนโลยี') }}
              </h1>

              <!-- Author(s) -->
              <div class="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-sm text-amber-300 font-bold">
                <UserIcon class="w-4 h-4 text-amber-400 shrink-0" />
                <span>{{ authorName }}</span>
              </div>

              <!-- Structured Metadata Card -->
              <div class="p-4 rounded-2xl bg-[#090414]/75 border border-purple-500/25 text-xs sm:text-sm space-y-2 leading-relaxed">
                <p class="flex items-start gap-2">
                  <span class="text-purple-300/70 shrink-0">{{ currentLang === 'en' ? 'Faculty :' : 'คณะ :' }}</span>
                  <span class="text-white font-semibold">
                    {{ currentLang === 'en' ? 'Science and Technology' : 'วิทยาศาสตร์และเทคโนโลยี' }}
                  </span>
                </p>
                <p class="flex items-start gap-2">
                  <span class="text-purple-300/70 shrink-0">{{ currentLang === 'en' ? 'Department :' : 'สาขาวิชา :' }}</span>
                  <span class="text-amber-300 font-semibold">
                    {{ sheet.Major?.major_name || (currentLang === 'en' ? 'Computer Science, RMUTP' : 'วิทยาการคอมพิวเตอร์ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร') }}
                  </span>
                </p>
                <p class="flex items-start gap-2">
                  <span class="text-purple-300/70 shrink-0">{{ currentLang === 'en' ? 'Project Advisor :' : 'ที่ปรึกษาโครงงาน :' }}</span>
                  <span class="text-purple-100 font-semibold">{{ advisorName }}</span>
                </p>
                <p class="flex items-start gap-2">
                  <span class="text-purple-300/70 shrink-0">{{ currentLang === 'en' ? 'Academic Year :' : 'ปีการศึกษา :' }}</span>
                  <span class="text-white font-mono font-bold">{{ buddhistYear }}</span>
                </p>
              </div>
            </div>

            <!-- RIGHT: 16:9 Banner + Action Pills -->
            <div class="lg:col-span-6">
              <input
                ref="bannerInputRef"
                type="file"
                class="hidden"
                accept="image/jpeg,image/png,image/webp"
                @change="onBannerFileSelected"
              />

              <!-- Banner Box with Neon Frame -->
              <div class="relative rounded-2xl overflow-hidden aspect-[16/9] w-full bg-slate-950 shadow-[0_16px_50px_rgba(0,0,0,0.8),0_0_25px_rgba(139,92,246,0.25)] border border-amber-400/40 group">
                <ProjectBanner :sheet="sheet" overlay="none" />

                <button
                  v-if="canEditSheet"
                  type="button"
                  :disabled="isSavingBanner"
                  @click="triggerBannerFileSelect"
                  class="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#090414]/85 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-400/40 backdrop-blur-xl text-xs font-extrabold transition shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <ImageIcon class="w-3.5 h-3.5" />
                  <span>{{ isSavingBanner ? (currentLang === 'en' ? 'Saving...' : 'กำลังบันทึก...') : (currentLang === 'en' ? 'Edit Banner' : 'เปลี่ยนแบนเนอร์') }}</span>
                </button>
              </div>

              <!-- Action Pills Below Banner -->
              <div class="grid grid-cols-2 gap-3 mt-4">
                <button
                  type="button"
                  :disabled="isTogglingFavorite"
                  @click="handleToggleFavorite"
                  :class="[
                    'h-11 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 border',
                    isFavorited
                      ? 'bg-rose-500/20 text-rose-200 border-rose-400/50 shadow-[0_0_20px_rgba(244,63,94,0.25)]'
                      : 'bg-purple-950/70 hover:bg-purple-900/80 text-purple-100 border-purple-500/35 hover:border-amber-400/50'
                  ]"
                >
                  <Heart :class="['w-4 h-4 shrink-0', isFavorited ? 'fill-rose-500 text-rose-500' : 'text-amber-400']" />
                  <span class="truncate">{{ isFavorited ? (currentLang === 'en' ? 'Liked' : 'ถูกใจแล้ว') : (currentLang === 'en' ? 'Like' : 'ถูกใจ') }} ({{ favoriteCount }})</span>
                </button>

                <button
                  type="button"
                  @click="handleShareLink"
                  class="h-11 px-3 rounded-xl bg-purple-950/70 hover:bg-purple-900/80 border border-purple-500/35 hover:border-amber-400/50 text-purple-100 hover:text-amber-300 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Check v-if="copiedLink" class="w-4 h-4 text-emerald-400 shrink-0" />
                  <Share2 v-else class="w-4 h-4 text-amber-400 shrink-0" />
                  <span class="truncate">{{ copiedLink ? (currentLang === 'en' ? 'Copied!' : 'คัดลอกแล้ว') : (currentLang === 'en' ? 'Share' : 'แชร์ลิงก์') }}</span>
                </button>
              </div>

              <button
                v-if="canEditSheet"
                type="button"
                @click="isEditModalOpen = true"
                class="mt-3 w-full h-11 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-400/40 text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Pencil class="w-3.5 h-3.5" />
                <span>{{ currentLang === 'en' ? 'Edit Project' : 'แก้ไขโครงงาน' }}</span>
              </button>

              <p
                v-if="favoriteError"
                class="mt-2.5 text-xs font-semibold text-rose-300 bg-rose-950/80 border border-rose-500/40 rounded-xl px-3 py-2"
              >
                {{ favoriteError }}
              </p>
            </div>
          </div>

          <!-- ================= TABS: Abstract | Picture ================= -->
          <div class="mt-9 flex items-center gap-8">
            <button
              type="button"
              @click="activeTab = 'abstract'"
              :class="[
                'pb-3.5 text-sm font-extrabold transition-colors relative cursor-pointer tracking-wide',
                activeTab === 'abstract'
                  ? 'text-amber-300 border-b-[3px] border-amber-400'
                  : 'text-purple-300/60 hover:text-white border-b-[3px] border-transparent'
              ]"
            >
              Abstract
            </button>

            <button
              type="button"
              @click="activeTab = 'picture'"
              :class="[
                'pb-3.5 text-sm font-extrabold transition-colors relative cursor-pointer tracking-wide',
                activeTab === 'picture'
                  ? 'text-amber-300 border-b-[3px] border-amber-400'
                  : 'text-purple-300/60 hover:text-white border-b-[3px] border-transparent'
              ]"
            >
              Picture
            </button>
          </div>
        </div>
      </section>

      <!-- ================= 2. LOWER CONTENT SECTION: 2 COLUMNS ================= -->
      <section class="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <!-- LEFT COLUMN (8 cols): High-Contrast Readable Glass Container -->
          <div class="lg:col-span-8">
            <!-- TAB 1: ABSTRACT -->
            <div v-if="activeTab === 'abstract'" class="sci-card rounded-3xl p-6 sm:p-9">
              <h2 class="font-heading text-2xl sm:text-[26px] font-black text-amber-300 mb-6 pb-4 border-b border-purple-500/25">
                {{ currentLang === 'en' ? 'Abstract' : 'บทคัดย่อ (Abstract)' }}
              </h2>

              <div class="text-sm sm:text-base text-slate-100/90 leading-[1.95] whitespace-pre-line font-normal">
                {{
                  sheet.description ||
                    (currentLang === 'en'
                      ? 'No abstract description provided for this project. Please open the original PDF document on the right to view the full report.'
                      : 'ไม่มีคำอธิบายบทคัดย่อเพิ่มเติมสำหรับเอกสารโครงงานนี้ สามารถเปิดดูรายละเอียดและเนื้อหาฉบับเต็มได้จากปุ่ม PDF ด้านขวามือ')
                }}
              </div>
            </div>

            <!-- TAB 2: PICTURE -->
            <div v-else class="sci-card rounded-3xl p-6 sm:p-8">
              <h2 class="font-heading text-2xl sm:text-[26px] font-black text-amber-300 mb-6 pb-4 border-b border-purple-500/25">
                Picture Gallery
              </h2>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="flex flex-col gap-4">
                  <button
                    type="button"
                    @click="lightboxImage = galleryImages.topLeft"
                    class="group relative rounded-2xl overflow-hidden aspect-[16/10] w-full bg-slate-950 border border-purple-500/35 hover:border-amber-400 transition cursor-pointer"
                  >
                    <img
                      :src="galleryImages.topLeft.src"
                      :alt="galleryImages.topLeft.alt"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </button>

                  <button
                    type="button"
                    @click="lightboxImage = galleryImages.bottomLeft"
                    class="group relative rounded-2xl overflow-hidden aspect-[16/10] w-full bg-slate-950 border border-purple-500/35 hover:border-amber-400 transition cursor-pointer"
                  >
                    <img
                      :src="galleryImages.bottomLeft.src"
                      :alt="galleryImages.bottomLeft.alt"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </button>
                </div>

                <button
                  type="button"
                  @click="lightboxImage = galleryImages.rightTall"
                  class="group relative rounded-2xl overflow-hidden h-64 sm:h-full min-h-[260px] w-full bg-slate-950 border border-purple-500/35 hover:border-amber-400 transition cursor-pointer"
                >
                  <img
                    :src="galleryImages.rightTall.src"
                    :alt="galleryImages.rightTall.alt"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </button>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN (4 cols): Project Cover + Glowing PDF Button -->
          <div class="lg:col-span-4 flex flex-col items-center lg:items-start">
            <div class="sci-card rounded-3xl p-6 w-full max-w-[280px] flex flex-col items-center">
              <h2 class="font-heading text-xl font-black text-amber-300 mb-4 self-start">
                Project Document
              </h2>

              <!-- Realistic Thesis Cover -->
              <div class="group rounded-2xl overflow-hidden shadow-[0_12px_35px_rgba(0,0,0,0.8)] border border-purple-500/30 w-full">
                <ThesisCover :sheet="sheet" size="lg" />
              </div>

              <!-- Project Title Caption Below Cover -->
              <p class="text-xs text-purple-100/85 font-semibold mt-3.5 leading-snug text-center line-clamp-2">
                {{ sheet.sheet_name }}
              </p>

              <!-- Glowing Gold PDF Launch Button -->
              <a
                v-if="sheet.file_url"
                :href="sheet.file_url"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-4 w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-slate-950 font-extrabold text-sm py-3.5 px-6 rounded-xl shadow-[0_0_24px_rgba(245,158,11,0.45)] transition active:scale-95"
              >
                <FileText class="w-4 h-4" />
                <span>เปิดอ่านไฟล์ PDF</span>
                <ArrowUpRight class="w-4 h-4" />
              </a>
              <button
                v-else
                type="button"
                disabled
                class="mt-4 w-full inline-flex items-center justify-center gap-2 bg-purple-950/60 border border-purple-500/25 text-purple-300/50 font-bold text-sm py-3 px-6 rounded-xl cursor-not-allowed"
              >
                <span>PDF (Unavailable)</span>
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
        class="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      >
        <button
          type="button"
          @click="lightboxImage = null"
          class="absolute top-5 right-5 w-10 h-10 rounded-full bg-purple-950/80 border border-amber-400/40 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
          aria-label="Close image preview"
        >
          <X class="w-5 h-5" />
        </button>

        <img
          :src="lightboxImage.src"
          :alt="lightboxImage.alt"
          @click.stop
          class="max-w-full max-h-[88vh] rounded-2xl shadow-2xl border border-purple-500/30 object-contain"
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
        class="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        <div
          @click.stop
          class="sci-card rounded-3xl max-w-md w-full p-6 sm:p-7"
        >
          <div class="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mb-4">
            <Trash2 class="w-6 h-6" />
          </div>
          <h3 class="font-heading text-lg font-extrabold text-white mb-1.5">
            {{ currentLang === 'en' ? 'Delete this project?' : 'ยืนยันการลบโครงงาน' }}
          </h3>
          <p class="text-xs sm:text-sm text-purple-200/80 leading-relaxed mb-6">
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
              class="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-950/80 border border-purple-500/35 hover:bg-purple-900 text-purple-200 transition cursor-pointer disabled:opacity-50"
            >
              {{ currentLang === 'en' ? 'Cancel' : 'ยกเลิก' }}
            </button>
            <button
              type="button"
              :disabled="isDeletingSheet"
              @click="handleDeleteProject"
              class="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition shadow-lg cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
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
  </div>
</template>
