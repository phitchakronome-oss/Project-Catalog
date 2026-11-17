<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Crop,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  GraduationCap,
  FolderKanban,
  User as UserIcon,
  Trash2,
  Eye,
  ArrowLeft,
  Star,
  ArrowRight
} from 'lucide-vue-next'
import { useAcademic } from '~/composables/useAcademic'
import { useSheets } from '~/composables/useSheets'
import { useAuth } from '~/composables/useAuth'
import {
  DEFAULT_BANNER_PRESETS,
  BANNER_RECOMMENDED_WIDTH,
  BANNER_RECOMMENDED_HEIGHT,
  BANNER_ASPECT_LABEL
} from '~/utils/projectBanners'
import type { Subject, Major } from '~/model'

interface FormProf {
  id: number | string
  name: string
}

const fileInputRef = ref<HTMLInputElement | null>(null)
const bannerInputRef = ref<HTMLInputElement | null>(null)

const { fetchSubjects, fetchMajorsAndYears, fetchProfessorsBySubject } = useAcademic()
const { uploadAndCreateSheet } = useSheets()
const { currentUser, checkAuth } = useAuth()

const subjects = ref<Subject[]>([])
const professors = ref<FormProf[]>([])
const majors = ref<Major[]>([])

// PDF File State
const selectedFile = ref<File | null>(null)

// Banner State
const bannerMode = ref<'auto' | 'preset' | 'custom'>('auto')
const selectedPresetId = ref<string>(DEFAULT_BANNER_PRESETS[0]?.id || 'preset:sci-building')
const rawBannerDataUrl = ref<string>('')
const showCropperModal = ref<boolean>(false)
const croppedBannerFile = ref<File | null>(null)
const croppedBannerPreviewUrl = ref<string>('')

const isUploading = ref<boolean>(false)
const uploadStatus = ref<'success' | 'error' | null>(null)
const errorMsg = ref<string>('')
const currentUserName = ref<string>('นักศึกษาคณะวิทยาศาสตร์ฯ')

const formData = ref({
  sheet_name: '',
  description: '',
  idsubject: '',
  idprofessor: '',
  idmajor: ''
})

const fetchData = async () => {
  try {
    const [subData, { majors: majData }] = await Promise.all([
      fetchSubjects(),
      fetchMajorsAndYears()
    ])
    subjects.value = subData
    majors.value = majData
  } catch (err) {
    console.error('Fetch error:', err)
  }
}

onMounted(async () => {
  if (import.meta.client) {
    const user = await checkAuth()
    const idacc = user?.idacc || sessionStorage.getItem('idacc') || localStorage.getItem('idacc')
    if (!idacc) {
      navigateTo('/login?redirect=/Allearn_uploadui')
      return
    }
    const fullName = user
      ? `${user.name || ''} ${user.surname || ''}`.trim()
      : sessionStorage.getItem('name') || localStorage.getItem('name') || ''
    if (fullName) {
      currentUserName.value = fullName
    }
    fetchData()
  }
})

watch(
  () => formData.value.idsubject,
  async (newSub) => {
    if (!newSub) {
      professors.value = []
      formData.value.idprofessor = ''
      return
    }

    try {
      const data = await fetchProfessorsBySubject(newSub)
      professors.value = data
    } catch (err) {
      console.error(err)
    }
  }
)

const onFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0]
    uploadStatus.value = null
  }
}

const triggerBannerSelect = () => {
  if (isUploading.value) return
  bannerInputRef.value?.click()
}

const onBannerFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    errorMsg.value = 'กรุณาเลือกไฟล์รูปภาพ (.jpg, .png, .webp)'
    uploadStatus.value = 'error'
    return
  }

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

const onBannerCropped = (payload: { file: File; previewUrl: string }) => {
  croppedBannerFile.value = payload.file
  croppedBannerPreviewUrl.value = payload.previewUrl
  bannerMode.value = 'custom'
  showCropperModal.value = false
  uploadStatus.value = null
}

const clearCustomBanner = () => {
  croppedBannerFile.value = null
  croppedBannerPreviewUrl.value = ''
  rawBannerDataUrl.value = ''
  bannerMode.value = 'auto'
}

