<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  X,
  FolderKanban,
  AlertCircle,
  Loader2,
  Save,
  Trash2,
  GraduationCap,
  Building2,
  User,
  Users,
  FileText,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Plus,
  RefreshCw,
  Eye,
  Sliders,
  AlertTriangle
} from 'lucide-vue-next'
import { sheetService } from '~/services'
import { useAcademic } from '~/composables/useAcademic'
import { useProfessors } from '~/composables/useProfessors'
import { FACULTY_MAJORS } from '~/utils/academicConstants'
import { parsePortfolioFromDescription, appendPortfolioToDescription, type SavedPortfolioItem } from '~/utils/portfolioMeta'
import { MAX_IMAGE_BYTES, formatFileSize, validateImageFile, validatePdfFile } from '~/utils/fileValidation'
import BannerCropperModal from '~/components/BannerCropperModal.vue'
import ImageEditorModal from '~/components/ImageEditorModal.vue'
import ProjectBanner from '~/components/ProjectBanner.vue'
import ThesisCover from '~/components/ThesisCover.vue'
import type { Sheet, Major, Professor } from '~/model'

const props = defineProps<{
  sheet: Sheet | null
  isOpen: boolean
  canDelete?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved', updated: any): void
  (e: 'request-delete'): void
}>()

type ModalTab = 'abstract' | 'portfolio' | 'danger'
const activeTab = ref<ModalTab>('abstract')

// Portfolio Gallery Composer State
interface PortfolioPostItem {
  id: string
  file?: File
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

const { majors, fetchMajorsAndYears } = useAcademic()
const { fetchAllProfessors } = useProfessors()

const professorsList = ref<{ id: string | number; name: string }[]>([])
const isSaving = ref(false)
const errorMsg = ref('')

// Form State
const titleTh = ref('')
const titleEn = ref('')
const academicYear = ref('')
const selectedMajor = ref<string | number>('')
const selectedProfessor = ref<string | number>('')
const members = ref<string[]>([''])
const abstractText = ref('')

// Academic Year Suggestions
const nowYr = new Date().getFullYear()
const defaultBuddhistYear = nowYr > 2400 ? nowYr : nowYr + 543
const academicYearSuggestions = computed(() =>
  Array.from({ length: 7 }, (_, i) => String(defaultBuddhistYear + 1 - i))
)

// Banner / Cover image state
const bannerInputRef = ref<HTMLInputElement | null>(null)
const rawBannerDataUrl = ref('')
const showCropperModal = ref(false)
const newBannerFile = ref<File | null>(null)
const newBannerPreviewUrl = ref<string | null>(null)
const isBannerDeleted = ref(false)

// PDF file state
const pdfInputRef = ref<HTMLInputElement | null>(null)
const newPdfFile = ref<File | null>(null)
const isPdfDeleted = ref(false)

// Optional Poster state (for home & catalog POSTER card)
const posterInputRef = ref<HTMLInputElement | null>(null)
const existingPosterUrl = ref('')
const newPosterFile = ref<File | null>(null)
const newPosterPreviewUrl = ref<string | null>(null)
const isPosterDeleted = ref(false)
const showPosterEditor = ref(false)

const effectivePosterPreview = computed(() => {
  if (isPosterDeleted.value) return ''
  return newPosterPreviewUrl.value || existingPosterUrl.value || ''
})

const posterStatusLabel = computed(() => {
  if (newPosterPreviewUrl.value) return 'โปสเตอร์ใหม่ (รอการบันทึก)'
  if (effectivePosterPreview.value) return 'กำลังใช้โปสเตอร์ที่อัปโหลดเอง'
  return 'กำลังใช้ปกเล่มโครงงานอัตโนมัติ'
})

const onPosterFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  const err = validateImageFile(file, 'โปสเตอร์')
  if (err) {
    errorMsg.value = err
    return
  }
  errorMsg.value = ''
  newPosterFile.value = file
  newPosterPreviewUrl.value = URL.createObjectURL(file)
  isPosterDeleted.value = false
}

const onPosterEdited = (payload: { file: File; previewUrl: string; orientation: 'portrait' | 'landscape' }) => {
  showPosterEditor.value = false
  if (payload.file.size > MAX_IMAGE_BYTES) {
    errorMsg.value = `ไฟล์โปสเตอร์หลังปรับขนาดมีขนาด ${formatFileSize(payload.file.size)} เกินกำหนด (สูงสุด 5 MB)`
    return
  }
  errorMsg.value = ''
  newPosterFile.value = payload.file
  newPosterPreviewUrl.value = payload.previewUrl
  isPosterDeleted.value = false
}

