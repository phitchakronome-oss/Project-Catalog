<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Camera, X, Check, AlertCircle, Loader2, Crop, Sliders } from 'lucide-vue-next'
import { authService } from '~/services'
import { useAcademic } from '~/composables/useAcademic'
import type { Account } from '~/model'
import ImageCropperModal from '~/components/ImageCropperModal.vue'

const props = defineProps<{
  user: Account | null
  idAcc: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save'): void
}>()

const { majors, years, fetchMajorsAndYears } = useAcademic()

const officialMajors = [
  { idmajor: 'M01', major_name: 'วท.บ. สาขาวิทยาการคอมพิวเตอร์' },
  { idmajor: 'M02', major_name: 'วท.บ. สาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม' },
  { idmajor: 'M03', major_name: 'วท.บ. สาขาวัสดุศาสตร์อุตสาหกรรม' },
  { idmajor: 'M04', major_name: 'วท.บ. สาขาวิชาวิทยาการข้อมูลและเทคโนโลยีสารสนเทศ' }
]

const defaultYears = [
  { idyear: 'Y01', year: 'ชั้นปีที่ 1' },
  { idyear: 'Y02', year: 'ชั้นปีที่ 2' },
  { idyear: 'Y03', year: 'ชั้นปีที่ 3' },
  { idyear: 'Y04', year: 'ชั้นปีที่ 4' }
]

const displayMajors = computed(() => {
  return majors.value && majors.value.length > 0 ? majors.value : officialMajors
})

const displayYears = computed(() => {
  return years.value && years.value.length > 0 ? years.value : defaultYears
})

const name = ref(props.user?.name || '')
const surname = ref(props.user?.surname || '')
const studentId = ref(props.user?.student_id || '')
const selectedMajor = ref<string | number>(props.user?.idmajor || '')
const selectedYear = ref<string | number>(props.user?.idyear || '')

const selectedFile = ref<File | null>(null)
const previewUrl = ref<string | null>(props.user?.profile_img || null)
const rawImageSrc = ref<string>('')
const isCropperOpen = ref<boolean>(false)
const fileInput = ref<HTMLInputElement | null>(null)

const saving = ref(false)
const errorMsg = ref('')

onMounted(async () => {
  await fetchMajorsAndYears()

  // Match initial major if not set directly by idmajor
  if (!selectedMajor.value && props.user?.Major?.major_name) {
    const foundMajor = displayMajors.value.find(m => m.major_name === props.user?.Major?.major_name)
    if (foundMajor) selectedMajor.value = foundMajor.idmajor
  }

  // Match initial year if not set directly by idyear
  if (!selectedYear.value && props.user?.Year?.year) {
    const yearStr = String(props.user.Year.year).trim()
    const foundYear = displayYears.value.find(y => String(y.year).trim() === yearStr || String(y.year).includes(yearStr))
    if (foundYear) selectedYear.value = foundYear.idyear
  }
})

const triggerFileInput = () => {
  fileInput.value?.click()
}

// When a new image file is chosen, open the Cropper to set size & framing first
const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    
    // Check file size (max 10MB raw file)
    if (file.size > 10 * 1024 * 1024) {
      errorMsg.value = 'ขนาดไฟล์รูปภาพต้นฉบับต้องไม่เกิน 10 MB'
      return
    }

    rawImageSrc.value = URL.createObjectURL(file)
    isCropperOpen.value = true
    errorMsg.value = ''
  }
}

// Open cropper with existing preview image if user wants to re-adjust size
const openCropperWithCurrent = () => {
  if (previewUrl.value) {
    rawImageSrc.value = previewUrl.value
    isCropperOpen.value = true
  } else {
    triggerFileInput()
  }
}

const handleCropped = (file: File, preview: string) => {
  selectedFile.value = file
  previewUrl.value = preview
  isCropperOpen.value = false
}

