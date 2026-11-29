<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  Upload,
  FileText,
  User as UserIcon,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Crop,
  ChevronDown,
  Image as ImageIcon
} from 'lucide-vue-next'
import { useAcademic } from '~/composables/useAcademic'
import { useProfessors } from '~/composables/useProfessors'
import { useSheets } from '~/composables/useSheets'
import { useAuth } from '~/composables/useAuth'
import { sheetService } from '~/services'
import { appendPortfolioToDescription, type SavedPortfolioItem } from '~/utils/portfolioMeta'
import { MAX_IMAGE_BYTES, formatFileSize, validateImageFile, validatePdfFile } from '~/utils/fileValidation'
import ImageEditorModal from '~/components/ImageEditorModal.vue'
import type { Major, Professor } from '~/model'

definePageMeta({
  middleware: 'verified'
})

interface DropdownProfessor {
  id: number | string
  name: string
}

interface PortfolioImageItem {
  id: string
  file: File
  previewUrl: string
}

const pdfInputRef = ref<HTMLInputElement | null>(null)
const portfolioInputRef = ref<HTMLInputElement | null>(null)

const { fetchMajorsAndYears } = useAcademic()
const { fetchAllProfessors } = useProfessors()
const { uploadAndCreateSheet } = useSheets()
const { currentUser, checkAuth } = useAuth()

const majors = ref<Major[]>([])
const professors = ref<DropdownProfessor[]>([])

// Form State
const formData = ref({
  title_th: '',
  title_en: '',
  idmajor: '',
  idprofessor: '',
  abstract: ''
})

// Team Members (default 3 rows matching reference UI, expandable)
const members = ref<string[]>(['', '', ''])

// Portfolio / Project Images State
const portfolioImages = ref<PortfolioImageItem[]>([])
const isDraggingPortfolio = ref(false)
const showCropperModal = ref(false)
const cropTargetIndex = ref<number | null>(null)
const rawCropDataUrl = ref('')

// PDF Document State
const selectedPdfFile = ref<File | null>(null)
const isDraggingPdf = ref(false)

// Submission State
const isUploading = ref(false)
const uploadStatus = ref<'success' | 'error' | null>(null)
const errorMsg = ref('')

watch(errorMsg, (val) => {
  if (val) {
    useToast().error(val)
  }
})

const nowYr = new Date().getFullYear()
const defaultBuddhistYear = nowYr > 2400 ? nowYr : nowYr + 543
const academicYear = ref('')
const academicYearSuggestions = computed(() =>
  Array.from({ length: 6 }, (_, i) => String(defaultBuddhistYear + 1 - i))
)

const mapProfessorList = (list: Professor[]): DropdownProfessor[] => {
  return list.map((p) => ({
    id: p.idprofessor,
    name: `${p.name || ''} ${p.surname || ''}`.replace(/\s+/g, ' ').trim() || 'ไม่ระบุชื่อ'
  }))
}

const fetchData = async () => {
  try {
    const [{ majors: majData }, profData] = await Promise.all([
      fetchMajorsAndYears(),
      fetchAllProfessors()
    ])
    majors.value = majData
    professors.value = mapProfessorList(profData)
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
    if (fullName && !members.value[0]) {
      members.value[0] = fullName
    }
    if (user?.idmajor && !formData.value.idmajor) {
      formData.value.idmajor = String(user.idmajor)
    }
    await fetchData()
  }
})

const addMemberField = () => {
  members.value.push('')
}

const removeMemberField = (index: number) => {
  if (members.value.length <= 1) return
  members.value.splice(index, 1)
}

// Portfolio image handling
const addPortfolioFiles = (files: FileList | File[]) => {
  const fileArray = Array.from(files)
  for (const file of fileArray) {
    const err = validateImageFile(file, 'หน้าปก')
    if (err) {
      errorMsg.value = err
      uploadStatus.value = 'error'
      continue
    }
    const previewUrl = URL.createObjectURL(file)
    portfolioImages.value.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl
    })
  }
  if (portfolioImages.value.length > 0 && uploadStatus.value === 'error') {
    uploadStatus.value = null
  }
}

const onPortfolioSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    addPortfolioFiles(target.files)
  }
  target.value = ''
}

const onPortfolioDrop = (e: DragEvent) => {
  isDraggingPortfolio.value = false
  if (isUploading.value) return
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    addPortfolioFiles(e.dataTransfer.files)
  }
}

