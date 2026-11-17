<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ArrowLeft,
  FileText,
  GraduationCap,
  User as UserIcon,
  Calendar,
  FolderKanban,
  ExternalLink,
  BookOpen,
  Image as ImageIcon,
  Upload,
  Sparkles,
  CheckCircle2,
  X,
  Heart
} from 'lucide-vue-next'
import { useSheets } from '~/composables/useSheets'
import { useAuth } from '~/composables/useAuth'
import { sheetService } from '~/services'
import {
  DEFAULT_BANNER_PRESETS,
  BANNER_RECOMMENDED_WIDTH,
  BANNER_RECOMMENDED_HEIGHT,
  resolveBannerForSheet
} from '~/utils/projectBanners'

const route = useRoute()
const idsheet = computed(() => route.params.idsheet as string)

const { currentSheet: sheet, loading, fetchSheetDetail, updateSheetBanner } = useSheets()
const { currentUser, checkAuth } = useAuth()

// Ownership & Admin check for banner editing
const canEditSheet = computed(() => {
  if (!currentUser.value || !sheet.value) return false
  const isAdmin = currentUser.value.role?.toLowerCase() === 'admin'
  const isOwner = String(sheet.value.idacc || '') === String(currentUser.value.idacc || '')
  return isAdmin || isOwner
})

// Favorite state
const isFavorited = ref(false)
const favoriteCount = ref(0)
const isTogglingFavorite = ref(false)

// Banner editor state on detail page
const showBannerPanel = ref(false)
const bannerInputRef = ref<HTMLInputElement | null>(null)
const rawBannerDataUrl = ref('')
const showCropperModal = ref(false)
const isSavingBanner = ref(false)
const bannerSavedNotice = ref(false)

const cleanText = (str?: string | null): string => {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

const authorName = computed(() => {
  const acc = sheet.value?.Account
  if (acc?.name || acc?.surname) {
    return cleanText(`${acc.name || ''} ${acc.surname || ''}`)
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
})

const advisorName = computed(() => {
  const prof = sheet.value?.Professor
  if (prof?.name || prof?.surname) {
    return cleanText(`${prof.name || ''} ${prof.surname || ''}`)
  }
  return 'คณาจารย์ประจำสาขาวิชา'
})

const buddhistYear = computed(() => {
  if (!sheet.value?.created_at) return '2569'
  const d = new Date(sheet.value.created_at)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
})

const currentBannerInfo = computed(() => resolveBannerForSheet(sheet.value))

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
    showBannerPanel.value = false
    setTimeout(() => {
      bannerSavedNotice.value = false
    }, 3000)
  } catch (err) {
    console.error('Failed to update banner:', err)
  } finally {
    isSavingBanner.value = false
  }
}