const handleRemovePoster = () => {
  newPosterFile.value = null
  newPosterPreviewUrl.value = null
  isPosterDeleted.value = true
}

const displayMajors = computed(() => {
  return majors.value && majors.value.length > 0 ? majors.value : FACULTY_MAJORS
})

// Banner preview sheet object for ProjectBanner
const bannerPreviewSheet = computed(() => {
  const base = {
    ...props.sheet,
    idmajor: selectedMajor.value ? Number(selectedMajor.value) : props.sheet?.idmajor
  }
  if (isBannerDeleted.value) {
    return { ...base, sheet_cover: null }
  }
  return base
})

const hasCustomBanner = computed(() => {
  if (isBannerDeleted.value) return false
  if (newBannerPreviewUrl.value) return true
  return Boolean(props.sheet?.sheet_cover)
})

const bannerStatusLabel = computed(() => {
  if (newBannerPreviewUrl.value) return 'รูปหน้าปกใหม่ (รอการบันทึก)'
  if (props.sheet?.sheet_cover && !isBannerDeleted.value) return 'กำลังใช้รูปหน้าปกที่อัปโหลดเอง'
  return 'กำลังใช้รูปหน้าปกอัตโนมัติของสาขา'
})

// Current PDF status
const hasPdf = computed(() => {
  if (isPdfDeleted.value) return false
  if (newPdfFile.value) return true
  return Boolean(props.sheet?.file_url || props.sheet?.file_path)
})

const currentPdfName = computed(() => {
  if (newPdfFile.value) {
    return newPdfFile.value.name
  }
  if (props.sheet?.file_path) {
    const raw = props.sheet.file_path
    return raw.includes('/') ? raw.split('/').pop() : raw
  }
  return 'เอกสารโครงงาน.pdf'
})

// Parse existing description into parts
const parseDescriptionPayload = (desc?: string | null) => {
  const { cleanDescription, items: portfolioItems } = parsePortfolioFromDescription(desc)
  if (!cleanDescription) {
    return {
      title_en: '',
      year: '',
      members: [''],
      abstract: '',
      portfolioItems
    }
  }

  let extractedEn = ''
  let extractedYear = ''
  let extractedMembers: string[] = []
  const remainingLines: string[] = []

  const lines = cleanDescription.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line.startsWith('ชื่อโครงการภาษาอังกฤษ:')) {
      extractedEn = line.replace('ชื่อโครงการภาษาอังกฤษ:', '').trim()
    } else if (line.startsWith('ปีการศึกษา:')) {
      extractedYear = line.replace('ปีการศึกษา:', '').trim()
    } else if (line.startsWith('ผู้จัดทำโครงการ:')) {
      const raw = line.replace('ผู้จัดทำโครงการ:', '').trim()
      extractedMembers = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    } else {
      remainingLines.push(lines[i])
    }
  }

  // Fallback to account name if no members in description
  if (extractedMembers.length === 0) {
    const acc = props.sheet?.Account
    if (acc?.name || acc?.surname) {
      extractedMembers = [`${acc.name || ''} ${acc.surname || ''}`.trim()]
    } else {
      extractedMembers = ['']
    }
  }

  return {
    title_en: extractedEn,
    year: extractedYear,
    members: extractedMembers,
    abstract: remainingLines.join('\n').trim(),
    portfolioItems,
    posterUrl: parsePortfolioFromDescription(desc).posterUrl
  }
}

