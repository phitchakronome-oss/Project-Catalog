<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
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
    if (!file.type.startsWith('image/')) {
      errorMsg.value = 'กรุณาเลือกไฟล์รูปภาพเท่านั้น (.jpg, .png, .webp)'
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

const onBannerCropped = (payload: { file: File; previewUrl: string }) => {
  if (cropTargetIndex.value !== null && portfolioImages.value[cropTargetIndex.value]) {
    const oldItem = portfolioImages.value[cropTargetIndex.value]
    if (oldItem.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(oldItem.previewUrl)
    }
    portfolioImages.value[cropTargetIndex.value] = {
      ...oldItem,
      file: payload.file,
      previewUrl: payload.previewUrl
    }
  }
  showCropperModal.value = false
  cropTargetIndex.value = null
}

// PDF handling
const setPdfFile = (file: File) => {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    errorMsg.value = 'กรุณาเลือกไฟล์เอกสารนามสกุล .PDF เท่านั้น'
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
    errorMsg.value = 'กรุณากรอกชื่อโครงการภาษาไทย'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.title_en.trim()) {
    errorMsg.value = 'กรุณากรอกชื่อโครงการภาษาอังกฤษ'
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

    await uploadAndCreateSheet({
      sheet_name: formData.value.title_th.trim(),
      description: buildDescriptionPayload(),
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
    errorMsg.value = err.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูลโครงการ'
    useToast().error(errorMsg.value)
    uploadStatus.value = 'error'
  } finally {
    isUploading.value = false
  }
}

const handleCancel = () => {
  navigateTo('/project')
}

useHead({
  title: 'ระบบกรอกข้อมูลโครงการและผลงานนักศึกษา — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen text-slate-100 font-sans pb-24">
    <div class="max-w-4xl mx-auto pt-8 sm:pt-12 px-4 sm:px-8">
      <!-- Page Title Header -->
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold mb-3">
          <Upload class="w-3.5 h-3.5 text-amber-400" />
          <span>RESEARCH SUBMISSION TERMINAL // RMUTP.SCI</span>
        </div>
        <h1 class="font-heading text-2xl sm:text-4xl font-black sci-text-gradient tracking-tight">
          ระบบกรอกข้อมูลโครงการและผลงานนักศึกษา
        </h1>
        <p class="text-purple-200/75 text-xs sm:text-sm mt-1.5">
          อัปโหลดเอกสารโครงงาน (PDF) และภาพผลงานเข้าสู่คลังความรู้ดิจิทัล คณะวิทยาศาสตร์และเทคโนโลยี
        </p>
      </div>

      <!-- Status Alerts -->
      <div
        v-if="uploadStatus === 'success'"
        class="mb-6 p-4 bg-emerald-950/85 border border-emerald-400/50 rounded-2xl flex items-center gap-3 shadow-lg backdrop-blur-xl"
      >
        <div class="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <p class="font-bold text-emerald-200 text-sm">บันทึกข้อมูลโครงการสำเร็จ!</p>
          <p class="text-xs text-emerald-300/80 mt-0.5">กำลังพาคุณไปยังหน้าคลังโครงงาน...</p>
        </div>
      </div>

      <div
        v-if="uploadStatus === 'error'"
        class="mb-6 p-4 bg-rose-950/85 border border-rose-400/50 rounded-2xl flex items-center gap-3 shadow-lg backdrop-blur-xl"
      >
        <div class="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
          <AlertCircle class="w-5 h-5" />
        </div>
        <div>
          <p class="font-bold text-rose-200 text-sm">ไม่สามารถบันทึกข้อมูลได้</p>
          <p class="text-xs text-rose-300/80 mt-0.5">{{ errorMsg }}</p>
        </div>
      </div>

      <!-- Form Container -->
      <form @submit.prevent="handleUpload" class="space-y-6">
        <!-- SECTION 1: ส่วนข้อมูลโครงการ -->
        <section class="sci-card rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 class="font-heading text-base sm:text-lg font-extrabold text-amber-300 border-b border-purple-500/25 pb-3">
            1. ส่วนข้อมูลโครงการ
          </h2>

          <!-- ชื่อโครงการภาษาไทย -->
          <div class="space-y-1.5">
            <label class="block text-xs sm:text-sm font-bold text-purple-100">
              ชื่อโครงการภาษาไทย <span class="text-amber-400">*</span>
            </label>
            <input
              v-model="formData.title_th"
              type="text"
              placeholder="ระบบตรวจจับการง่วงนอนด้วย AI Edge Computing"
              :disabled="isUploading"
              class="w-full px-4 py-3 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-white placeholder:text-purple-300/40 transition"
            />
          </div>

          <!-- ชื่อโครงการภาษาอังกฤษ -->
          <div class="space-y-1.5">
            <label class="block text-xs sm:text-sm font-bold text-purple-100">
              ชื่อโครงการภาษาอังกฤษ <span class="text-amber-400">*</span>
            </label>
            <input
              v-model="formData.title_en"
              type="text"
              placeholder="ชื่อโครงการภาษาอังกฤษ (Project Title EN)"
              :disabled="isUploading"
              class="w-full px-4 py-3 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-white placeholder:text-purple-300/40 transition"
            />
          </div>

          <!-- รุ่นปีการศึกษา -->
          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start md:items-center gap-2 md:gap-4 pt-1">
            <label class="text-xs sm:text-sm font-bold text-purple-100">
              รุ่นปีการศึกษา <span class="text-amber-400">*</span>
            </label>
            <div class="relative">
              <select
                v-model="academicYear"
                :disabled="isUploading"
                :class="[
                  'w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 outline-none text-sm transition cursor-pointer',
                  academicYear ? 'text-white' : 'text-purple-300/50'
                ]"
              >
                <option value="" disabled hidden class="bg-[#0e071c]">เลือกปีการศึกษา</option>
                <option v-for="yr in academicYearSuggestions" :key="yr" :value="yr" class="bg-[#0e071c] text-white">
                  {{ yr }}
                </option>
              </select>
              <ChevronDown class="w-4 h-4 text-amber-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </section>

        <!-- SECTION 2: ผู้จัดทำโครงการ (Team Members) -->
        <section class="sci-card rounded-3xl p-6 sm:p-8 space-y-4">
          <div class="flex items-center justify-between gap-3 border-b border-purple-500/25 pb-3">
            <h2 class="font-heading text-base sm:text-lg font-extrabold text-amber-300">
              2. ผู้จัดทำโครงการ (Team Members)
            </h2>
            <button
              type="button"
              @click="addMemberField"
              :disabled="isUploading"
              class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-950/80 border border-amber-400/40 hover:bg-amber-500 text-xs font-extrabold text-amber-300 hover:text-slate-950 transition cursor-pointer"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>เพิ่มสมาชิก</span>
            </button>
          </div>

          <!-- Member rows -->
          <div
            v-for="(_, index) in members"
            :key="index"
            class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start md:items-center gap-2 md:gap-4"
          >
            <label class="text-xs sm:text-sm font-bold text-purple-100">
              สมาชิกคนที่ {{ index + 1 }}
            </label>
            <div class="flex items-center gap-2.5">
              <div class="w-11 h-11 rounded-xl bg-purple-950/70 border border-purple-500/35 flex items-center justify-center text-amber-400 shrink-0">
                <UserIcon class="w-4 h-4" />
              </div>
              <input
                v-model="members[index]"
                type="text"
                :placeholder="`ชื่อ-นามสกุล สมาชิกคนที่ ${index + 1}`"
                :disabled="isUploading"
                class="flex-1 px-4 py-2.5 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 outline-none text-sm text-white placeholder:text-purple-300/40 transition"
              />
              <button
                v-if="members.length > 1"
                type="button"
                @click="removeMemberField(index)"
                :disabled="isUploading"
                class="p-2 rounded-lg text-purple-300 hover:text-rose-400 hover:bg-rose-500/15 transition cursor-pointer"
                title="ลบสมาชิก"
              >
                <X class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- สาขาวิชา -->
          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start md:items-center gap-2 md:gap-4 pt-1">
            <label class="text-xs sm:text-sm font-bold text-purple-100">
              สาขาวิชา <span class="text-amber-400">*</span>
            </label>
            <div class="relative flex items-center">
              <BookOpen class="w-4 h-4 text-amber-400 absolute left-3.5 pointer-events-none" />
              <select
                v-model="formData.idmajor"
                :disabled="isUploading"
                class="w-full appearance-none pl-10 pr-10 py-3 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 outline-none text-sm text-white transition cursor-pointer"
              >
                <option value="" class="bg-[#0e071c] text-purple-300">เลือกสาขาวิชา</option>
                <option v-for="m in majors" :key="m.idmajor" :value="m.idmajor" class="bg-[#0e071c] text-white">
                  {{ m.major_name }}
                </option>
              </select>
              <ChevronDown class="w-4 h-4 text-amber-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </section>

        <!-- SECTION 3: อาจารย์ที่ปรึกษา -->
        <section class="sci-card rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 class="font-heading text-base sm:text-lg font-extrabold text-amber-300 border-b border-purple-500/25 pb-3">
            3. อาจารย์ที่ปรึกษา
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start md:items-center gap-2 md:gap-4">
            <label class="text-xs sm:text-sm font-bold text-purple-100">
              ชื่อ-นามสกุลอาจารย์ที่ปรึกษา <span class="text-amber-400">*</span>
            </label>
            <div class="relative flex items-center">
              <UserIcon class="w-4 h-4 text-amber-400 absolute left-3.5 pointer-events-none" />
              <select
                v-model="formData.idprofessor"
                :disabled="isUploading"
                class="w-full appearance-none pl-10 pr-10 py-3 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 outline-none text-sm text-white transition cursor-pointer"
              >
                <option value="" class="bg-[#0e071c] text-purple-300">เลือกอาจารย์ที่ปรึกษา</option>
                <option v-for="p in professors" :key="p.id" :value="p.id" class="bg-[#0e071c] text-white">
                  {{ p.name }}
                </option>
              </select>
              <ChevronDown class="w-4 h-4 text-amber-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </section>

        <!-- SECTION 4: เนื้อหาและไฟล์แนบ -->
        <section class="sci-card rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 class="font-heading text-base sm:text-lg font-extrabold text-amber-300 border-b border-purple-500/25 pb-3">
            4. เนื้อหาและไฟล์แนบ
          </h2>

          <!-- บทคัดย่อ -->
          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start gap-2 md:gap-4">
            <label class="text-xs sm:text-sm font-bold text-purple-100 pt-2">
              บทคัดย่อ (Abstract)
            </label>
            <textarea
              v-model="formData.abstract"
              rows="5"
              placeholder="กรอกบทคัดย่อหรือรายละเอียดโครงงาน..."
              :disabled="isUploading"
              class="w-full p-4 rounded-xl bg-[#090414]/85 border border-purple-500/35 focus:border-amber-400 outline-none text-sm text-white placeholder:text-purple-300/40 resize-y transition"
            />
          </div>

          <!-- อัปโหลดรูปภาพผลงาน/Portfolio -->
          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start gap-2 md:gap-4">
            <label class="text-xs sm:text-sm font-bold text-purple-100 pt-2">
              อัปโหลดรูปภาพผลงาน/Portfolio
            </label>
            <div class="space-y-3">
              <input
                ref="portfolioInputRef"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                class="hidden"
                @change="onPortfolioSelected"
              />
              <div
                @click="!isUploading && portfolioInputRef?.click()"
                @dragover.prevent="isDraggingPortfolio = true"
                @dragleave.prevent="isDraggingPortfolio = false"
                @drop.prevent="onPortfolioDrop"
                :class="[
                  'w-full px-4 py-4 rounded-xl border border-dashed text-center text-sm transition cursor-pointer flex items-center justify-center gap-2.5',
                  isDraggingPortfolio
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-purple-500/40 bg-[#090414]/70 hover:border-amber-400 text-purple-200'
                ]"
              >
                <ImageIcon class="w-4 h-4 text-amber-400" />
                <span>คลิกเลือกไฟล์รูปภาพ หรือลากมาวางที่นี่ (Drag &amp; Drop)</span>
              </div>

              <!-- Thumbnail Previews -->
              <div v-if="portfolioImages.length > 0" class="flex flex-wrap gap-3">
                <div
                  v-for="(img, idx) in portfolioImages"
                  :key="img.id"
                  class="group relative w-20 h-24 rounded-xl overflow-hidden border border-amber-400/40 bg-slate-950 shadow-lg"
                >
                  <img
                    :src="img.previewUrl"
                    :alt="`Portfolio ${idx + 1}`"
                    class="w-full h-full object-cover"
                  />
                  <span
                    v-if="idx === 0"
                    class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-amber-400 text-[9px] font-extrabold text-slate-950"
                  >
                    หน้าปก
                  </span>
                  <div class="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      v-if="idx === 0"
                      type="button"
                      @click.stop="openCropForPortfolio(idx)"
                      class="w-5 h-5 rounded-full bg-slate-950/90 text-amber-300 flex items-center justify-center hover:bg-amber-400 hover:text-slate-950 cursor-pointer"
                      title="จัดกรอบภาพปก 16:9"
                    >
                      <Crop class="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      @click.stop="removePortfolioImage(idx)"
                      class="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-500 cursor-pointer"
                      title="ลบรูปภาพ"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- อัปโหลดเอกสารโครงงาน (PDF) -->
          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] items-start md:items-center gap-2 md:gap-4">
            <label class="text-xs sm:text-sm font-bold text-purple-100">
              อัปโหลดเอกสารโครงงาน<br class="hidden md:inline" />
              (PDF Document) <span class="text-amber-400">*</span>
            </label>
            <div>
              <input
                ref="pdfInputRef"
                type="file"
                accept=".pdf,application/pdf"
                class="hidden"
                @change="onPdfSelected"
              />
              <div
                @click="!isUploading && pdfInputRef?.click()"
                @dragover.prevent="isDraggingPdf = true"
                @dragleave.prevent="isDraggingPdf = false"
                @drop.prevent="onPdfDrop"
                :class="[
                  'w-full px-4 py-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3',
                  isDraggingPdf
                    ? 'border-amber-400 bg-amber-500/15'
                    : selectedPdfFile
                      ? 'border-emerald-400/60 bg-emerald-950/40'
                      : 'border-purple-500/40 bg-[#090414]/70 hover:border-amber-400'
                ]"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <FileText
                    :class="[
                      'w-4 h-4 shrink-0',
                      selectedPdfFile ? 'text-emerald-400' : 'text-amber-400'
                    ]"
                  />
                  <span
                    :class="[
                      'text-sm truncate',
                      selectedPdfFile ? 'font-bold text-emerald-200' : 'text-purple-200'
                    ]"
                  >
                    {{ selectedPdfFile ? selectedPdfFile.name : 'คลิกเพื่อเลือกไฟล์เอกสาร .PDF' }}
                  </span>
                </div>
                <span
                  v-if="selectedPdfFile"
                  class="text-xs font-mono text-emerald-300 shrink-0"
                >
                  {{ (selectedPdfFile.size / 1024 / 1024).toFixed(2) }} MB
                </span>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2 md:gap-4 pt-4">
            <div class="hidden md:block" />
            <div class="flex flex-wrap items-center gap-3.5">
              <button
                type="submit"
                :disabled="isUploading || uploadStatus === 'success'"
                class="px-8 py-3 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 disabled:opacity-40 text-slate-950 font-heading font-extrabold text-sm shadow-[0_0_25px_rgba(245,158,11,0.45)] transition cursor-pointer disabled:cursor-not-allowed flex items-center gap-2"
              >
                <template v-if="isUploading">
                  <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  <span>กำลังบันทึก...</span>
                </template>
                <template v-else>
                  <span>บันทึกข้อมูลโครงงาน</span>
                </template>
              </button>

              <button
                type="button"
                @click="handleCancel"
                :disabled="isUploading"
                class="px-8 py-3 rounded-full bg-purple-950/75 hover:bg-purple-900 border border-purple-500/35 text-purple-200 font-heading font-bold text-sm transition cursor-pointer disabled:opacity-50"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>

    <!-- Optional 16:9 Banner Cropper Modal for Cover Image -->
    <BannerCropperModal
      v-if="showCropperModal && rawCropDataUrl"
      :image-src="rawCropDataUrl"
      @crop="onBannerCropped"
      @cancel="showCropperModal = false"
    />
  </div>
</template>