const removePortfolioImage = (index: number) => {
  const item = portfolioImages.value[index]
  if (item?.previewUrl.startsWith('blob:')) {
    URL.revokeObjectURL(item.previewUrl)
  }
  portfolioImages.value.splice(index, 1)
}

const openCropForPortfolio = (index: number) => {
  const item = portfolioImages.value[index]
  if (!item) return
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      cropTargetIndex.value = index
      rawCropDataUrl.value = reader.result
      showCropperModal.value = true
    }
  }
  reader.readAsDataURL(item.file)
}

const onBannerCropped = (file: File, previewUrl: string) => {
  if (!file || !previewUrl) {
    showCropperModal.value = false
    cropTargetIndex.value = null
    return
  }
  if (cropTargetIndex.value !== null && portfolioImages.value[cropTargetIndex.value]) {
    const oldItem = portfolioImages.value[cropTargetIndex.value]
    if (oldItem.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(oldItem.previewUrl)
    }
    portfolioImages.value[cropTargetIndex.value] = {
      ...oldItem,
      file,
      previewUrl
    }
  }
  showCropperModal.value = false
  cropTargetIndex.value = null
}

// PDF handling
const setPdfFile = (file: File) => {
  const err = validatePdfFile(file)
  if (err) {
    errorMsg.value = err
    uploadStatus.value = 'error'
    return
  }
  selectedPdfFile.value = file
  uploadStatus.value = null
}

const onPdfSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    setPdfFile(target.files[0])
  }
  target.value = ''
}

const onPdfDrop = (e: DragEvent) => {
  isDraggingPdf.value = false
  if (isUploading.value) return
  if (e.dataTransfer?.files && e.dataTransfer.files[0]) {
    setPdfFile(e.dataTransfer.files[0])
  }
}

const buildDescriptionPayload = (): string | undefined => {
  const parts: string[] = []
  const enTitle = formData.value.title_en.trim()
  const yearVal = academicYear.value.trim()
  const validMembers = members.value.map((m) => m.trim()).filter(Boolean)
  const abstractText = formData.value.abstract.trim()

  if (enTitle) {
    parts.push(`ชื่อโครงการภาษาอังกฤษ: ${enTitle}`)
  }
  if (yearVal) {
    parts.push(`ปีการศึกษา: ${yearVal}`)
  }
  if (validMembers.length > 0) {
    parts.push(`ผู้จัดทำโครงการ: ${validMembers.join(', ')}`)
  }
  if (abstractText) {
    if (parts.length > 0) parts.push('')
    parts.push(abstractText)
  }

  return parts.length > 0 ? parts.join('\n') : undefined
}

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

  if (!formData.value.title_th.trim()) {
    errorMsg.value = 'กรุณากรอกชื่อโครงงาน'
    uploadStatus.value = 'error'
    return
  }
  if (!academicYear.value.trim()) {
    errorMsg.value = 'กรุณาเลือกรุ่นปีการศึกษา'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.idmajor) {
    errorMsg.value = 'กรุณาเลือกสาขาวิชา'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.idprofessor) {
    errorMsg.value = 'กรุณาเลือกอาจารย์ที่ปรึกษา'
    uploadStatus.value = 'error'
    return
  }
  if (!selectedPdfFile.value) {
    errorMsg.value = 'กรุณาอัปโหลดเอกสารโครงงาน (PDF)'
    uploadStatus.value = 'error'
    return
  }

  isUploading.value = true

  try {
    const primaryBannerFile = portfolioImages.value[0]?.file || null

    let uploadedPortfolioItems: SavedPortfolioItem[] = []
    if (portfolioPosts.value.length > 0) {
      uploadedPortfolioItems = await Promise.all(
        portfolioPosts.value.map(async (post) => {
          const url = await sheetService.uploadBanner(post.file)
          return {
            url,
            caption: post.caption,
            orientation: post.orientation
          }
        })
      )
    }

    let uploadedPosterUrl = ''
    if (posterFile.value) {
      uploadedPosterUrl = await sheetService.uploadBanner(posterFile.value)
    }

    const finalDescription =
      appendPortfolioToDescription(buildDescriptionPayload(), uploadedPortfolioItems, uploadedPosterUrl) ?? undefined

    await uploadAndCreateSheet({
      sheet_name: formData.value.title_th.trim(),
      description: finalDescription,
      idprofessor: formData.value.idprofessor || null,
      idmajor: formData.value.idmajor,
      idacc,
      file: selectedPdfFile.value,
      bannerFile: primaryBannerFile,
      sheet_cover: null
    })

    uploadStatus.value = 'success'
    useToast().success('อัปโหลดโครงงานสำเร็จแล้ว!')
    setTimeout(() => {
      navigateTo('/project')
    }, 1200)
  } catch (err: any) {
    console.error('Upload error:', err)
    errorMsg.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูลโครงการ'
    uploadStatus.value = 'error'
  } finally {
    isUploading.value = false
  }
}