const syncFormFromSheet = () => {
  if (!props.sheet) return

  titleTh.value = props.sheet.sheet_name || ''
  selectedMajor.value = props.sheet.idmajor || props.sheet.Major?.idmajor || ''
  selectedProfessor.value = props.sheet.idprofessor || props.sheet.Professor?.idprofessor || ''

  const parsed = parseDescriptionPayload(props.sheet.description)
  titleEn.value = parsed.title_en
  academicYear.value = parsed.year || String(defaultBuddhistYear)
  members.value = parsed.members.length > 0 ? [...parsed.members] : ['']
  abstractText.value = parsed.abstract

  portfolioPosts.value = parsed.portfolioItems.map((item, idx) => ({
    id: `saved_${idx}_${Date.now()}`,
    previewUrl: item.url,
    caption: item.caption || '',
    orientation: item.orientation || 'portrait'
  }))
  showPortfolioComposer.value = portfolioPosts.value.length === 0
  clearPortfolioDraft()

  // Reset file states
  newBannerFile.value = null
  newBannerPreviewUrl.value = null
  isBannerDeleted.value = false

  newPdfFile.value = null
  isPdfDeleted.value = false

  existingPosterUrl.value = parsed.posterUrl || ''
  newPosterFile.value = null
  newPosterPreviewUrl.value = null
  isPosterDeleted.value = false
  showPosterEditor.value = false

  errorMsg.value = ''
  activeTab.value = 'abstract'
}

watch(errorMsg, (val) => {
  if (val) {
    useToast().error(val)
  }
})

watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      syncFormFromSheet()
    }
  }
)

watch(
  () => props.sheet,
  () => {
    if (props.isOpen) {
      syncFormFromSheet()
    }
  }
)

onMounted(async () => {
  try {
    const [{ majors: majData }, profData] = await Promise.all([
      fetchMajorsAndYears(),
      fetchAllProfessors()
    ])
    if (profData && Array.isArray(profData)) {
      professorsList.value = profData.map((p: Professor) => ({
        id: p.idprofessor,
        name: `${p.name || ''} ${p.surname || ''}`.replace(/\s+/g, ' ').trim() || 'ไม่ระบุชื่อ'
      }))
    }
  } catch (err) {
    console.error('Failed to load academic data for edit project modal:', err)
  }
})

// Member actions
const addMemberField = () => {
  members.value.push('')
}

const removeMemberField = (index: number) => {
  if (members.value.length <= 1) {
    members.value[0] = ''
    return
  }
  members.value.splice(index, 1)
}

// Banner actions
const triggerBannerSelect = () => {
  bannerInputRef.value?.click()
}

const onBannerFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const err = validateImageFile(file, 'หน้าปก')
  if (err) {
    errorMsg.value = err
    target.value = ''
    return
  }
  errorMsg.value = ''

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

const onBannerCropped = (file: File, previewUrl: string) => {
  showCropperModal.value = false
  if (!file) return
  if (file.size > MAX_IMAGE_BYTES) {
    errorMsg.value = `ไฟล์หน้าปกหลังครอปมีขนาด ${formatFileSize(file.size)} เกินกำหนด (สูงสุด 5 MB)`
    return
  }
  errorMsg.value = ''
  newBannerFile.value = file
  newBannerPreviewUrl.value = previewUrl
  isBannerDeleted.value = false
}

const handleDeleteBanner = () => {
  newBannerFile.value = null
  newBannerPreviewUrl.value = null
  isBannerDeleted.value = true
}

// PDF actions
const triggerPdfSelect = () => {
  pdfInputRef.value?.click()
}

const onPdfFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const err = validatePdfFile(file)
  if (err) {
    errorMsg.value = err
    target.value = ''
    return
  }

  newPdfFile.value = file
  isPdfDeleted.value = false
  errorMsg.value = ''
  target.value = ''
}

const handleDeletePdf = () => {
  newPdfFile.value = null
  isPdfDeleted.value = true
}

// Build final description payload
const buildDescriptionPayload = (): string | null => {
  const parts: string[] = []
  const en = titleEn.value.trim()
  const yr = academicYear.value.trim()
  const validMembers = members.value.map((m) => m.trim()).filter(Boolean)
  const abs = abstractText.value.trim()

  if (en) {
    parts.push(`ชื่อโครงการภาษาอังกฤษ: ${en}`)
  }
  if (yr) {
    parts.push(`ปีการศึกษา: ${yr}`)
  }
  if (validMembers.length > 0) {
    parts.push(`ผู้จัดทำโครงการ: ${validMembers.join(', ')}`)
  }
  if (abs) {
    if (parts.length > 0) parts.push('')
    parts.push(abs)
  }

  return parts.length > 0 ? parts.join('\n') : null
}