const selectPreset = (presetId: string) => {
  selectedPresetId.value = presetId
  bannerMode.value = 'preset'
}

// Computed labels for live preview
const selectedSubjectName = computed(() => {
  const found = subjects.value.find((s) => String(s.idsubject) === String(formData.value.idsubject))
  return found?.subject_name || 'รายวิชาโครงงานวิทยาศาสตร์ฯ'
})

const selectedMajorName = computed(() => {
  const found = majors.value.find((m) => String(m.idmajor) === String(formData.value.idmajor))
  return found?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี'
})

const selectedProfessorName = computed(() => {
  const found = professors.value.find((p) => String(p.id) === String(formData.value.idprofessor))
  return found?.name || 'คณาจารย์ที่ปรึกษาโครงงาน'
})

// Preview sheet object passed to <ProjectBanner />
const previewSheet = computed(() => {
  let coverValue: string | null = null
  if (bannerMode.value === 'custom' && croppedBannerPreviewUrl.value) {
    coverValue = croppedBannerPreviewUrl.value
  } else if (bannerMode.value === 'preset' && selectedPresetId.value) {
    coverValue = selectedPresetId.value
  } else {
    coverValue = null // Automatic default fallback
  }

  return {
    sheet_name: formData.value.sheet_name.trim() || 'ชื่อโครงงานหรือผลงานวิจัยของคุณ',
    sheet_cover: coverValue,
    Subject: { subject_name: selectedSubjectName.value },
    Major: { major_name: selectedMajorName.value }
  }
})

const handleUpload = async () => {
  uploadStatus.value = null
  errorMsg.value = ''

  if (!import.meta.client) return
  const idacc = currentUser.value?.idacc || sessionStorage.getItem('idacc') || localStorage.getItem('idacc')

  if (!idacc) {
    errorMsg.value = 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง'
    uploadStatus.value = 'error'
    return
  }

  if (!selectedFile.value) {
    errorMsg.value = 'กรุณาเลือกไฟล์เอกสารโครงงาน (PDF)'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.sheet_name.trim()) {
    errorMsg.value = 'กรุณากรอกชื่อโครงงาน / ชื่อผลงาน'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.idmajor) {
    errorMsg.value = 'กรุณาเลือกสาขาวิชา'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.idsubject) {
    errorMsg.value = 'กรุณาเลือกรายวิชา'
    uploadStatus.value = 'error'
    return
  }

  isUploading.value = true

  try {
    await uploadAndCreateSheet({
      sheet_name: formData.value.sheet_name.trim(),
      description: formData.value.description.trim() || undefined,
      idsubject: formData.value.idsubject,
      idprofessor: formData.value.idprofessor || null,
      idmajor: formData.value.idmajor,
      idacc: idacc,
      file: selectedFile.value,
      bannerFile: bannerMode.value === 'custom' ? croppedBannerFile.value : null,
      sheet_cover: bannerMode.value === 'preset' ? selectedPresetId.value : null
    })

    uploadStatus.value = 'success'

    setTimeout(() => {
      navigateTo('/project')
    }, 1400)
  } catch (err: any) {
    console.error('Upload error:', err)
    errorMsg.value = err.message || 'เกิดข้อผิดพลาดในการอัปโหลดโครงงาน'
    uploadStatus.value = 'error'
  } finally {
    isUploading.value = false
  }
}

