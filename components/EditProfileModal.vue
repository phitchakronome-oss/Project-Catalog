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

import { ACADEMIC_YEARS, FACULTY_MAJORS } from '~/utils/academicConstants'

const displayMajors = computed(() => {
  return majors.value && majors.value.length > 0 ? majors.value : FACULTY_MAJORS
})

const displayYears = computed(() => {
  return years.value && years.value.length > 0 ? years.value : ACADEMIC_YEARS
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
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in text-slate-100">
    <div
      class="sci-card rounded-3xl max-w-lg w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
      @click.stop
    >
      <!-- Header -->
      <div class="flex justify-between items-center pb-4 mb-6 border-b border-purple-500/25">
        <div>
          <h3 class="text-xl font-black text-white">แก้ไขข้อมูลส่วนตัว</h3>
          <p class="text-xs text-purple-200/75 mt-0.5">อัปเดตข้อมูลนักศึกษาและรูปภาพโปรไฟล์</p>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="w-8 h-8 rounded-full flex items-center justify-center text-purple-300 hover:text-amber-300 hover:bg-purple-900/60 transition cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Error Alert -->
      <div
        v-if="errorMsg"
        class="mb-5 p-3.5 bg-rose-950/85 border border-rose-400/50 text-rose-200 rounded-2xl text-xs font-medium flex items-center gap-2"
      >
        <AlertCircle class="w-4 h-4 shrink-0 text-rose-400" />
        <span>{{ errorMsg }}</span>
      </div>

      <div class="space-y-5">
        <!-- Avatar Preview & Input -->
        <div class="flex flex-col items-center gap-3 py-2">
          <div
            @click="triggerFileInput"
            class="relative w-28 h-28 rounded-full p-[2px] bg-gradient-to-tr from-purple-600 via-amber-400 to-yellow-300 shadow-[0_0_25px_rgba(245,158,11,0.35)] cursor-pointer group"
            title="คลิกเพื่อเลือกรูปใหม่และกำหนดขนาด"
          >
            <div class="w-full h-full rounded-full overflow-hidden bg-slate-950 relative">
              <img
                :src="previewUrl || '/images/Exprofile.png'"
                alt="avatar preview"
                class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white backdrop-blur-[1px]">
                <Camera class="w-6 h-6 text-amber-400 mb-0.5" />
                <span class="text-[10px] font-bold text-amber-200">เลือกรูป</span>
              </div>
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
              class="text-xs font-bold text-amber-300 hover:text-slate-950 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-950/80 hover:bg-amber-400 transition cursor-pointer border border-amber-400/40"
            >
              <Camera class="w-3.5 h-3.5" />
              <span>{{ selectedFile ? 'เปลี่ยนรูปใหม่' : 'อัปโหลดรูปโปรไฟล์' }}</span>
            </button>

            <button
              v-if="previewUrl"
              type="button"
              @click="openCropperWithCurrent"
              class="text-xs font-bold text-purple-200 hover:text-amber-300 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-950/60 hover:bg-purple-900 transition cursor-pointer border border-purple-500/35"
            >
              <Crop class="w-3.5 h-3.5 text-amber-400" />
              <span>กำหนดขนาด/จัดตำแหน่งรูป</span>
            </button>
          </div>

          <p class="text-[10px] text-purple-300/60">
            ระบบกำหนดขนาดรูปอัตโนมัติ 512 × 512 px (อัตราส่วน 1:1, รองรับ PNG, JPG, WebP)
          </p>
        </div>

        <!-- Student ID Field -->
        <div>
          <label class="block text-xs font-bold text-purple-200 mb-1 ml-1 flex items-center gap-1">
            <span>รหัสนักศึกษา (Student ID)</span>
            <span class="text-[10px] text-purple-300/60 font-normal">(ใช้ยืนยันตัวตนและเข้าสู่ระบบ)</span>
          </label>
          <input
            v-model="studentId"
            type="text"
            maxlength="14"
            class="w-full px-4 py-2.5 rounded-xl border border-purple-500/40 outline-none focus:border-amber-400 font-mono text-xs font-medium bg-[#090414]/90 text-white placeholder:text-purple-300/40 transition"
            placeholder="เช่น 056650201030-9"
          />
        </div>

        <!-- First Name & Last Name (2 Cols) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-purple-200 mb-1 ml-1">
              ชื่อ <span class="text-amber-400">*</span>
            </label>
            <input
              v-model="name"
              type="text"
              required
              class="w-full px-4 py-2.5 rounded-xl border border-purple-500/40 outline-none focus:border-amber-400 text-xs font-medium bg-[#090414]/90 text-white placeholder:text-purple-300/40 transition"
              placeholder="ชื่อจริง"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-purple-200 mb-1 ml-1">
              นามสกุล <span class="text-amber-400">*</span>
            </label>
            <input
              v-model="surname"
              type="text"
              required
              class="w-full px-4 py-2.5 rounded-xl border border-purple-500/40 outline-none focus:border-amber-400 text-xs font-medium bg-[#090414]/90 text-white placeholder:text-purple-300/40 transition"
              placeholder="นามสกุล"
            />
          </div>
        </div>

        <!-- Major Dropdown -->
        <div>
          <label class="block text-xs font-bold text-purple-200 mb-1 ml-1">
            สาขาวิชา (4 สาขาหลัก คณะวิทยาศาสตร์และเทคโนโลยี)
          </label>
          <select
            v-model="selectedMajor"
            class="w-full px-4 py-2.5 rounded-xl border border-purple-500/40 outline-none focus:border-amber-400 text-xs font-medium bg-[#090414]/90 text-white cursor-pointer transition"
          >
            <option value="" disabled class="bg-[#0e071c]">-- เลือกสาขาวิชา --</option>
            <option v-for="m in displayMajors" :key="m.idmajor" :value="m.idmajor" class="bg-[#0e071c] text-white">
              {{ m.major_name }}
            </option>
          </select>
        </div>

        <!-- Year Dropdown -->
        <div>
          <label class="block text-xs font-bold text-purple-200 mb-1 ml-1">
            ชั้นปี
          </label>
          <select
            v-model="selectedYear"
            class="w-full px-4 py-2.5 rounded-xl border border-purple-500/40 outline-none focus:border-amber-400 text-xs font-medium bg-[#090414]/90 text-white cursor-pointer transition"
          >
            <option value="" disabled class="bg-[#0e071c]">-- เลือกชั้นปี --</option>
            <option v-for="y in displayYears" :key="y.idyear" :value="y.idyear" class="bg-[#0e071c] text-white">
              {{ y.year }}
            </option>
          </select>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="mt-8 pt-4 border-t border-purple-500/25 flex gap-3">
        <button
          type="button"
          :disabled="saving"
          @click="emit('close')"
          class="flex-1 py-3 rounded-xl border border-purple-500/35 bg-purple-950/60 text-purple-200 font-bold text-xs hover:bg-purple-900 transition active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          :disabled="saving"
          @click="handleSave"
          class="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-slate-950 font-black text-xs transition shadow-[0_0_20px_rgba(245,158,11,0.4)] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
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