const handleCancel = () => {
  navigateTo('/project')
}

const activeDetailTab = ref<'abstract' | 'portfolio'>('abstract')

// Portfolio Gallery Composer State (for "รูปภาพผลงาน (Portfolio)" tab)
interface PortfolioPostItem {
  id: string
  file: File
  previewUrl: string
  caption: string
  orientation: 'portrait' | 'landscape'
}
const portfolioPosts = ref<PortfolioPostItem[]>([])
const showPortfolioComposer = ref(true)
const portfolioDraftOrientation = ref<'portrait' | 'landscape'>('portrait')
const portfolioDraftCaption = ref('')
const portfolioDraftFile = ref<File | null>(null)
const portfolioDraftPreviewUrl = ref('')
const portfolioPostInputRef = ref<HTMLInputElement | null>(null)
const showPortfolioEditor = ref(false)

// Optional Poster State (for home & catalog POSTER card)
const posterInputRef = ref<HTMLInputElement | null>(null)
const posterFile = ref<File | null>(null)
const posterPreviewUrl = ref('')
const showPosterEditor = ref(false)

const onPosterFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  const err = validateImageFile(file, 'โปสเตอร์')
  if (err) {
    errorMsg.value = err
    uploadStatus.value = 'error'
    return
  }
  errorMsg.value = ''
  posterFile.value = file
  posterPreviewUrl.value = URL.createObjectURL(file)
}

const onPosterEdited = (payload: { file: File; previewUrl: string; orientation: 'portrait' | 'landscape' }) => {
  showPosterEditor.value = false
  if (payload.file.size > MAX_IMAGE_BYTES) {
    errorMsg.value = `ไฟล์โปสเตอร์หลังปรับขนาดมีขนาด ${formatFileSize(payload.file.size)} เกินกำหนด (สูงสุด 5 MB)`
    return
  }
  errorMsg.value = ''
  posterFile.value = payload.file
  posterPreviewUrl.value = payload.previewUrl
}

const clearPoster = () => {
  posterFile.value = null
  posterPreviewUrl.value = ''
}

const onPortfolioImageEdited = (payload: {
  file: File
  previewUrl: string
  orientation: 'portrait' | 'landscape'
}) => {
  showPortfolioEditor.value = false
  if (payload.file.size > MAX_IMAGE_BYTES) {
    errorMsg.value = `ไฟล์รูปภาพหลังปรับขนาดมีขนาด ${formatFileSize(payload.file.size)} เกินกำหนด (สูงสุด 5 MB)`
    return
  }
  errorMsg.value = ''
  portfolioDraftFile.value = payload.file
  portfolioDraftPreviewUrl.value = payload.previewUrl
  portfolioDraftOrientation.value = payload.orientation
}

const onPortfolioPostFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const err = validateImageFile(file, 'รูปภาพผลงาน')
  if (err) {
    errorMsg.value = err
    uploadStatus.value = 'error'
    target.value = ''
    return
  }
  errorMsg.value = ''
  portfolioDraftFile.value = file
  portfolioDraftPreviewUrl.value = URL.createObjectURL(file)
  target.value = ''
}

const clearPortfolioDraft = () => {
  portfolioDraftFile.value = null
  portfolioDraftPreviewUrl.value = ''
  portfolioDraftCaption.value = ''
}

const submitPortfolioPost = () => {
  if (!portfolioDraftFile.value || !portfolioDraftPreviewUrl.value) return
  portfolioPosts.value.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    file: portfolioDraftFile.value,
    previewUrl: portfolioDraftPreviewUrl.value,
    caption: portfolioDraftCaption.value.trim(),
    orientation: portfolioDraftOrientation.value
  })
  clearPortfolioDraft()
  showPortfolioComposer.value = false
}

const removePortfolioPost = (idx: number) => {
  portfolioPosts.value.splice(idx, 1)
  if (portfolioPosts.value.length === 0) {
    showPortfolioComposer.value = true
  }
}