const handleSave = async () => {
  if (!props.sheet?.idsheet || isSaving.value) return

  const cleanTitleTh = titleTh.value.trim()
  if (!cleanTitleTh) {
    activeTab.value = 'abstract'
    errorMsg.value = 'กรุณาระบุชื่อโครงงานภาษาไทย'
    return
  }

  isSaving.value = true
  errorMsg.value = ''

  try {
    const finalPortfolioItems: SavedPortfolioItem[] = await Promise.all(
      portfolioPosts.value.map(async (post) => {
        const url = post.file ? await sheetService.uploadBanner(post.file) : post.previewUrl
        return {
          url,
          caption: post.caption,
          orientation: post.orientation
        }
      })
    )

    let finalPosterUrl = existingPosterUrl.value
    if (newPosterFile.value) {
      finalPosterUrl = await sheetService.uploadBanner(newPosterFile.value)
    } else if (isPosterDeleted.value) {
      finalPosterUrl = ''
    }

    const updates: Record<string, any> = {
      sheet_name: cleanTitleTh,
      description: appendPortfolioToDescription(buildDescriptionPayload(), finalPortfolioItems, finalPosterUrl),
      idmajor: selectedMajor.value
        ? Number.isNaN(Number(selectedMajor.value))
          ? selectedMajor.value
          : Number(selectedMajor.value)
        : null,
      idprofessor: selectedProfessor.value || null
    }

    // 1. Banner changes
    if (newBannerFile.value) {
      const uploadedBannerUrl = await sheetService.uploadBanner(newBannerFile.value)
      updates.sheet_cover = uploadedBannerUrl
    } else if (isBannerDeleted.value) {
      updates.sheet_cover = null
    }

    // 2. PDF changes
    if (newPdfFile.value) {
      const { fileName, publicUrl } = await sheetService.uploadFile(newPdfFile.value)
      updates.file_path = fileName
      updates.file_url = publicUrl
    } else if (isPdfDeleted.value) {
      updates.file_path = null
      updates.file_url = null
    }

    await sheetService.update(props.sheet.idsheet, updates)
    emit('saved', updates)
    emit('close')
  } catch (err: any) {
    console.error('Failed to update project:', err)
    errorMsg.value = err?.data?.statusMessage || err?.message || 'ไม่สามารถบันทึกการแก้ไขโครงงานได้'
  } finally {
    isSaving.value = false
  }
}

const handleClose = () => {
  if (isSaving.value) return
  emit('close')
}
</script>

