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
import BannerCropperModal from '~/components/BannerCropperModal.vue'
import ProjectBanner from '~/components/ProjectBanner.vue'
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

type ModalTab = 'general' | 'members' | 'files' | 'danger'
const activeTab = ref<ModalTab>('general')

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

const displayMajors = computed(() => {
  return majors.value && majors.value.length > 0 ? majors.value : FACULTY_MAJORS
})

// Banner preview sheet object for ProjectBanner
const bannerPreviewSheet = computed(() => {
  if (isBannerDeleted.value) {
    return { ...props.sheet, sheet_cover: null }
  }
  return props.sheet
})

const hasCustomBanner = computed(() => {
  if (isBannerDeleted.value) return false
  if (newBannerPreviewUrl.value) return true
  return Boolean(props.sheet?.sheet_cover)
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
  if (!desc) {
    return {
      title_en: '',
      year: '',
      members: [''],
      abstract: ''
    }
  }

  let extractedEn = ''
  let extractedYear = ''
  let extractedMembers: string[] = []
  const remainingLines: string[] = []

  const lines = desc.split('\n')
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
    abstract: remainingLines.join('\n').trim()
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

  // Reset file states
  newBannerFile.value = null
  newBannerPreviewUrl.value = null
  isBannerDeleted.value = false

  newPdfFile.value = null
  isPdfDeleted.value = false
  errorMsg.value = ''
  activeTab.value = 'general'
}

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

  if (!file.type.startsWith('image/')) {
    errorMsg.value = 'กรุณาเลือกไฟล์รูปภาพเท่านั้น (.jpg, .png, .webp)'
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
  showCropperModal.value = false
  newBannerFile.value = payload.file
  newBannerPreviewUrl.value = payload.previewUrl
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

  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    errorMsg.value = 'กรุณาเลือกไฟล์เอกสารนามสกุล .PDF เท่านั้น'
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
    activeTab.value = 'general'
    errorMsg.value = 'กรุณาระบุชื่อโครงงานภาษาไทย'
    return
  }

  isSaving.value = true
  errorMsg.value = ''

  try {
    const updates: Record<string, any> = {
      sheet_name: cleanTitleTh,
      description: buildDescriptionPayload(),
      idmajor: selectedMajor.value ? Number(selectedMajor.value) : null,
      idprofessor: selectedProfessor.value ? Number(selectedProfessor.value) : null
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
        class="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        @click.self="handleClose"
      >
        <div
          class="bg-white rounded-[28px] max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200/90 overflow-hidden my-auto"
          role="dialog"
          aria-modal="true"
        >
          <!-- 1. Modal Top Header -->
          <div class="px-6 pt-5 pb-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 shadow-xs">
                <FolderKanban class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-heading text-lg font-extrabold text-slate-900 leading-tight">
                  แก้ไขข้อมูลโครงงาน
                </h3>
                <p class="text-xs text-slate-500">
                  เลือกหมวดหมู่ที่ต้องการแก้ไขได้จากแท็บด้านล่าง
                </p>
              </div>
            </div>
            <button
              type="button"
              :disabled="isSaving"
              @click="handleClose"
              class="w-9 h-9 rounded-xl hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 flex items-center justify-center transition cursor-pointer disabled:opacity-50"
              title="ปิดหน้าต่าง"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- 2. Clean Segmented Navigation Tabs -->
          <div class="px-6 py-2.5 bg-white border-b border-slate-200/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <!-- Tab 1: General Info -->
            <button
              type="button"
              @click="activeTab = 'general'"
              :class="[
                'px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer',
                activeTab === 'general'
                  ? 'bg-amber-50 text-amber-900 border border-amber-300/80 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              ]"
            >
              <FileText class="w-3.5 h-3.5" :class="activeTab === 'general' ? 'text-amber-600' : 'text-slate-400'" />
              <span>ข้อมูลทั่วไป</span>
            </button>

            <!-- Tab 2: Members -->
            <button
              type="button"
              @click="activeTab = 'members'"
              :class="[
                'px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer',
                activeTab === 'members'
                  ? 'bg-amber-50 text-amber-900 border border-amber-300/80 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              ]"
            >
              <Users class="w-3.5 h-3.5" :class="activeTab === 'members' ? 'text-amber-600' : 'text-slate-400'" />
              <span>สมาชิกกลุ่ม ({{ members.filter((m) => m.trim()).length }})</span>
            </button>

            <!-- Tab 3: Media & Files -->
            <button
              type="button"
              @click="activeTab = 'files'"
              :class="[
                'px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer',
                activeTab === 'files'
                  ? 'bg-amber-50 text-amber-900 border border-amber-300/80 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              ]"
            >
              <Upload class="w-3.5 h-3.5" :class="activeTab === 'files' ? 'text-amber-600' : 'text-slate-400'" />
              <span>ไฟล์และรูปภาพ</span>
            </button>

            <!-- Tab 4: Danger Zone -->
            <button
              v-if="canDelete"
              type="button"
              @click="activeTab = 'danger'"
              :class="[
                'px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ml-auto',
                activeTab === 'danger'
                  ? 'bg-rose-50 text-rose-800 border border-rose-300 shadow-xs'
                  : 'text-rose-600 hover:text-rose-700 hover:bg-rose-50/70'
              ]"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>ลบโครงงาน</span>
            </button>
          </div>

          <!-- 3. Modal Body: Render Current Tab -->
          <div class="p-6 overflow-y-auto flex-1 text-slate-800 min-h-[360px]">
            <!-- Error Alert -->
            <div
              v-if="errorMsg"
              class="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2.5 font-medium"
            >
              <AlertCircle class="w-4 h-4 shrink-0 text-rose-500" />
              <span>{{ errorMsg }}</span>
            </div>

            <!-- ================= TAB 1: GENERAL INFO ================= -->
            <div v-if="activeTab === 'general'" class="space-y-4">
              <!-- Thai Title -->
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-slate-700">
                  ชื่อโครงงาน (ภาษาไทย) <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="titleTh"
                  type="text"
                  required
                  placeholder="เช่น กะเพราหมูสับไข่เจียว หรือ ระบบสารสนเทศ..."
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium text-slate-900 bg-white"
                />
              </div>

              <!-- English Title -->
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-slate-700">
                  ชื่อโครงงาน (ภาษาอังกฤษ)
                </label>
                <input
                  v-model="titleEn"
                  type="text"
                  placeholder="e.g. Thai Basil Minced Pork with Fried Egg"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium text-slate-900 bg-white"
                />
              </div>

              <!-- Major, Advisor, Year -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <!-- Major -->
                <div class="space-y-1.5">
                  <label class="block text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Building2 class="w-3.5 h-3.5 text-slate-400" />
                    <span>สาขาวิชา</span>
                  </label>
                  <select
                    v-model="selectedMajor"
                    class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-800 bg-white"
                  >
                    <option value="">-- ไม่ระบุสาขา --</option>
                    <option
                      v-for="m in displayMajors"
                      :key="m.idmajor"
                      :value="m.idmajor"
                    >
                      {{ m.major_name }}
                    </option>
                  </select>
                </div>

                <!-- Advisor -->
                <div class="space-y-1.5">
                  <label class="block text-xs font-bold text-slate-700 flex items-center gap-1">
                    <User class="w-3.5 h-3.5 text-slate-400" />
                    <span>อาจารย์ที่ปรึกษา</span>
                  </label>
                  <select
                    v-model="selectedProfessor"
                    class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-800 bg-white"
                  >
                    <option value="">-- ไม่ระบุอาจารย์ --</option>
                    <option
                      v-for="p in professorsList"
                      :key="p.id"
                      :value="p.id"
                    >
                      {{ p.name }}
                    </option>
                  </select>
                </div>

                <!-- Academic Year -->
                <div class="space-y-1.5">
                  <label class="block text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Calendar class="w-3.5 h-3.5 text-slate-400" />
                    <span>ปีการศึกษา</span>
                  </label>
                  <select
                    v-model="academicYear"
                    class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-800 bg-white"
                  >
                    <option value="">-- ไม่ระบุปี --</option>
                    <option
                      v-for="yr in academicYearSuggestions"
                      :key="yr"
                      :value="yr"
                    >
                      {{ yr }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- Abstract -->
              <div class="space-y-1.5 pt-1">
                <label class="block text-xs font-bold text-slate-700 flex items-center gap-1">
                  <FileText class="w-3.5 h-3.5 text-slate-400" />
                  <span>บทคัดย่อ / คำอธิบายโครงงาน</span>
                </label>
                <textarea
                  v-model="abstractText"
                  rows="4"
                  placeholder="ระบุบทคัดย่อ หรือคำอธิบายโดยย่อของโครงงานนี้..."
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 font-normal text-slate-800 leading-relaxed bg-white"
                />
              </div>
            </div>

            <!-- ================= TAB 2: TEAM MEMBERS ================= -->
            <div v-else-if="activeTab === 'members'" class="space-y-4">
              <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h4 class="text-sm font-extrabold text-slate-900">
                    รายชื่อสมาชิกผู้จัดทำโครงการ
                  </h4>
                  <p class="text-xs text-slate-500">
                    ระบุชื่อ-นามสกุล สมาชิกทุกคนในกลุ่มโครงงานนี้
                  </p>
                </div>
                <button
                  type="button"
                  @click="addMemberField"
                  class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus class="w-3.5 h-3.5 text-amber-600" />
                  <span>เพิ่มสมาชิกใหม่</span>
                </button>
              </div>

              <!-- Members list cards -->
              <div class="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                <div
                  v-for="(member, idx) in members"
                  :key="idx"
                  class="p-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center gap-3 hover:bg-slate-100/60 transition"
                >
                  <div class="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-500 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                    {{ idx + 1 }}
                  </div>
                  <div class="flex-1">
                    <input
                      v-model="members[idx]"
                      type="text"
                      :placeholder="`ชื่อ-นามสกุล สมาชิกคนที่ ${idx + 1}`"
                      class="w-full px-3 py-1.5 rounded-lg border border-slate-200/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    @click="removeMemberField(idx)"
                    class="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition cursor-pointer shrink-0"
                    title="ลบสมาชิกคนนี้"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ================= TAB 3: FILES & MEDIA ================= -->
            <div v-else-if="activeTab === 'files'" class="space-y-5">
              <!-- Sub-card 1: Project Banner Image -->
              <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <ImageIcon class="w-4 h-4 text-amber-600" />
                    <span class="text-xs font-extrabold text-slate-900">รูปภาพแบนเนอร์ / ภาพปก (16:9)</span>
                  </div>
                  <span
                    v-if="hasCustomBanner"
                    class="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full"
                  >
                    มีรูปภาพปกที่อัปโหลด
                  </span>
                  <span
                    v-else
                    class="text-[11px] font-medium text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-full"
                  >
                    ใช้ภาพเริ่มต้นของสาขา
                  </span>
                </div>

                <!-- Banner Preview Container with ProjectBanner component -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div class="sm:col-span-7 rounded-xl overflow-hidden aspect-[16/9] w-full bg-slate-900 border border-slate-200 shadow-xs relative">
                    <ProjectBanner
                      :sheet="bannerPreviewSheet"
                      :custom-preview-url="newBannerPreviewUrl"
                      overlay="none"
                    />
                  </div>
                  <div class="sm:col-span-5 flex flex-col gap-2">
                    <button
                      type="button"
                      @click="triggerBannerSelect"
                      class="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <Upload class="w-3.5 h-3.5 text-amber-500" />
                      <span>{{ hasCustomBanner ? 'เปลี่ยนรูปภาพใหม่' : 'อัปโหลดรูปภาพปก' }}</span>
                    </button>
                    <button
                      v-if="hasCustomBanner"
                      type="button"
                      @click="handleDeleteBanner"
                      class="w-full px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                      <span>ลบรูปภาพที่เคยอัปโหลด</span>
                    </button>
                    <p class="text-[11px] text-slate-400 text-center leading-tight">
                      แนะนำขนาด 1200 × 630 px
                    </p>
                  </div>
                </div>

                <input
                  ref="bannerInputRef"
                  type="file"
                  class="hidden"
                  accept="image/jpeg,image/png,image/webp"
                  @change="onBannerFileSelected"
                />
              </div>

              <!-- Sub-card 2: Project PDF Document -->
              <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <FileText class="w-4 h-4 text-rose-600" />
                    <span class="text-xs font-extrabold text-slate-900">ไฟล์เอกสารรูปเล่มโครงงาน (PDF)</span>
                  </div>
                  <span
                    v-if="hasPdf"
                    class="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full"
                  >
                    มีไฟล์เอกสาร PDF
                  </span>
                  <span
                    v-else
                    class="text-[11px] font-bold text-rose-600 bg-rose-100/80 px-2 py-0.5 rounded-full"
                  >
                    ไม่มีไฟล์เอกสาร PDF
                  </span>
                </div>

                <!-- PDF Details Card -->
                <div
                  v-if="hasPdf"
                  class="p-3 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                      <FileText class="w-4 h-4" />
                    </div>
                    <div class="min-w-0">
                      <p class="text-xs font-extrabold text-slate-800 truncate">
                        {{ currentPdfName }}
                      </p>
                      <p class="text-[11px] text-slate-400">
                        {{ newPdfFile ? 'ไฟล์ใหม่ที่เลือกพร้อมอัปเดต' : 'ไฟล์ PDF เดิมบนคลาวด์' }}
                      </p>
                    </div>
                  </div>

                  <div class="flex items-center gap-1.5 shrink-0 w-full sm:w-auto justify-end">
                    <a
                      v-if="props.sheet?.file_url && !newPdfFile"
                      :href="props.sheet.file_url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1"
                    >
                      <Eye class="w-3 h-3 text-amber-500" />
                      <span>เปิดดู</span>
                    </a>
                    <button
                      type="button"
                      @click="triggerPdfSelect"
                      class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw class="w-3 h-3 text-slate-500" />
                      <span>เปลี่ยนไฟล์</span>
                    </button>
                    <button
                      type="button"
                      @click="handleDeletePdf"
                      class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 class="w-3 h-3" />
                      <span>ลบไฟล์ PDF</span>
                    </button>
                  </div>
                </div>

                <!-- Empty State for PDF -->
                <div
                  v-else
                  class="p-4 rounded-xl border border-dashed border-slate-300 text-center bg-white"
                >
                  <p class="text-xs font-bold text-slate-600 mb-2">
                    โครงงานนี้ยังไม่มีไฟล์เอกสาร PDF
                  </p>
                  <button
                    type="button"
                    @click="triggerPdfSelect"
                    class="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Upload class="w-3.5 h-3.5" />
                    <span>อัปโหลดไฟล์ PDF (.pdf)</span>
                  </button>
                </div>

                <input
                  ref="pdfInputRef"
                  type="file"
                  class="hidden"
                  accept="application/pdf"
                  @change="onPdfFileSelected"
                />
              </div>
            </div>

            <!-- ================= TAB 4: DANGER ZONE ================= -->
            <div v-else-if="activeTab === 'danger'" class="space-y-4">
              <div class="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 space-y-4">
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
                    class="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
                  >
                    <Trash2 class="w-4 h-4" />
                    <span>ยืนยันเพื่อลบโครงงานนี้ถาวร</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 4. Modal Footer -->
          <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
            <div class="text-xs text-slate-400">
              * การเปลี่ยนแปลงจะมีผลเมื่อกดบันทึก
            </div>
            <div class="flex items-center gap-2.5">
              <button
                type="button"
                :disabled="isSaving"
                @click="handleClose"
                class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                :disabled="isSaving"
                @click="handleSave"
                class="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5 font-heading"
              >
                <Loader2 v-if="isSaving" class="w-3.5 h-3.5 animate-spin" />
                <Save v-else class="w-3.5 h-3.5" />
                <span>{{ isSaving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข' }}</span>
              </button>
            </div>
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
  </div>
</template>