const applyPresetBanner = async (presetId: string | null) => {
  if (!sheet.value?.idsheet || !canEditSheet.value) return
  isSavingBanner.value = true
  try {
    await updateSheetBanner(sheet.value.idsheet, null, presetId)
    bannerSavedNotice.value = true
    showBannerPanel.value = false
    setTimeout(() => {
      bannerSavedNotice.value = false
    }, 3000)
  } catch (err) {
    console.error('Failed to apply preset banner:', err)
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

  isTogglingFavorite.value = true
  try {
    const res = await sheetService.toggleFavorite(sheet.value.idsheet, currentUser.value.idacc)
    isFavorited.value = res.isFavorited
    favoriteCount.value = res.count
  } catch (err) {
    console.error('Failed to toggle favorite:', err)
  } finally {
    isTogglingFavorite.value = false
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
  <div class="min-h-screen bg-[#FAFAF9] font-sans pb-24 text-slate-900">
    <main class="max-w-5xl mx-auto pt-10 sm:pt-14 px-4 sm:px-6">
      <!-- Back Navigation -->
      <div class="mb-6 flex items-center justify-between gap-4">
        <NuxtLink
          to="/project"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-amber-600 transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>กลับไปหน้าคลังโครงงาน</span>
        </NuxtLink>

        <div
          v-if="bannerSavedNotice"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold shadow-xs"
        >
          <CheckCircle2 class="w-4 h-4 text-emerald-500" />
          <span>บันทึกภาพแบนเนอร์โปรเจกต์เรียบร้อยแล้ว</span>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="bg-white rounded-[28px] border border-slate-200/80 overflow-hidden shadow-sm animate-pulse">
        <div class="h-64 sm:h-80 bg-slate-200/80 w-full" />
        <div class="p-8 sm:p-10 space-y-4">
          <div class="h-5 bg-slate-200 rounded-full w-32" />
          <div class="h-8 bg-slate-200 rounded-xl w-3/4" />
          <div class="h-24 bg-slate-100 rounded-2xl w-full mt-4" />
        </div>
      </div>

      <!-- Not Found -->
      <div
        v-else-if="!sheet"
        class="bg-white rounded-[28px] border border-dashed border-slate-200 py-20 px-6 text-center"
      >
        <FileText class="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p class="text-base font-bold text-slate-700">ไม่พบข้อมูลโครงงานที่ต้องการ</p>
        <NuxtLink
          to="/project"
          class="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
        >
          กลับหน้าคลังโครงงาน
        </NuxtLink>
      </div>

      <!-- Project Detail Card with Widescreen Banner Header -->
      <div
        v-else
        class="bg-white rounded-[28px] border border-slate-200/85 overflow-hidden shadow-[0_12px_40px_rgba(15,23,42,0.05)]"
      >
        <!-- ================= WIDESCREEN BANNER HERO HEADER ================= -->
        <div class="relative h-64 sm:h-80 md:h-[360px] w-full overflow-hidden bg-slate-900 flex flex-col justify-between p-6 sm:p-10">
          <!-- Full-bleed ProjectBanner -->
          <div class="absolute inset-0">
            <ProjectBanner :sheet="sheet" overlay="hero" />
          </div>

          <!-- Hidden File Input for Banner Upload -->
          <input
            ref="bannerInputRef"
            type="file"
            class="hidden"
            accept="image/jpeg,image/png,image/webp"
            @change="onBannerFileSelected"
          />

          <!-- Top Bar inside Banner: Badges + Change Banner Button -->
          <div class="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 text-amber-300 border border-white/15 backdrop-blur-md text-xs font-bold">
                <BookOpen class="w-3.5 h-3.5 text-amber-400" />
                <span>{{ sheet.Subject?.subject_name || 'โครงงานวิทยาศาสตร์ฯ' }}</span>
              </span>

              <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 text-white border border-white/20 backdrop-blur-md text-xs font-mono font-bold">
                <Calendar class="w-3.5 h-3.5 text-amber-300" />
                <span>ปีการศึกษา {{ buddhistYear }}</span>
              </span>
            </div>

            <!-- Customize Banner Trigger Button (Only Owner or Admin) -->
            <button
              v-if="canEditSheet"
              type="button"
              @click="showBannerPanel = !showBannerPanel"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/65 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 hover:border-amber-400 backdrop-blur-md text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <ImageIcon class="w-3.5 h-3.5" />
              <span>{{ showBannerPanel ? 'ปิดแถบตั้งค่าแบนเนอร์' : 'เปลี่ยนภาพแบนเนอร์' }}</span>
            </button>
          </div>

          <!-- Bottom Title Overlay inside Banner -->
          <div class="relative z-10 max-w-3xl">
            <div class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80 mb-2">
              <Sparkles class="w-3.5 h-3.5 text-amber-400" />
              <span>
                {{
                  currentBannerInfo.isCustom
                    ? 'ภาพแบนเนอร์ที่ผู้อัปโหลดกำหนดเอง (Custom Banner)'
                    : `ภาพแบนเนอร์มาตรฐาน: ${currentBannerInfo.preset.name}`
                }}
              </span>
            </div>
            <h1 class="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {{ sheet.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
            </h1>
          </div>
        </div>

        <!-- ================= COLLAPSIBLE BANNER CUSTOMIZER BAR ================= -->
        <div
          v-if="showBannerPanel && canEditSheet"
          class="bg-slate-900 text-white px-6 sm:px-10 py-6 border-b border-slate-800 space-y-4"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                <ImageIcon class="w-4 h-4 text-amber-400" />
                <span>ปรับแต่งภาพแบนเนอร์พื้นหลังโปรเจกต์ ({{ BANNER_RECOMMENDED_WIDTH }} × {{ BANNER_RECOMMENDED_HEIGHT }} px)</span>
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">
                อัปโหลดภาพแบนเนอร์ขนาด 16:9 ของโปรเจกต์ หรือเลือกจากภาพแบนเนอร์เริ่มต้น (Default) ของคณะวิทยาศาสตร์ฯ
              </p>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="isSavingBanner"
                @click="triggerBannerFileSelect"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
              >
                <Upload class="w-3.5 h-3.5" />
                <span>อัปโหลดรูปแบนเนอร์ใหม่ ({{ BANNER_RECOMMENDED_WIDTH }}×{{ BANNER_RECOMMENDED_HEIGHT }})</span>
              </button>

              <button
                type="button"
                @click="showBannerPanel = false"
                class="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition cursor-pointer"
              >
                <X class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Default Presets Row -->
          <div>
            <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              หรือเลือกภาพแบนเนอร์มาตรฐาน (Default Banner):
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                v-for="preset in DEFAULT_BANNER_PRESETS"
                :key="preset.id"
                type="button"
                :disabled="isSavingBanner"
                @click="applyPresetBanner(preset.id)"
                class="group relative rounded-xl overflow-hidden aspect-[16/9] border border-white/15 hover:border-amber-400 transition text-left cursor-pointer"
              >
                <img :src="preset.image" :alt="preset.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div class="absolute inset-0" :style="{ background: preset.tintGradient }" />
                <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                <span class="absolute bottom-1.5 left-2 right-2 text-[10px] font-bold text-white truncate">
                  {{ preset.name }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- ================= PROJECT METADATA & CONTENT BODY ================= -->
        <div class="p-6 sm:p-10">
          <!-- Metadata Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <!-- Author -->
            <div class="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 flex items-center gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                <UserIcon class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-bold text-slate-400 uppercase">ผู้จัดทำโครงงาน</p>
                <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">{{ authorName }}</p>
              </div>
            </div>

            <!-- Advisor -->
            <div class="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 flex items-center gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-purple-100/80 text-[#582C83] flex items-center justify-center shrink-0">
                <GraduationCap class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-bold text-slate-400 uppercase">อาจารย์ที่ปรึกษา</p>
                <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">{{ advisorName }}</p>
              </div>
            </div>

            <!-- Major -->
            <div class="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 flex items-center gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
                <FolderKanban class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-bold text-slate-400 uppercase">สาขาวิชา</p>
                <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">
                  {{ sheet.Major?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Abstract / Description -->
          <div class="mb-8">
            <h2 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              รายละเอียด / บทคัดย่อโครงงาน
            </h2>
            <div class="bg-slate-50/60 border border-slate-200/70 rounded-2xl p-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {{ sheet.description || 'ไม่มีคำอธิบายเพิ่มเติมสำหรับเอกสารโครงงานนี้ สามารถเปิดดูรายละเอียดและเนื้อหาฉบับเต็มได้จากไฟล์เอกสาร PDF ต้นฉบับด้านล่าง' }}
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-3">
              <a
                :href="sheet.file_url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition shadow-sm hover:shadow-md active:scale-95"
              >
                <FileText class="w-4 h-4" />
                <span>เปิดอ่านไฟล์ PDF ต้นฉบับ</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                :disabled="isTogglingFavorite"
                @click="handleToggleFavorite"
                :class="[
                  'inline-flex items-center gap-2 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-xl border transition active:scale-95 cursor-pointer disabled:opacity-50',
                  isFavorited
                    ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-rose-300 hover:text-rose-600'
                ]"
              >
                <Heart :class="['w-4 h-4', isFavorited ? 'fill-rose-500 text-rose-500' : '']" />
                <span>{{ isFavorited ? 'ถูกใจแล้ว' : 'ถูกใจ' }}</span>
                <span class="font-mono text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {{ favoriteCount }}
                </span>
              </button>

              <NuxtLink
                to="/project"
                class="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-xl transition"
              >
                <span>ดูโครงงานอื่นในคลัง</span>
              </NuxtLink>
            </div>

            <button
              v-if="canEditSheet"
              type="button"
              @click="showBannerPanel = !showBannerPanel"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-amber-600 transition cursor-pointer"
            >
              <ImageIcon class="w-4 h-4" />
              <span>ตั้งค่าภาพแบนเนอร์โปรเจกต์</span>
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- 16:9 Banner Cropper Modal -->
    <BannerCropperModal
      v-if="showCropperModal && rawBannerDataUrl"
      :image-src="rawBannerDataUrl"
      @crop="onBannerCropped"
      @cancel="showCropperModal = false"
    />
  </div>
</template>