useHead({
  title: 'เพิ่มข้อมูลโครงงานและผลงานนักศึกษา — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-900 font-sans pb-16">
    <div class="max-w-6xl mx-auto pt-6 sm:pt-8 px-4 sm:px-8">
      <!-- Status Alerts -->
      <div
        v-if="uploadStatus === 'success'"
        class="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 shadow-xs"
      >
        <div class="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <p class="font-bold text-emerald-900 text-sm">บันทึกข้อมูลโครงงานสำเร็จ!</p>
          <p class="text-xs text-emerald-700 mt-0.5">กำลังพาคุณไปยังหน้าคลังโครงงาน...</p>
        </div>
      </div>

      <div
        v-if="uploadStatus === 'error'"
        class="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 shadow-xs"
      >
        <div class="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
          <AlertCircle class="w-5 h-5" />
        </div>
        <div>
          <p class="font-bold text-rose-900 text-sm">ไม่สามารถบันทึกข้อมูลได้</p>
          <p class="text-xs text-rose-700 mt-0.5">{{ errorMsg }}</p>
        </div>
      </div>

      <form @submit.prevent="handleUpload" class="space-y-8">
        <!-- TOP SECTION: 2-Column Grid (Left: Project Fields, Right: Horizontal Cover Upload) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <!-- LEFT COLUMN: Project Info & Team Members -->
          <div class="lg:col-span-6 space-y-4">
            <!-- ชื่อโครงงาน * -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700">
                ชื่อโครงงาน <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="formData.title_th"
                type="text"
                placeholder="กรอกชื่อโครงงาน.."
                :disabled="isUploading"
                class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 transition"
              />
            </div>

            <!-- ชื่อโครงงานภาษาอังกฤษ (ไม่บังคับ) -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-600">
                ชื่อโครงงานภาษาอังกฤษ (ไม่บังคับ)
              </label>
              <input
                v-model="formData.title_en"
                type="text"
                placeholder="Project Title in English (optional)..."
                :disabled="isUploading"
                class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 transition"
              />
            </div>

            <!-- คณะผู้จัดทำ * + เพิ่มรายชื่อ -->
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <label class="text-xs font-bold text-slate-700">
                  คณะผู้จัดทำ <span class="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  @click="addMemberField"
                  :disabled="isUploading"
                  class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-600 text-[11px] font-bold text-slate-700 transition cursor-pointer"
                >
                  <Plus class="w-3 h-3" />
                  <span>เพิ่มรายชื่อ</span>
                </button>
              </div>

              <div class="space-y-2">
                <div
                  v-for="(_, index) in members"
                  :key="index"
                  class="flex items-center gap-2"
                >
                  <input
                    v-model="members[index]"
                    type="text"
                    :placeholder="`กรอกชื่อ-นามสกุล ผู้จัดทำคนที่ ${index + 1}..`"
                    :disabled="isUploading"
                    class="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 transition"
                  />
                  <button
                    v-if="members.length > 1"
                    type="button"
                    @click="removeMemberField(index)"
                    :disabled="isUploading"
                    class="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer shrink-0"
                    title="ลบรายชื่อ"
                  >
                    <X class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- สาขาวิชา * -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700">
                สาขาวิชา <span class="text-rose-500">*</span>
              </label>
              <div class="relative">
                <select
                  v-model="formData.idmajor"
                  :disabled="isUploading"
                  :class="[
                    'w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm transition cursor-pointer',
                    formData.idmajor ? 'text-slate-800' : 'text-slate-400'
                  ]"
                >
                  <option value="">เลือกสาขาวิชา</option>
                  <option v-for="m in majors" :key="m.idmajor" :value="m.idmajor" class="text-slate-800">
                    {{ m.major_name }}
                  </option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <!-- อาจารย์ที่ปรึกษาโครงงาน / ปีการศึกษา (2 Columns) -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div class="sm:col-span-7 space-y-1.5">
                <label class="block text-xs font-bold text-slate-700">
                  อาจารย์ที่ปรึกษาโครงงาน <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <select
                    v-model="formData.idprofessor"
                    :disabled="isUploading"
                    :class="[
                      'w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm transition cursor-pointer',
                      formData.idprofessor ? 'text-slate-800' : 'text-slate-400'
                    ]"
                  >
                    <option value="">เลือกอาจารย์ที่ปรึกษา</option>
                    <option v-for="p in professors" :key="p.id" :value="p.id" class="text-slate-800">
                      {{ p.name }}
                    </option>
                  </select>
                  <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div class="sm:col-span-5 space-y-1.5">
                <label class="block text-xs font-bold text-slate-700">
                  ปีการศึกษาที่เข้าเรียน <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <select
                    v-model="academicYear"
                    :disabled="isUploading"
                    :class="[
                      'w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm transition cursor-pointer',
                      academicYear ? 'text-slate-800' : 'text-slate-400'
                    ]"
                  >
                    <option value="" disabled hidden>เลือกปีที่เข้าเรียน</option>
                    <option v-for="yr in academicYearSuggestions" :key="yr" :value="yr" class="text-slate-800">
                      {{ yr }}
                    </option>
                  </select>
                  <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <p class="text-[11px] text-slate-400 leading-tight">
                  ระบุปี พ.ศ. ที่เข้าศึกษา (เช่น รหัส 66 เลือก 2566)
                </p>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: Horizontal Cover Image Dropzone -->
          <div class="lg:col-span-6">
            <input
              ref="portfolioInputRef"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              class="hidden"
              @change="onPortfolioSelected"
            />

            <div
              @click="!isUploading && portfolioImages.length === 0 && portfolioInputRef?.click()"
              @dragover.prevent="isDraggingPortfolio = true"
              @dragleave.prevent="isDraggingPortfolio = false"
              @drop.prevent="onPortfolioDrop"
              :class="[
                'relative w-full min-h-[290px] rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-6 text-center overflow-hidden',
                isDraggingPortfolio
                  ? 'border-amber-400 bg-amber-50/50'
                  : 'border-slate-200 bg-slate-50/40 hover:border-slate-300',
                portfolioImages.length === 0 ? 'cursor-pointer' : ''
              ]"
            >
              <!-- Empty State -->
              <template v-if="portfolioImages.length === 0">
                <div class="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-500 mb-3">
                  <Upload class="w-5 h-5" />
                </div>
                <p class="text-sm font-bold text-slate-800">
                  เพิ่มรูปภาพหน้าปกโครงงาน (แนวนอน)
                </p>
                <p class="text-xs text-slate-500 mt-1 mb-4">
                  รองรับไฟล์ PNG, JPG แนะนำสัดส่วน 16:9 (1280 × 720 px)
                </p>
                <button
                  type="button"
                  @click.stop="!isUploading && portfolioInputRef?.click()"
                  class="px-5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-600 text-xs font-bold text-slate-700 shadow-2xs transition cursor-pointer"
                >
                  เลือกรูปภาพ
                </button>
              </template>

              <!-- Preview State -->
              <template v-else>
                <div class="w-full space-y-3">
                  <div class="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs group">
                    <img
                      :src="portfolioImages[0].previewUrl"
                      alt="Cover Preview"
                      class="w-full h-full object-cover"
                    />
                    <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-extrabold shadow-sm">
                      ภาพหน้าปก / โปสเตอร์หลัก
                    </span>
                    <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-[10px] font-bold text-slate-950 shadow-xs">
                      หน้าปก 16:9
                    </span>
                    <div class="absolute top-2.5 right-2.5 flex gap-1.5">
                      <button
                        type="button"
                        @click.stop="openCropForPortfolio(0)"
                        class="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-amber-500 text-white hover:text-slate-950 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Crop class="w-3 h-3" />
                        <span>ครอป 16:9</span>
                      </button>
                      <button
                        type="button"
                        @click.stop="removePortfolioImage(0)"
                        class="px-2.5 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <X class="w-3 h-3" />
                        <span>ลบ</span>
                      </button>
                    </div>
                  </div>

                  <div class="flex items-center justify-between gap-2">
                    <div class="flex flex-wrap gap-2">
                      <div
                        v-for="(img, idx) in portfolioImages.slice(1)"
                        :key="img.id"
                        class="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200"
                      >
                        <img :src="img.previewUrl" class="w-full h-full object-cover" />
                        <button
                          type="button"
                          @click.stop="removePortfolioImage(idx + 1)"
                          class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X class="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      @click.stop="!isUploading && portfolioInputRef?.click()"
                      class="px-4 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 transition cursor-pointer shrink-0"
                    >
                      เปลี่ยน / เพิ่มรูปภาพ
                    </button>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>

        <!-- BOTTOM SECTION: Tabs + Abstract/Portfolio & PDF Dropzone -->
        <div class="space-y-5">
          <!-- Tab Header -->
          <div class="border-b border-slate-200 flex items-center gap-6">
            <button
              type="button"
              @click="activeDetailTab = 'abstract'"
              :class="[
                'relative pb-3 text-xs sm:text-sm font-bold transition cursor-pointer',
                activeDetailTab === 'abstract' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
              ]"
            >
              <span>Abstract</span>
              <span
                v-if="activeDetailTab === 'abstract'"
                class="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-amber-500"
              />
            </button>
            <button
              type="button"
              @click="activeDetailTab = 'portfolio'"
              :class="[
                'relative pb-3 text-xs sm:text-sm font-bold transition cursor-pointer',
                activeDetailTab === 'portfolio' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
              ]"
            >
              <span>Portfolio</span>
              <span
                v-if="activeDetailTab === 'portfolio'"
                class="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-amber-500"
              />
            </button>
          </div>

          <!-- 2-Column Content -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <!-- LEFT: Abstract or Portfolio -->
            <div class="lg:col-span-8 space-y-4">
              <template v-if="activeDetailTab === 'abstract'">
                <div class="space-y-2">
                  <label class="block text-xs sm:text-sm font-bold text-slate-800">
                    คำนำ / บทคัดย่อ (Abstract)
                  </label>
                  <textarea
                    v-model="formData.abstract"
                    rows="8"
                    placeholder="กรอกบทคัดย่อหรือรายละเอียดโครงงาน..."
                    :disabled="isUploading"
                    class="w-full p-4 rounded-2xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 leading-relaxed resize-y transition"
                  />
                </div>
              </template>

              <template v-else>
                <!-- Portfolio Header + Plus Button -->
                <div class="flex items-center justify-between gap-3">
                  <h3 class="text-sm sm:text-base font-extrabold text-slate-900">
                    รูปภาพผลงาน (Portfolio)
                  </h3>
                  <button
                    type="button"
                    @click="showPortfolioComposer = !showPortfolioComposer"
                    class="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-sm transition cursor-pointer"
                    title="เพิ่มรูปภาพผลงานใหม่"
                  >
                    <Plus class="w-4 h-4" />
                  </button>
                </div>

                <input
                  ref="portfolioPostInputRef"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  class="hidden"
                  @change="onPortfolioPostFileSelected"
                />

                <!-- Composer Card: โพสต์รูปภาพผลงานใหม่ -->
                <div
                  v-if="showPortfolioComposer"
                  class="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 space-y-4"
                >
                  <div class="flex items-center justify-between gap-3">
                    <span class="text-xs sm:text-sm font-bold text-slate-800">
                      โพสต์รูปภาพผลงานใหม่
                    </span>
                    <div class="inline-flex items-center bg-slate-100 p-1 rounded-full">
                      <button
                        type="button"
                        @click="portfolioDraftOrientation = 'portrait'"
                        :class="[
                          'px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer',
                          portfolioDraftOrientation === 'portrait'
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        ]"
                      >
                        แนวตั้ง
                      </button>
                      <button
                        type="button"
                        @click="portfolioDraftOrientation = 'landscape'"
                        :class="[
                          'px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer',
                          portfolioDraftOrientation === 'landscape'
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        ]"
                      >
                        แนวนอน
                      </button>
                    </div>
                  </div>

                  <textarea
                    v-model="portfolioDraftCaption"
                    rows="2"
                    placeholder="เขียนคำอธิบายรูปภาพนี้... เช่น ภาพทดสอบระบบตรวจจับการง่วงนอนแบบเรียลไทม์บน Raspberry Pi 5"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 resize-none transition"
                  />

                  <!-- Image Drop / Preview Box -->
                  <div
                    @click="!portfolioDraftPreviewUrl && portfolioPostInputRef?.click()"
                    :class="[
                      'w-full min-h-[200px] rounded-xl border border-slate-200 bg-slate-50/40 flex items-center justify-center p-4 transition',
                      !portfolioDraftPreviewUrl ? 'cursor-pointer hover:border-amber-400 hover:bg-amber-50/20' : ''
                    ]"
                  >
                    <template v-if="!portfolioDraftPreviewUrl">
                      <div class="flex flex-col items-center gap-1.5 text-slate-500 text-center">
                        <div class="flex items-center gap-3">
                          <div class="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center">
                            <Plus class="w-4 h-4 text-slate-600" />
                          </div>
                          <span class="text-xs sm:text-sm font-semibold">เพิ่มรูปภาพผลงาน</span>
                        </div>
                        <span class="text-[11px] text-slate-400">รองรับไฟล์ .JPG, .PNG, .WEBP ขนาดไม่เกิน 5 MB</span>
                      </div>
                    </template>

                    <template v-else>
                      <div
                        :class="[
                          'relative rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-slate-900',
                          portfolioDraftOrientation === 'portrait' ? 'w-44 aspect-[3/4]' : 'w-full max-w-sm aspect-video'
                        ]"
                      >
                        <img
                          :src="portfolioDraftPreviewUrl"
                          alt="Portfolio draft preview"
                          class="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          @click.stop="showPortfolioEditor = true"
                          class="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 shadow-md transition cursor-pointer backdrop-blur-xs"
                          title="หมุนและปรับขนาดรูปภาพ"
                        >
                          <Crop class="w-3 h-3 text-amber-400" />
                          <span>หมุน / ปรับขนาด</span>
                        </button>
                        <button
                          type="button"
                          @click.stop="portfolioDraftFile = null; portfolioDraftPreviewUrl = ''"
                          class="absolute top-2 right-2 w-7 h-7 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-md transition cursor-pointer"
                          title="ลบรูปภาพ"
                        >
                          <X class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </template>
                  </div>

                  <div class="flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      @click="clearPortfolioDraft(); if (portfolioPosts.length > 0) showPortfolioComposer = false"
                      class="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      :disabled="!portfolioDraftFile"
                      @click="submitPortfolioPost"
                      class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      โพสต์รูปภาพ
                    </button>
                  </div>
                </div>

                <!-- Posted Portfolio Items -->
                <div v-if="portfolioPosts.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-3.5 items-start">
                  <div
                    v-for="(post, idx) in portfolioPosts"
                    :key="post.id"
                    class="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col max-w-[220px]"
                  >
                    <div class="relative bg-slate-900" :class="post.orientation === 'portrait' ? 'aspect-[3/4] max-h-52' : 'aspect-video'">
                      <img :src="post.previewUrl" class="w-full h-full object-cover" />
                      <button
                        type="button"
                        @click="removePortfolioPost(idx)"
                        class="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600/90 hover:bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                        title="ลบโพสต์"
                      >
                        <X class="w-3 h-3" />
                      </button>
                    </div>
                    <div class="p-2.5 space-y-1">
                      <span class="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                        {{ post.orientation === 'portrait' ? 'แนวตั้ง' : 'แนวนอน' }}
                      </span>
                      <p v-if="post.caption" class="text-[11px] text-slate-700 leading-relaxed line-clamp-2">
                        {{ post.caption }}
                      </p>
                    </div>
                  </div>
                </div>
              </template>
            </div>

            <!-- RIGHT: PDF Document Upload Box -->
            <div class="lg:col-span-4 space-y-2">
              <label class="block text-xs sm:text-sm font-bold text-slate-800">
                ไฟล์เอกสารโครงงาน (PDF) <span class="text-rose-500">*</span>
              </label>
              <input
                ref="pdfInputRef"
                type="file"
                accept=".pdf,application/pdf"
                class="hidden"
                @change="onPdfSelected"
              />

              <!-- Empty PDF State -->
              <div
                v-if="!selectedPdfFile"
                @click="!isUploading && pdfInputRef?.click()"
                @dragover.prevent="isDraggingPdf = true"
                @dragleave.prevent="isDraggingPdf = false"
                @drop.prevent="onPdfDrop"
                :class="[
                  'w-full min-h-[210px] rounded-2xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center transition cursor-pointer',
                  isDraggingPdf
                    ? 'border-amber-400 bg-amber-50/50'
                    : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                ]"
              >
                <div class="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-500 mb-3">
                  <Upload class="w-5 h-5" />
                </div>
                <p class="text-xs font-bold text-slate-800">อัปโหลดไฟล์ PDF โครงงาน</p>
                <p class="text-[11px] text-slate-500 mt-1 mb-3.5">รองรับไฟล์ .PDF ขนาดไม่เกิน 25 MB</p>
                <span class="px-4 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 shadow-2xs transition">
                  เลือกไฟล์ PDF
                </span>
              </div>

              <!-- Uploaded PDF Card (matches mockup) -->
              <div
                v-else
                class="relative w-full min-h-[210px] rounded-2xl border border-slate-200 bg-white p-5 flex flex-col items-center justify-center text-center shadow-2xs"
              >
                <button
                  type="button"
                  @click="selectedPdfFile = null"
                  class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                >
                  <X class="w-3 h-3" />
                  <span>ลบไฟล์</span>
                </button>

                <div
                  @click="!isUploading && pdfInputRef?.click()"
                  class="w-16 h-20 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-rose-500 mb-3 mt-2 cursor-pointer hover:border-amber-400 transition shadow-2xs"
                  title="คลิกเพื่อเปลี่ยนไฟล์ PDF"
                >
                  <FileText class="w-7 h-7" />
                  <span class="text-[9px] font-extrabold uppercase tracking-wider mt-1 text-slate-500">PDF</span>
                </div>

                <p class="text-xs font-extrabold text-slate-800 break-all line-clamp-2 px-2">
                  {{ selectedPdfFile.name }}
                </p>
                <p class="text-[11px] text-slate-500 mt-1">
                  {{ (selectedPdfFile.size / 1024 / 1024).toFixed(1) }} MB • อัปโหลดแล้ว
                </p>
              </div>

              <!-- Optional Poster Management -->
              <div class="pt-4 mt-4 border-t border-slate-200/80 space-y-2.5">
                <label class="block text-xs sm:text-sm font-bold text-slate-800">
                  โปสเตอร์แสดงหน้าแรก (ไม่บังคับ)
                </label>
                <input
                  ref="posterInputRef"
                  type="file"
                  class="hidden"
                  accept="image/jpeg,image/png,image/webp"
                  @change="onPosterFileSelected"
                />
                <div class="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col items-center text-center gap-2.5">
                  <div
                    v-if="posterPreviewUrl"
                    class="relative w-32 aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-2xs"
                  >
                    <img
                      :src="posterPreviewUrl"
                      alt="Poster preview"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    v-else
                    class="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-400"
                  >
                    <ImageIcon class="w-5 h-5" />
                  </div>
                  <span
                    :class="[
                      'px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
                      posterPreviewUrl
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    ]"
                  >
                    {{ posterPreviewUrl ? 'กำลังใช้โปสเตอร์ที่อัปโหลดเอง' : 'กำลังใช้ปกเล่มโครงงานอัตโนมัติ (ไม่บังคับอัปโหลด)' }}
                  </span>
                  <p class="text-[11px] text-slate-400 leading-tight">
                    รองรับ .JPG, .PNG, .WEBP ไม่เกิน 5 MB
                  </p>
                  <div class="flex flex-wrap items-center justify-center gap-1.5 w-full">
                    <button
                      type="button"
                      @click="posterInputRef?.click()"
                      class="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <ImageIcon class="w-3.5 h-3.5" />
                      <span>{{ posterPreviewUrl ? 'เปลี่ยนโปสเตอร์' : 'อัปโหลดโปสเตอร์' }}</span>
                    </button>
                    <button
                      v-if="posterPreviewUrl"
                      type="button"
                      @click="showPosterEditor = true"
                      class="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Crop class="w-3.5 h-3.5 text-amber-400" />
                      <span>หมุน / ปรับขนาด</span>
                    </button>
                    <button
                      v-if="posterPreviewUrl"
                      type="button"
                      @click="clearPoster"
                      class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <X class="w-3.5 h-3.5" />
                      <span>ใช้ปกอัตโนมัติ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Bottom Right Action Buttons -->
          <div class="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              @click="handleCancel"
              :disabled="isUploading"
              class="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="isUploading || uploadStatus === 'success'"
              class="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer disabled:cursor-not-allowed flex items-center gap-2"
            >
              <template v-if="isUploading">
                <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                <span>กำลังบันทึก...</span>
              </template>
              <template v-else>
                <span>บันทึกข้อมูล</span>
              </template>
            </button>
          </div>
        </div>
      </form>
    </div>

    <!-- Optional 16:9 Banner Cropper Modal for Cover Image -->
    <BannerCropperModal
      v-if="showCropperModal && rawCropDataUrl"
      :image-src="rawCropDataUrl"
      @crop="onBannerCropped"
      @cancel="showCropperModal = false"
    />

    <!-- Portfolio Image Rotate & Resize Modal -->
    <ImageEditorModal
      v-if="showPortfolioEditor && portfolioDraftPreviewUrl"
      :image-src="portfolioDraftPreviewUrl"
      :initial-orientation="portfolioDraftOrientation"
      @save="onPortfolioImageEdited"
      @cancel="showPortfolioEditor = false"
    />

    <!-- Poster Rotate & Resize Modal -->
    <ImageEditorModal
      v-if="showPosterEditor && posterPreviewUrl"
      :image-src="posterPreviewUrl"
      initial-orientation="portrait"
      @save="onPosterEdited"
      @cancel="showPosterEditor = false"
    />
  </div>
</template>