const handleCancelCrop = () => {
  isCropperOpen.value = false
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleSave = async () => {
  if (!name.value.trim() || !surname.value.trim()) {
    errorMsg.value = 'กรุณากรอกชื่อและนามสกุล'
    return
  }

  saving.value = true
  errorMsg.value = ''

  try {
    let imageUrl = props.user?.profile_img || null

    // Upload new cropped avatar if chosen
    if (selectedFile.value) {
      imageUrl = await authService.uploadAvatar(selectedFile.value, props.idAcc)
      if (import.meta.client) {
        sessionStorage.setItem('profile_img', imageUrl)
      }
    }

    // Save profile updates
    await authService.updateProfile(props.idAcc, {
      name: name.value.trim(),
      surname: surname.value.trim(),
      student_id: studentId.value.trim() || undefined,
      idmajor: selectedMajor.value || undefined,
      idyear: selectedYear.value || undefined,
      profile_img: imageUrl
    })

    if (import.meta.client) {
      sessionStorage.setItem('name', name.value.trim())
      if (imageUrl) {
        sessionStorage.setItem('profile_img', imageUrl)
      }
      window.dispatchEvent(new Event('profile-updated'))
    }

    useToast().success('บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว')
    emit('save')
    emit('close')
  } catch (err: any) {
    console.error('Error updating profile:', err)
    errorMsg.value = err.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง'
    useToast().error(errorMsg.value)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
    <div
      class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto"
      @click.stop
    >
      <!-- Header -->
      <div class="flex justify-between items-center pb-4 mb-6 border-b border-slate-100">
        <div>
          <h3 class="text-xl font-black text-slate-800">แก้ไขข้อมูลส่วนตัว</h3>
          <p class="text-xs text-slate-500 mt-0.5">อัปเดตข้อมูลนักศึกษาและรูปภาพโปรไฟล์</p>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Error Alert -->
      <div
        v-if="errorMsg"
        class="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-xs font-medium flex items-center gap-2"
      >
        <AlertCircle class="w-4 h-4 shrink-0" />
        <span>{{ errorMsg }}</span>
      </div>

      <div class="space-y-5">
        <!-- Avatar Preview & Input with Crop/Resize Option -->
        <div class="flex flex-col items-center gap-3 py-2">
          <div
            @click="triggerFileInput"
            class="relative w-28 h-28 rounded-full ring-4 ring-yellow-400 ring-offset-4 overflow-hidden shadow-lg cursor-pointer group"
            title="คลิกเพื่อเลือกรูปใหม่และกำหนดขนาด"
          >
            <img
              :src="previewUrl || '/images/Exprofile.png'"
              alt="avatar preview"
              class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white backdrop-blur-[1px]">
              <Camera class="w-6 h-6 text-yellow-400 mb-0.5" />
              <span class="text-[10px] font-bold">เลือกรูป</span>
            </div>
          </div>

          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handleFileChange"
          />

          <div class="flex items-center gap-2 flex-wrap justify-center">
            <button
              type="button"
              @click="triggerFileInput"
              class="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-blue-50 transition cursor-pointer border border-blue-200"
            >
              <Camera class="w-3.5 h-3.5" />
              <span>{{ selectedFile ? 'เปลี่ยนรูปใหม่' : 'อัปโหลดรูปโปรไฟล์' }}</span>
            </button>

            <button
              v-if="previewUrl"
              type="button"
              @click="openCropperWithCurrent"
              class="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-slate-100 transition cursor-pointer border border-slate-200"
            >
              <Crop class="w-3.5 h-3.5 text-yellow-600" />
              <span>กำหนดขนาด/จัดตำแหน่งรูป</span>
            </button>
          </div>

          <p class="text-[10px] text-slate-400">
            ระบบกำหนดขนาดรูปอัตโนมัติ 512 × 512 px (อัตราส่วน 1:1, รองรับ PNG, JPG, WebP)
          </p>
        </div>

        <!-- Student ID Field -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center gap-1">
            <span>รหัสนักศึกษา (Student ID)</span>
            <span class="text-[10px] text-slate-400 font-normal">(ใช้ยืนยันตัวตนและเข้าสู่ระบบ)</span>
          </label>
          <input
            v-model="studentId"
            type="text"
            maxlength="14"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 font-mono text-xs font-medium bg-slate-50 focus:bg-white transition"
            placeholder="เช่น 056650201030-9"
          />
        </div>

        <!-- First Name & Last Name (2 Cols) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              ชื่อ <span class="text-red-500">*</span>
            </label>
            <input
              v-model="name"
              type="text"
              required
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 text-xs font-medium bg-slate-50 focus:bg-white transition"
              placeholder="ชื่อจริง"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              นามสกุล <span class="text-red-500">*</span>
            </label>
            <input
              v-model="surname"
              type="text"
              required
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 text-xs font-medium bg-slate-50 focus:bg-white transition"
              placeholder="นามสกุล"
            />
          </div>
        </div>

        <!-- Major Dropdown -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
            สาขาวิชา (4 สาขาหลัก คณะวิทยาศาสตร์และเทคโนโลยี)
          </label>
          <select
            v-model="selectedMajor"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 text-xs font-medium bg-slate-50 focus:bg-white cursor-pointer transition"
          >
            <option value="" disabled>-- เลือกสาขาวิชา --</option>
            <option v-for="m in displayMajors" :key="m.idmajor" :value="m.idmajor">
              {{ m.major_name }}
            </option>
          </select>
        </div>

        <!-- Year Dropdown -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
            ชั้นปี
          </label>
          <select
            v-model="selectedYear"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 text-xs font-medium bg-slate-50 focus:bg-white cursor-pointer transition"
          >
            <option value="" disabled>-- เลือกชั้นปี --</option>
            <option v-for="y in displayYears" :key="y.idyear" :value="y.idyear">
              {{ y.year }}
            </option>
          </select>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="mt-8 pt-4 border-t border-slate-100 flex gap-3">
        <button
          type="button"
          :disabled="saving"
          @click="emit('close')"
          class="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          :disabled="saving"
          @click="handleSave"
          class="flex-1 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-black text-xs transition shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
          <Check v-else class="w-4 h-4" />
          <span>{{ saving ? 'กำลังบันทึกข้อมูล...' : 'บันทึกการแก้ไข' }}</span>
        </button>
      </div>
    </div>

    <!-- Image Cropper Modal for sizing & positioning -->
    <ImageCropperModal
      v-if="isCropperOpen && rawImageSrc"
      :imageSrc="rawImageSrc"
      :outputSize="512"
      @crop="handleCropped"
      @cancel="handleCancelCrop"
    />
  </div>
</template>