<template>
  <div>
    <!-- Main Edit Modal -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        @click.self="handleClose"
      >
        <div
          class="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200/90 overflow-hidden my-auto"
          role="dialog"
          aria-modal="true"
        >
          <!-- Top Header -->
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <FolderKanban class="w-4 h-4" />
              </div>
              <div>
                <h3 class="font-heading text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                  แก้ไขข้อมูลโครงงาน
                </h3>
                <p class="text-[11px] text-slate-500">
                  ปรับปรุงข้อมูลโครงงาน ภาพหน้าปก บทคัดย่อ และไฟล์เอกสาร PDF
                </p>
              </div>
            </div>
            <button
              type="button"
              :disabled="isSaving"
              @click="handleClose"
              class="w-9 h-9 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition cursor-pointer disabled:opacity-50"
              title="ปิดหน้าต่าง"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Pinned Error Alert (always visible regardless of scroll) -->
          <div
            v-if="errorMsg"
            class="mx-6 mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center justify-between gap-2.5 font-medium shrink-0 shadow-xs"
          >
            <div class="flex items-center gap-2.5">
              <AlertCircle class="w-4 h-4 shrink-0 text-rose-500" />
              <span>{{ errorMsg }}</span>
            </div>
            <button
              type="button"
              @click="errorMsg = ''"
              class="text-rose-400 hover:text-rose-700 p-0.5 rounded-lg transition cursor-pointer shrink-0"
              title="ปิดการแจ้งเตือน"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 sm:p-8 overflow-y-auto flex-1 text-slate-800 space-y-8">
            <!-- TOP SECTION: 2-Column Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <!-- LEFT COLUMN: Project Info & Members -->
              <div class="lg:col-span-6 space-y-4">
                <!-- ชื่อโครงงาน * -->
                <div class="space-y-1.5">
                  <label class="block text-xs font-bold text-slate-700">
                    ชื่อโครงงาน <span class="text-rose-500">*</span>
                  </label>
                  <input
                    v-model="titleTh"
                    type="text"
                    placeholder="กรอกชื่อโครงงาน.."
                    class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 transition"
                  />
                </div>

                <!-- ชื่อโครงงานภาษาอังกฤษ (ไม่บังคับ) -->
                <div class="space-y-1.5">
                  <label class="block text-xs font-bold text-slate-600">
                    ชื่อโครงงานภาษาอังกฤษ (ไม่บังคับ)
                  </label>
                  <input
                    v-model="titleEn"
                    type="text"
                    placeholder="Project Title in English (optional)..."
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
                        class="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 transition"
                      />
                      <button
                        v-if="members.length > 1"
                        type="button"
                        @click="removeMemberField(index)"
                        class="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer shrink-0"
                        title="ลบรายชื่อ"
                      >
                        <X class="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <!-- สาขาวิชา -->
                <div class="space-y-1.5">
                  <label class="block text-xs font-bold text-slate-700">สาขาวิชา</label>
                  <select
                    v-model="selectedMajor"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 transition cursor-pointer"
                  >
                    <option value="">เลือกสาขาวิชา</option>
                    <option v-for="m in displayMajors" :key="m.idmajor" :value="m.idmajor">
                      {{ m.major_name }}
                    </option>
                  </select>
                </div>

                <!-- อาจารย์ที่ปรึกษาโครงงาน / ปีการศึกษาที่เข้าเรียน -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div class="sm:col-span-7 space-y-1.5">
                    <label class="block text-xs font-bold text-slate-700">อาจารย์ที่ปรึกษาโครงงาน</label>
                    <select
                      v-model="selectedProfessor"
                      class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 transition cursor-pointer"
                    >
                      <option value="">เลือกอาจารย์ที่ปรึกษา</option>
                      <option v-for="p in professorsList" :key="p.id" :value="p.id">
                        {{ p.name }}
                      </option>
                    </select>
                  </div>

                  <div class="sm:col-span-5 space-y-1.5">
                    <label class="block text-xs font-bold text-slate-700">ปีการศึกษาที่เข้าเรียน</label>
                    <select
                      v-model="academicYear"
                      class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 transition cursor-pointer"
                    >
                      <option value="">เลือกปีที่เข้าเรียน</option>
                      <option v-for="yr in academicYearSuggestions" :key="yr" :value="yr">
                        {{ yr }}
                      </option>
                    </select>
                    <p class="text-[11px] text-slate-400 leading-tight">
                      ระบุปี พ.ศ. ที่เข้าศึกษา (เช่น รหัส 66 เลือก 2566)
                    </p>
                  </div>
                </div>
              </div>

              <!-- RIGHT COLUMN: Horizontal Cover Image Dropzone -->
              <div class="lg:col-span-6">
                <input
                  ref="bannerInputRef"
                  type="file"
                  class="hidden"
                  accept="image/png,image/jpeg,image/webp"
                  @change="onBannerFileSelected"
                />

                <div
                  class="relative w-full min-h-[290px] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/40 hover:border-slate-300 transition-all flex flex-col items-center justify-center p-4 sm:p-5 text-center overflow-hidden"
                >
                  <div class="w-full space-y-3">
                    <div class="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs">
                      <ProjectBanner
                        :sheet="bannerPreviewSheet"
                        :custom-preview-url="newBannerPreviewUrl"
                        overlay="none"
                      />
                      <div
                        :class="[
                          'absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-sm shadow-xs border',
                          hasCustomBanner
                            ? 'bg-emerald-950/75 text-emerald-200 border-emerald-400/30'
                            : 'bg-slate-950/75 text-amber-200 border-amber-400/30'
                        ]"
                      >
                        {{ bannerStatusLabel }}
                      </div>
                    </div>

                    <p class="text-[11px] text-slate-500">
                      รองรับไฟล์ PNG, JPG, WEBP ขนาดไม่เกิน 5 MB (แนะนำ 16:9 • 1280 × 720 px)
                    </p>

                    <div class="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        @click="triggerBannerSelect"
                        class="px-4 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      >
                        <RefreshCw v-if="hasCustomBanner" class="w-3.5 h-3.5" />
                        <Upload v-else class="w-3.5 h-3.5" />
                        <span>{{ hasCustomBanner ? 'เปลี่ยนรูปภาพ' : 'อัปโหลดรูปหน้าปกใหม่' }}</span>
                      </button>
                      <button
                        v-if="hasCustomBanner"
                        type="button"
                        @click="handleDeleteBanner"
                        class="px-4 py-1.5 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                        <span>ใช้หน้าปกอัตโนมัติ</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- BOTTOM SECTION: Tabs + Abstract/Portfolio & PDF -->
            <div class="space-y-5">
              <!-- Tab Header -->
              <div class="border-b border-slate-200 flex items-center gap-6">
                <button
                  type="button"
                  @click="activeTab = 'abstract'"
                  :class="[
                    'relative pb-3 text-xs sm:text-sm font-bold transition cursor-pointer',
                    activeTab === 'abstract' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
                  ]"
                >
                  <span>Abstract</span>
                  <span
                    v-if="activeTab === 'abstract'"
                    class="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-amber-500"
                  />
                </button>
                <button
                  type="button"
                  @click="activeTab = 'portfolio'"
                  :class="[
                    'relative pb-3 text-xs sm:text-sm font-bold transition cursor-pointer',
                    activeTab === 'portfolio' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
                  ]"
                >
                  <span>Portfolio</span>
                  <span
                    v-if="activeTab === 'portfolio'"
                    class="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-amber-500"
                  />
                </button>
                <button
                  v-if="canDelete"
                  type="button"
                  @click="activeTab = 'danger'"
                  :class="[
                    'relative pb-3 text-xs sm:text-sm font-bold transition cursor-pointer ml-auto',
                    activeTab === 'danger' ? 'text-rose-600' : 'text-rose-500/80 hover:text-rose-600'
                  ]"
                >
                  <span>ลบโครงงาน</span>
                  <span
                    v-if="activeTab === 'danger'"
                    class="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-rose-500"
                  />
                </button>
              </div>

              <!-- Tab Content -->
              <div v-if="activeTab === 'danger'" class="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 space-y-4">
                <div class="flex items-start gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <AlertTriangle class="w-5 h-5" />
                  </div>
                  <div>
                    <h4 class="text-sm font-extrabold text-rose-900">
                      โซนอันตราย: ลบโครงงานนี้ออกจากระบบ
                    </h4>
                    <p class="text-xs text-rose-700/90 mt-1 leading-relaxed">
                      การดำเนินการนี้จะลบข้อมูลโครงงานทั้งหมด รวมถึงไฟล์ PDF และภาพประกอบออกจากฐานข้อมูลอย่างถาวร โดยไม่สามารถกู้คืนได้อีก
                    </p>
                  </div>
                </div>
                <div class="pt-2 border-t border-rose-200/70 flex justify-end">
                  <button
                    type="button"
                    :disabled="isSaving"
                    @click="emit('request-delete')"
                    class="px-5 py-2 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
                  >
                    <Trash2 class="w-4 h-4" />
                    <span>ยืนยันเพื่อลบโครงงานนี้ถาวร</span>
                  </button>
                </div>
              </div>

              <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                <!-- LEFT: Abstract or Portfolio -->
                <div class="lg:col-span-8 space-y-4">
                  <template v-if="activeTab === 'abstract'">
                    <div class="space-y-2">
                      <label class="block text-xs sm:text-sm font-bold text-slate-800">
                        คำนำ / บทคัดย่อ (Abstract)
                      </label>
                      <textarea
                        v-model="abstractText"
                        rows="8"
                        placeholder="กรอกบทคัดย่อหรือรายละเอียดโครงงาน..."
                        class="w-full p-4 rounded-2xl bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-slate-800 placeholder:text-slate-400 leading-relaxed resize-y transition"
                      />
                    </div>
                  </template>

                  <template v-else>
                    <!-- Portfolio Header + Plus Button -->
                    <div class="flex items-center justify-between gap-3">
                      <h4 class="text-sm sm:text-base font-extrabold text-slate-900">
                        รูปภาพผลงาน (Portfolio)
                      </h4>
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
                          'w-full min-h-[190px] rounded-xl border border-slate-200 bg-slate-50/40 flex items-center justify-center p-4 transition',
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
                              <Sliders class="w-3 h-3 text-amber-400" />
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
                    ไฟล์เอกสารโครงงาน (PDF)
                  </label>
                  <input
                    ref="pdfInputRef"
                    type="file"
                    class="hidden"
                    accept="application/pdf"
                    @change="onPdfFileSelected"
                  />

                  <div
                    v-if="!hasPdf"
                    @click="triggerPdfSelect"
                    class="w-full min-h-[210px] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/40 hover:border-slate-300 p-5 flex flex-col items-center justify-center text-center transition cursor-pointer"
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

                  <div
                    v-else
                    class="relative w-full min-h-[210px] rounded-2xl border border-slate-200 bg-white p-5 flex flex-col items-center justify-center text-center shadow-2xs"
                  >
                    <button
                      type="button"
                      @click="handleDeletePdf"
                      class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <X class="w-3 h-3" />
                      <span>ลบไฟล์</span>
                    </button>

                    <div
                      @click="triggerPdfSelect"
                      class="w-16 h-20 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-rose-500 mb-3 mt-2 cursor-pointer hover:border-amber-400 transition shadow-2xs"
                      title="คลิกเพื่อเปลี่ยนไฟล์ PDF"
                    >
                      <FileText class="w-7 h-7" />
                      <span class="text-[9px] font-extrabold uppercase tracking-wider mt-1 text-slate-500">PDF</span>
                    </div>

                    <p class="text-xs font-extrabold text-slate-800 break-all line-clamp-2 px-2">
                      {{ currentPdfName }}
                    </p>
                    <p class="text-[11px] text-slate-500 mt-1">
                      {{ newPdfFile ? `${(newPdfFile.size / 1024 / 1024).toFixed(1)} MB • อัปโหลดแล้ว` : 'อัปโหลดแล้ว' }}
                    </p>
                  </div>

                  <!-- Optional Poster Management -->
                  <div class="pt-4 mt-4 border-t border-slate-200/80 space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                      <label class="block text-xs sm:text-sm font-bold text-slate-800">
                        โปสเตอร์แสดงหน้าแรก (ไม่บังคับ)
                      </label>
                    </div>
                    <input
                      ref="posterInputRef"
                      type="file"
                      class="hidden"
                      accept="image/jpeg,image/png,image/webp"
                      @change="onPosterFileSelected"
                    />
                    <div class="rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 flex flex-col items-center text-center gap-2.5">
                      <div class="relative w-32 aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-2xs">
                        <img
                          v-if="effectivePosterPreview"
                          :src="effectivePosterPreview"
                          alt="Poster preview"
                          class="w-full h-full object-cover"
                        />
                        <ThesisCover
                          v-else
                          :sheet="props.sheet"
                          size="sm"
                          :force-book-style="true"
                          class="w-full h-full"
                        />
                      </div>
                      <span
                        :class="[
                          'px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
                          effectivePosterPreview
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        ]"
                      >
                        {{ posterStatusLabel }}
                      </span>
                      <p class="text-[10px] text-slate-400 leading-tight">
                        รองรับ .JPG, .PNG, .WEBP ไม่เกิน 5 MB
                      </p>
                      <div class="flex flex-wrap items-center justify-center gap-1.5 w-full">
                        <button
                          type="button"
                          @click="posterInputRef?.click()"
                          class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-amber-400 text-[11px] font-bold text-slate-700 transition cursor-pointer flex items-center gap-1 shadow-2xs"
                        >
                          <ImageIcon class="w-3 h-3" />
                          <span>{{ effectivePosterPreview ? 'เปลี่ยนโปสเตอร์' : 'อัปโหลดโปสเตอร์' }}</span>
                        </button>
                        <button
                          v-if="effectivePosterPreview"
                          type="button"
                          @click="showPosterEditor = true"
                          class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                        >
                          <Sliders class="w-3 h-3 text-amber-400" />
                          <span>หมุน / ปรับขนาด</span>
                        </button>
                        <button
                          v-if="effectivePosterPreview"
                          type="button"
                          @click="handleRemovePoster"
                          class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 class="w-3 h-3" />
                          <span>ใช้ปกอัตโนมัติ</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
            <button
              type="button"
              :disabled="isSaving"
              @click="handleClose"
              class="px-5 py-2.5 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              :disabled="isSaving"
              @click="handleSave"
              class="px-6 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Loader2 v-if="isSaving" class="w-3.5 h-3.5 animate-spin" />
              <Save v-else class="w-3.5 h-3.5" />
              <span>{{ isSaving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 16:9 Banner Cropper Modal for Image Edits -->
    <BannerCropperModal
      v-if="showCropperModal && rawBannerDataUrl"
      :image-src="rawBannerDataUrl"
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
      v-if="showPosterEditor && effectivePosterPreview"
      :image-src="effectivePosterPreview"
      initial-orientation="portrait"
      @save="onPosterEdited"
      @cancel="showPosterEditor = false"
    />
  </div>
</template>