useHead({
  title: 'อัปโหลดโครงงานและแบนเนอร์ — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen bg-[#FAFAF9] text-slate-900 font-sans pb-24">
    <main class="max-w-7xl mx-auto pt-8 sm:pt-12 px-4 sm:px-6">
      <!-- Top Back Navigation & Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <NuxtLink
            to="/project"
            class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-amber-600 transition-colors mb-3"
          >
            <ArrowLeft class="w-4 h-4" />
            <span>กลับไปหน้าคลังโครงงาน</span>
          </NuxtLink>

          <div class="flex items-center gap-2.5">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
              <Sparkles class="w-3.5 h-3.5 text-amber-500" />
              <span>PROJECT SUBMISSION</span>
            </span>
            <span class="text-xs text-slate-400 font-medium">
              คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
            </span>
          </div>

          <h1 class="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
            อัปโหลดโครงงานและตั้งค่าภาพแบนเนอร์
          </h1>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">
            อัปโหลดไฟล์เล่มโครงงาน (PDF) พร้อมกำหนดภาพแบนเนอร์พื้นหลังขนาดมาตรฐาน {{ BANNER_ASPECT_LABEL }} หรือเลือกใช้ภาพแบนเนอร์เริ่มต้นของคณะ
          </p>
        </div>
      </div>

      <!-- Status Alerts -->
      <div
        v-if="uploadStatus === 'success'"
        class="mb-6 p-4 sm:p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3.5 shadow-sm"
      >
        <div class="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <p class="font-bold text-emerald-900 text-sm sm:text-base">อัปโหลดโครงงานและบันทึกแบนเนอร์สำเร็จ!</p>
          <p class="text-xs text-emerald-700 mt-0.5">กำลังพาคุณไปยังหน้าคลังโครงงาน...</p>
        </div>
      </div>

      <div
        v-if="uploadStatus === 'error'"
        class="mb-6 p-4 sm:p-5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3.5 shadow-sm"
      >
        <div class="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center shrink-0">
          <AlertCircle class="w-5 h-5" />
        </div>
        <div>
          <p class="font-bold text-red-900 text-sm sm:text-base">ไม่สามารถอัปโหลดได้</p>
          <p class="text-xs text-red-700 mt-0.5">{{ errorMsg }}</p>
        </div>
      </div>

      <!-- Main 2-Column Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- ================= LEFT COLUMN: FORM & BANNER CONFIG (7 COLS) ================= -->
        <div class="lg:col-span-7 space-y-6">
          <!-- SECTION 1: BANNER BACKGROUND UPLOAD & DEFAULT PICKER -->
          <section class="bg-white rounded-[28px] border border-slate-200/85 p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.035)]">
            <div class="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center">
                    <ImageIcon class="w-4 h-4" />
                  </div>
                  <h2 class="font-heading text-lg sm:text-xl font-extrabold text-slate-900">
                    1. ภาพแบนเนอร์พื้นหลังโปรเจกต์ (Project Banner)
                  </h2>
                </div>
                <p class="text-xs text-slate-500 mt-1">
                  ใช้แสดงเป็นภาพพื้นหลังของการ์ดโครงงาน หากไม่อัปโหลดรูป ระบบจะใช้ภาพแบนเนอร์มาตรฐาน (Default) ให้อัตโนมัติ
                </p>
              </div>

              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-mono font-bold">
                <Crop class="w-3.5 h-3.5 text-amber-500" />
                <span>ขนาดที่กำหนด: {{ BANNER_RECOMMENDED_WIDTH }} × {{ BANNER_RECOMMENDED_HEIGHT }} px (16:9)</span>
              </span>
            </div>

            <!-- Hidden Image Input -->
            <input
              ref="bannerInputRef"
              type="file"
              class="hidden"
              accept="image/jpeg,image/png,image/webp"
              @change="onBannerFileSelected"
            />

            <!-- Banner Mode Tabs -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 bg-slate-100/90 rounded-2xl mb-5">
              <button
                type="button"
                @click="bannerMode = 'auto'"
                :class="[
                  'py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                  bannerMode === 'auto'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                ]"
              >
                <Sparkles class="w-3.5 h-3.5 text-amber-500" />
                <span>ภาพเริ่มต้นอัตโนมัติ (Default)</span>
              </button>

              <button
                type="button"
                @click="bannerMode = 'preset'"
                :class="[
                  'py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                  bannerMode === 'preset'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                ]"
              >
                <ImageIcon class="w-3.5 h-3.5 text-purple-600" />
                <span>เลือกธีมแบนเนอร์คณะ</span>
              </button>

              <button
                type="button"
                @click="croppedBannerPreviewUrl ? (bannerMode = 'custom') : triggerBannerSelect()"
                :class="[
                  'py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                  bannerMode === 'custom'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                ]"
              >
                <Upload class="w-3.5 h-3.5 text-emerald-600" />
                <span>อัปโหลดรูปแบนเนอร์เอง</span>
              </button>
            </div>

            <!-- Mode A: Auto Default Banner Info -->
            <div
              v-if="bannerMode === 'auto'"
              class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div class="flex items-center gap-3.5">
                <div class="w-16 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-200 relative">
                  <ProjectBanner :sheet="previewSheet" overlay="subtle" />
                </div>
                <div>
                  <p class="text-xs sm:text-sm font-bold text-slate-800">
                    ใช้ภาพแบนเนอร์เริ่มต้นของระบบ (Default Banner)
                  </p>
                  <p class="text-[11px] text-slate-500 mt-0.5">
                    เหมาะสำหรับผู้ที่ยังไม่มีไฟล์รูปภาพ ระบบจะจัดสรรภาพแบนเนอร์คณะวิทย์ฯ ให้โดยอัตโนมัติ หรือคุณสามารถคลิกอัปโหลดภาพของคุณเองได้ตลอดเวลา
                  </p>
                </div>
              </div>

              <button
                type="button"
                @click="triggerBannerSelect"
                class="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-amber-500 text-white hover:text-slate-950 text-xs font-bold transition cursor-pointer"
              >
                <Upload class="w-3.5 h-3.5" />
                <span>อัปโหลดภาพเอง</span>
              </button>
            </div>

            <!-- Mode B: Choose from Default Presets -->
            <div v-else-if="bannerMode === 'preset'" class="space-y-3">
              <p class="text-xs font-bold text-slate-600">
                เลือกภาพแบนเนอร์มาตรฐานของคณะวิทยาศาสตร์ฯ (สำหรับผู้ที่ไม่ได้อัปโหลดภาพเอง):
              </p>
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <button
                  v-for="preset in DEFAULT_BANNER_PRESETS"
                  :key="preset.id"
                  type="button"
                  @click="selectPreset(preset.id)"
                  :class="[
                    'group relative rounded-xl overflow-hidden aspect-[16/10] border-2 transition-all text-left cursor-pointer',
                    selectedPresetId === preset.id
                      ? 'border-amber-500 ring-2 ring-amber-400/40 scale-[1.02]'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  ]"
                >
                  <img :src="preset.image" :alt="preset.name" class="w-full h-full object-cover" />
                  <div class="absolute inset-0" :style="{ background: preset.tintGradient }" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                  <div class="absolute bottom-1.5 left-2 right-2">
                    <p class="text-[10px] font-bold text-white truncate leading-tight">
                      {{ preset.name }}
                    </p>
                  </div>
                  <div
                    v-if="selectedPresetId === preset.id"
                    class="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>
            </div>

            <!-- Mode C: Custom Banner Upload & Crop -->
            <div v-else class="space-y-3">
              <div
                v-if="croppedBannerPreviewUrl"
                class="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div class="flex items-center gap-3.5 min-w-0">
                  <img
                    :src="croppedBannerPreviewUrl"
                    alt="Cropped Banner Preview"
                    class="w-24 aspect-[1200/630] rounded-xl object-cover border border-emerald-300 shadow-sm shrink-0"
                  />
                  <div class="min-w-0">
                    <span class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 class="w-3 h-3" />
                      <span>ครอบตัดขนาด {{ BANNER_RECOMMENDED_WIDTH }} × {{ BANNER_RECOMMENDED_HEIGHT }} px เรียบร้อย</span>
                    </span>
                    <p class="text-xs font-bold text-slate-800 truncate mt-1">
                      {{ croppedBannerFile?.name || 'project-banner.jpg' }}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    @click="rawBannerDataUrl ? (showCropperModal = true) : triggerBannerSelect()"
                    class="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Crop class="w-3.5 h-3.5 text-amber-500" />
                    <span>จัดกรอบใหม่</span>
                  </button>
                  <button
                    type="button"
                    @click="triggerBannerSelect"
                    class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-amber-500 text-white hover:text-slate-950 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Upload class="w-3.5 h-3.5" />
                    <span>เปลี่ยนรูป</span>
                  </button>
                  <button
                    type="button"
                    @click="clearCustomBanner"
                    class="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition cursor-pointer"
                    title="ลบรูปที่อัปโหลดและกลับไปใช้ Default Banner"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                v-else
                @click="triggerBannerSelect"
                class="border-2 border-dashed border-amber-300 hover:border-amber-500 bg-amber-50/30 hover:bg-amber-50/60 rounded-2xl p-6 text-center transition cursor-pointer"
              >
                <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                  <Upload class="w-6 h-6" />
                </div>
                <p class="text-sm font-bold text-slate-800">
                  คลิกเพื่อเลือกรูปภาพแบนเนอร์ของคุณ
                </p>
                <p class="text-xs text-slate-500 mt-1">
                  ระบบจะเปิดเครื่องมือจัดกรอบภาพให้เป็นขนาดมาตรฐาน <strong class="text-slate-700">{{ BANNER_RECOMMENDED_WIDTH }} × {{ BANNER_RECOMMENDED_HEIGHT }} px (16:9)</strong> โดยอัตโนมัติ
                </p>
              </div>
            </div>
          </section>

          <!-- SECTION 2: PROJECT DETAILS & PDF UPLOAD -->
          <section class="bg-white rounded-[28px] border border-slate-200/85 p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.035)] space-y-5">
            <div class="flex items-center gap-2 mb-1">
              <div class="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200/70 text-[#582C83] flex items-center justify-center">
                <FileText class="w-4 h-4" />
              </div>
              <h2 class="font-heading text-lg sm:text-xl font-extrabold text-slate-900">
                2. ข้อมูลโครงงานและไฟล์เอกสาร PDF
              </h2>
            </div>

            <!-- PDF Dropzone -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">
                ไฟล์เอกสารโครงงาน (PDF) <span class="text-red-500">*</span>
              </label>
              <div
                @click="!isUploading && fileInputRef?.click()"
                :class="[
                  'w-full rounded-2xl border-2 border-dashed p-5 flex items-center justify-between gap-4 transition-all',
                  isUploading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
                  selectedFile
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-300 hover:border-amber-400 bg-slate-50/60 hover:bg-amber-50/20'
                ]"
              >
                <input
                  ref="fileInputRef"
                  type="file"
                  class="hidden"
                  accept=".pdf"
                  @change="onFileSelected"
                />

                <div class="flex items-center gap-3.5 min-w-0">
                  <div
                    :class="[
                      'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0',
                      selectedFile ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-200 text-amber-500 shadow-sm'
                    ]"
                  >
                    <CheckCircle2 v-if="selectedFile" class="w-6 h-6" />
                    <FileText v-else class="w-6 h-6" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">
                      {{ selectedFile ? selectedFile.name : 'คลิกเพื่อเลือกไฟล์เล่มโครงงานหรือเอกสารสรุป (.PDF)' }}
                    </p>
                    <p class="text-[11px] text-slate-500 mt-0.5">
                      {{
                        selectedFile
                          ? `ขนาดไฟล์ ${(selectedFile.size / 1024 / 1024).toFixed(2)} MB • พร้อมอัปโหลด`
                          : 'รองรับไฟล์เอกสาร .PDF สำหรับเปิดอ่านในคลังโครงงาน'
                      }}
                    </p>
                  </div>
                </div>

                <span class="shrink-0 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-xs">
                  {{ selectedFile ? 'เปลี่ยนไฟล์' : 'เลือกไฟล์ PDF' }}
                </span>
              </div>
            </div>

            <!-- Project Name -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">
                ชื่อโครงงาน / ชื่อผลงานวิจัย <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.sheet_name"
                type="text"
                placeholder="เช่น ระบบตรวจจับความง่วงนอนด้วย AI Edge Computing..."
                class="w-full px-4 py-3.5 rounded-xl bg-slate-50/80 border border-slate-200/90 focus:bg-white focus:border-amber-400 focus:ring-3 focus:ring-amber-400/15 outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400 transition"
                :disabled="isUploading"
              />
            </div>

            <!-- Academic Selectors -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <!-- Major -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-2">
                  สาขาวิชา <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="formData.idmajor"
                  class="w-full px-3.5 py-3 rounded-xl bg-slate-50/80 border border-slate-200/90 focus:bg-white focus:border-amber-400 outline-none text-xs sm:text-sm font-semibold text-slate-700"
                  :disabled="isUploading"
                >
                  <option value="">เลือกสาขาวิชา</option>
                  <option
                    v-for="m in majors"
                    :key="m.idmajor"
                    :value="m.idmajor"
                  >
                    {{ m.major_name }}
                  </option>
                </select>
              </div>

              <!-- Subject -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-2">
                  รายวิชา <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="formData.idsubject"
                  class="w-full px-3.5 py-3 rounded-xl bg-slate-50/80 border border-slate-200/90 focus:bg-white focus:border-amber-400 outline-none text-xs sm:text-sm font-semibold text-slate-700"
                  :disabled="isUploading"
                >
                  <option value="">เลือกรายวิชา</option>
                  <option
                    v-for="s in subjects"
                    :key="s.idsubject"
                    :value="s.idsubject"
                  >
                    {{ s.subject_name }}
                  </option>
                </select>
              </div>

              <!-- Professor -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-2">
                  อาจารย์ที่ปรึกษา
                </label>
                <select
                  v-model="formData.idprofessor"
                  class="w-full px-3.5 py-3 rounded-xl bg-slate-50/80 border border-slate-200/90 focus:bg-white focus:border-amber-400 outline-none text-xs sm:text-sm font-semibold text-slate-700 disabled:opacity-50"
                  :disabled="!professors.length || isUploading"
                >
                  <option value="">เลือกอาจารย์ที่ปรึกษา</option>
                  <option
                    v-for="p in professors"
                    :key="p.id"
                    :value="p.id"
                  >
                    {{ p.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Description / Abstract -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">
                บทคัดย่อ / รายละเอียดโครงงาน
              </label>
              <textarea
                v-model="formData.description"
                placeholder="อธิบายวัตถุประสงค์ ขอบเขต หรือจุดเด่นของโครงงานโดยสังเขป..."
                rows="4"
                class="w-full p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 focus:bg-white focus:border-amber-400 focus:ring-3 focus:ring-amber-400/15 outline-none text-sm text-slate-800 placeholder:text-slate-400 resize-none transition"
                :disabled="isUploading"
              />
            </div>

            <!-- Submit Button -->
            <div class="pt-2">
              <button
                type="button"
                @click="handleUpload"
                :disabled="isUploading || uploadStatus === 'success'"
                :class="[
                  'w-full py-4 px-6 rounded-2xl font-heading font-extrabold text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer',
                  isUploading ? 'bg-slate-300 text-slate-600 cursor-not-allowed' : '',
                  uploadStatus === 'success' ? 'bg-emerald-500 text-white cursor-not-allowed' : '',
                  !isUploading && uploadStatus !== 'success'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-amber-500/20 hover:shadow-xl active:scale-[0.99]'
                    : ''
                ]"
              >
                <template v-if="isUploading">
                  <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  <span>กำลังอัปโหลดโครงงานและภาพแบนเนอร์...</span>
                </template>
                <template v-else-if="uploadStatus === 'success'">
                  <CheckCircle2 class="w-5 h-5" />
                  <span>อัปโหลดเรียบร้อยแล้ว!</span>
                </template>
                <template v-else>
                  <Upload class="w-5 h-5" />
                  <span>ยืนยันการอัปโหลดโครงงาน</span>
                </template>
              </button>
            </div>
          </section>
        </div>

        <!-- ================= RIGHT COLUMN: LIVE BANNER CARD PREVIEW (5 COLS) ================= -->
        <div class="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div class="bg-white rounded-[28px] border border-slate-200/85 p-5 sm:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.035)]">
            <div class="flex items-center justify-between gap-2 mb-4">
              <div class="flex items-center gap-2">
                <Eye class="w-4 h-4 text-amber-500" />
                <h3 class="font-heading text-sm sm:text-base font-extrabold text-slate-900">
                  ตัวอย่างการแสดงผลจริง (Live Preview)
                </h3>
              </div>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-[10px] font-bold">
                {{
                  bannerMode === 'custom'
                    ? 'Custom Banner'
                    : bannerMode === 'preset'
                      ? 'Theme Banner'
                      : 'Auto Default'
                }}
              </span>
            </div>

            <!-- Live Preview Card (Matches /project Detailed Banner Card) -->
            <div class="group relative rounded-[24px] overflow-hidden border border-slate-200/80 shadow-md bg-slate-900 min-h-[290px] flex flex-col justify-between">
              <!-- Full-Bleed Project Banner Background -->
              <div class="absolute inset-0">
                <ProjectBanner :sheet="previewSheet" overlay="card" />
              </div>

              <!-- Top Floating Badges -->
              <div class="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 text-amber-300 border border-white/15 backdrop-blur-md text-[11px] font-bold truncate max-w-[70%]">
                  <Sparkles class="w-3 h-3 text-amber-400 shrink-0" />
                  <span class="truncate">{{ selectedSubjectName }}</span>
                </span>

                <span class="inline-flex items-center px-2.5 py-1 rounded-full bg-white/15 text-white border border-white/20 backdrop-blur-md text-[10px] font-mono font-bold shrink-0">
                  พ.ศ. 2569
                </span>
              </div>

              <!-- Bottom Frosted Glass Content Dock -->
              <div class="relative z-10 p-4 sm:p-5 pt-10 flex flex-col justify-end">
                <h4 class="font-heading font-extrabold text-lg sm:text-xl text-white leading-snug line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] mb-3">
                  {{ formData.sheet_name.trim() || 'ชื่อโครงงานหรือผลงานวิจัยของคุณ' }}
                </h4>

                <div class="rounded-2xl bg-white/95 backdrop-blur-md border border-white/80 p-3.5 shadow-lg space-y-2.5">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] sm:text-xs text-slate-600 font-medium">
                    <p class="truncate flex items-center gap-1.5">
                      <UserIcon class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span class="text-slate-400">โดย:</span>
                      <span class="font-bold text-slate-800 truncate">{{ currentUserName }}</span>
                    </p>
                    <p class="truncate flex items-center gap-1.5">
                      <GraduationCap class="w-3.5 h-3.5 text-[#582C83] shrink-0" />
                      <span class="text-slate-400">ที่ปรึกษา:</span>
                      <span class="font-semibold text-slate-700 truncate">{{ selectedProfessorName }}</span>
                    </p>
                    <p class="sm:col-span-2 truncate flex items-center gap-1.5">
                      <FolderKanban class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span class="text-slate-400">สาขา:</span>
                      <span class="text-slate-700 truncate">{{ selectedMajorName }}</span>
                    </p>
                  </div>

                  <div class="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                    <div class="flex items-center gap-1.5">
                      <Star class="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span class="font-extrabold text-slate-800">10/10</span>
                      <span class="text-slate-300">•</span>
                      <span class="text-slate-400">เพิ่งอัปเดต</span>
                    </div>
                    <span class="inline-flex items-center gap-1 font-bold text-amber-600">
                      <span>เปิดดูโปรเจกต์</span>
                      <ArrowRight class="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Helper Guidelines -->
            <div class="mt-4 rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 text-[11px] text-slate-500 space-y-1.5 leading-relaxed">
              <p class="font-bold text-slate-700 flex items-center gap-1.5">
                <Sparkles class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>คำแนะนำสำหรับภาพแบนเนอร์โครงงาน</span>
              </p>
              <p>
                • ขนาดมาตรฐานที่กำหนดคือ <strong class="text-slate-700">{{ BANNER_RECOMMENDED_WIDTH }} × {{ BANNER_RECOMMENDED_HEIGHT }} พิกเซล (อัตราส่วน 16:9)</strong>
              </p>
              <p>
                • สามารถใช้ภาพหน้าจอโปรแกรม ภาพถ่ายชิ้นงาน ฮาร์ดแวร์ หรืออินโฟกราฟิกของโปรเจกต์ได้
              </p>
              <p>
                • หากไม่อัปโหลดภาพ ระบบจะแสดง <strong class="text-slate-700">ภาพแบนเนอร์ Default ของคณะวิทย์ฯ</strong> ให้โดยอัตโนมัติ
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Interactive 16:9 Banner Cropper Modal -->
    <BannerCropperModal
      v-if="showCropperModal && rawBannerDataUrl"
      :image-src="rawBannerDataUrl"
      @crop="onBannerCropped"
      @cancel="showCropperModal = false"
    />
  </div>
</template>
