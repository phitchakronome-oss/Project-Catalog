<template>
  <div class="relative min-h-screen flex flex-col justify-center items-center overflow-x-hidden font-sans py-12 px-4">
    <!-- Background & Overlay -->
    <div class="absolute inset-0 z-0">
      <div
        class="absolute inset-0 bg-cover bg-center"
        :style="{ backgroundImage: `url(${heroImages[0]})` }"
      />
      <div class="absolute inset-0 bg-black/75 backdrop-blur-[2px]" />
    </div>

    <!-- Back Button -->
    <NuxtLink
      to="/"
      class="absolute top-6 left-6 sm:top-8 sm:left-8 z-20 bg-white/95 hover:bg-amber-500 text-slate-900 hover:text-white px-5 py-2.5 rounded-full font-bold transition shadow-lg text-xs flex items-center gap-2 active:scale-95"
    >
      <span>←</span> กลับหน้าหลัก
    </NuxtLink>

    <!-- Auth Card -->
    <div class="relative z-20 bg-white p-6 sm:p-10 rounded-[28px] shadow-2xl w-full max-w-lg border border-slate-100 my-8 transition-all overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-500 to-amber-400" />

      <!-- Logo & Header -->
      <div class="text-center mb-6 pt-1">
        <NuxtLink to="/" class="inline-flex items-center justify-center gap-2.5 mb-3">
          <div class="w-10 h-10 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm bg-white">
            <img src="/images/logosci.jpg" alt="RMUTP.SCI" class="w-full h-full object-cover" />
          </div>
          <span class="font-heading text-2xl font-black text-slate-900 tracking-tight">
            RMUTP.<span class="text-amber-500">SCI</span>
          </span>
        </NuxtLink>
        <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
          {{ isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิกนักศึกษา' }}
        </h2>
        <p class="text-slate-500 text-xs mt-1 font-medium">
          {{ isLogin ? 'ยินดีต้อนรับสู่ระบบคลังโครงงานและบริการ คณะวิทยาศาสตร์และเทคโนโลยี' : 'สร้างบัญชีเพื่อเข้าถึงคลังโครงงานและบริการเฉพาะนักศึกษา คณะวิทย์ฯ' }}
        </p>
        <div class="h-1 w-12 bg-gradient-to-r from-[#582C83] to-amber-500 mx-auto mt-3 rounded-full" />
      </div>

      <!-- Success Alert -->
      <div v-if="successMessage" class="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs font-medium text-center flex items-center justify-center gap-2">
        <span>✓</span>
        <span>{{ successMessage }}</span>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl text-xs font-medium text-center">
        {{ errorMessage }}
      </div>

      <!-- ================= LOGIN FORM ================= -->
      <form v-if="isLogin" @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
            ชื่อผู้ใช้งาน หรือ รหัสนักศึกษา (Username / Student ID)
          </label>
          <input
            v-model="formData.username"
            type="text"
            required
            autocomplete="username"
            placeholder="เช่น 016630204001-1 หรือ username"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:bg-white text-slate-900 transition shadow-xs"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
            รหัสผ่าน (Password)
          </label>
          <div class="relative">
            <input
              v-model="formData.password"
              :type="showLoginPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              placeholder="••••••••"
              class="w-full pl-4 pr-11 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:bg-white text-slate-900 transition shadow-xs"
            />
            <button
              type="button"
              @click="showLoginPassword = !showLoginPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition p-1"
              title="ดูรหัสผ่าน"
            >
              <component :is="showLoginPassword ? EyeOff : Eye" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold py-3.5 rounded-xl transition text-sm mt-3 shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span v-if="loading" class="animate-spin text-base">⏳</span>
          <span>{{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}</span>
        </button>

        <div class="text-center pt-3 border-t border-slate-100 mt-4">
          <p class="text-xs text-slate-500">
            ยังไม่มีบัญชีผู้ใช้งาน?
            <button
              type="button"
              @click="switchToSignUp"
              class="text-[#582C83] hover:text-amber-600 font-bold ml-1 hover:underline cursor-pointer"
            >
              สมัครสมาชิกที่นี่
            </button>
          </p>
        </div>
      </form>

      <!-- ================= SIGN UP FORM ================= -->
      <form v-else @submit.prevent="handleSignUp" class="space-y-3.5">
        <!-- 1. รหัสนักศึกษา (Student ID) -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center justify-between">
            <span class="flex items-center gap-1">
              <span>รหัสนักศึกษา (Student ID)</span>
              <span class="text-red-500">*</span>
            </span>
            <span class="text-[10px] font-medium text-purple-700 bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck class="w-3 h-3 text-purple-600" />
              <span>ยืนยันนักศึกษา มทร.พระนคร</span>
            </span>
          </label>
          <input
            v-model="formData.studentId"
            type="text"
            required
            maxlength="14"
            placeholder="เช่น 016630204001-1 (12–13 หลัก)"
            class="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white transition"
          />
          <p class="text-[10.5px] text-slate-400 mt-1 ml-1">
            * กรอกรหัสนักศึกษาของท่านเพื่อยืนยันสิทธิ์นักศึกษา คณะวิทยาศาสตร์และเทคโนโลยี
          </p>
        </div>

        <!-- 2. ชื่อผู้ใช้งาน (Username) -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center gap-1">
            <span>ชื่อผู้ใช้งาน (Username)</span>
            <span class="text-red-500">*</span>
          </label>
          <input
            v-model="formData.username"
            type="text"
            required
            placeholder="ตั้งชื่อผู้ใช้ของคุณ"
            class="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white transition"
          />
        </div>

        <!-- 3. ชื่อ - นามสกุล -->
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              ชื่อจริง <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.fname"
              type="text"
              placeholder="ชื่อจริง (ภาษาไทย)"
              required
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white transition"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              นามสกุล <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.lname"
              type="text"
              placeholder="นามสกุล"
              required
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white transition"
            />
          </div>
        </div>

        <!-- 4. รหัสผ่าน ครั้งที่ 1 + ปุ่มดูรหัสผ่าน -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center gap-1">
            <span>รหัสผ่าน (Password)</span>
            <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <input
              v-model="formData.password"
              :type="showSignUpPassword ? 'text' : 'password'"
              placeholder="กำหนดรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
              required
              minlength="6"
              class="w-full pl-3.5 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white transition"
            />
            <button
              type="button"
              @click="showSignUpPassword = !showSignUpPassword"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition p-1"
              title="ดูรหัสผ่าน"
            >
              <component :is="showSignUpPassword ? EyeOff : Eye" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- 5. ยืนยันรหัสผ่าน ครั้งที่ 2 + ปุ่มดูรหัสผ่าน -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center justify-between">
            <span class="flex items-center gap-1">
              <span>ยืนยันรหัสผ่านอีกครั้ง (Confirm Password)</span>
              <span class="text-red-500">*</span>
            </span>
            <span
              v-if="formData.confirmPassword"
              :class="formData.password === formData.confirmPassword ? 'text-emerald-600' : 'text-red-500'"
              class="text-[10px] font-bold"
            >
              {{ formData.password === formData.confirmPassword ? '✓ รหัสผ่านตรงกัน' : '✗ ไม่ตรงกัน' }}
            </span>
          </label>
          <div class="relative">
            <input
              v-model="formData.confirmPassword"
              :type="showSignUpConfirmPassword ? 'text' : 'password'"
              placeholder="กรอกรหัสผ่านซ้ำอีกครั้ง"
              required
              minlength="6"
              class="w-full pl-3.5 pr-10 py-2.5 text-xs bg-slate-50 border rounded-xl text-slate-900 outline-none focus:bg-white transition"
              :class="formData.confirmPassword && formData.password !== formData.confirmPassword ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-yellow-400'"
            />
            <button
              type="button"
              @click="showSignUpConfirmPassword = !showSignUpConfirmPassword"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition p-1"
              title="ดูรหัสผ่าน"
            >
              <component :is="showSignUpConfirmPassword ? EyeOff : Eye" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- 6. สาขาวิชา (4 สาขาหลัก) & ชั้นปี -->
        <div class="space-y-2">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              สาขาวิชา (เลือกจาก 4 สาขา) <span class="text-red-500">*</span>
            </label>
            <select
              v-model="formData.idmajor"
              required
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 cursor-pointer transition"
            >
              <option v-for="m in displayMajors" :key="m.idmajor" :value="m.idmajor">
                {{ m.major_name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              ชั้นปี <span class="text-red-500">*</span>
            </label>
            <select
              v-model="formData.idyear"
              required
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 cursor-pointer transition"
            >
              <option v-for="y in displayYears" :key="y.idyear" :value="y.idyear">
                {{ y.year }}
              </option>
            </select>
          </div>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold py-3.5 rounded-xl transition text-xs mt-3 shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span v-if="loading" class="animate-spin text-base">⏳</span>
          <span>{{ loading ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันการสมัครสมาชิก' }}</span>
        </button>

        <div class="text-center pt-2">
          <button
            type="button"
            @click="switchToLogin"
            class="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
          >
            มีบัญชีอยู่แล้ว? กลับไปเข้าสู่ระบบ
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Eye, EyeOff, ShieldCheck } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'
import { useAcademic } from '~/composables/useAcademic'

definePageMeta({
  layout: false
})

const route = useRoute()
const { login, register, checkAuth } = useAuth()
const { majors, years, fetchMajorsAndYears } = useAcademic()

const heroImages: string[] = ['/images/B-Sci-scaled.jpg']
const isLogin = ref<boolean>(true)
const loading = ref<boolean>(false)
const errorMessage = ref<string>('')
const successMessage = ref<string>('')

// Password Visibility Toggles
const showLoginPassword = ref<boolean>(false)
const showSignUpPassword = ref<boolean>(false)
const showSignUpConfirmPassword = ref<boolean>(false)

// 4 สาขาวิชาตามที่กำหนด พร้อมลิงก์ข้อมูลหลักสูตรอย่างเป็นทางการ
const officialMajors = [
  {
    idmajor: 'M01',
    major_name: 'วท.บ. สาขาวิทยาการคอมพิวเตอร์',
    url: 'https://www.rmutp.ac.th/%E0%B8%A7%E0%B8%97-%E0%B8%9A-%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%97%E0%B8%A2%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%84%E0%B8%AD%E0%B8%A1%E0%B8%9E%E0%B8%B4%E0%B8%A7%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C/'
  },
  {
    idmajor: 'M02',
    major_name: 'วท.บ. สาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม',
    url: 'https://www.rmutp.ac.th/%E0%B8%A7%E0%B8%97-%E0%B8%9A-%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%97%E0%B8%A2%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AA%E0%B8%B4%E0%B9%88%E0%B8%87%E0%B9%81%E0%B8%A7%E0%B8%94%E0%B8%A5%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%97%E0%B8%A3%E0%B8%B1%E0%B8%9E%E0%B8%A2%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%98%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%8A%E0%B8%B2%E0%B8%95%E0%B8%B4/'
  },
  {
    idmajor: 'M03',
    major_name: 'วท.บ. สาขาวัสดุศาสตร์อุตสาหกรรม',
    url: 'https://www.rmutp.ac.th/%E0%B8%A7%E0%B8%97-%E0%B8%9A-%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2%E0%B8%A7%E0%B8%B1%E0%B8%AA%E0%B8%94%E0%B8%B8%E0%B8%A8%E0%B8%B2%E0%B8%AA%E0%B8%95%E0%B8%A3%E0%B9%8C%E0%B8%AD%E0%B8%B8%E0%B8%95%E0%B8%AA%E0%B8%B2%E0%B8%AB%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1/'
  },
  {
    idmajor: 'M04',
    major_name: 'วท.บ. สาขาวิชาวิทยาการข้อมูลและเทคโนโลยีสารสนเทศ',
    url: 'https://www.rmutp.ac.th/%E0%B8%A7%E0%B8%97-%E0%B8%9A-%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%8A%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%97%E0%B8%A2%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%97%E0%B8%A2%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%97%E0%B8%A3%E0%B8%B1%E0%B8%9E%E0%B8%A2%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%98%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%8A%E0%B8%B2%E0%B8%95%E0%B8%B4/'
  }
]

// Default Fallback Years
const defaultYears = [
  { idyear: 'Y01', year: 'ชั้นปีที่ 1' },
  { idyear: 'Y02', year: 'ชั้นปีที่ 2' },
  { idyear: 'Y03', year: 'ชั้นปีที่ 3' },
  { idyear: 'Y04', year: 'ชั้นปีที่ 4' }
]

const displayMajors = computed(() => {
  return majors.value && majors.value.length >= 4 ? majors.value : officialMajors
})

const displayYears = computed(() => {
  return years.value && years.value.length > 0 ? years.value : defaultYears
})

const formData = ref({
  studentId: '',
  username: '',
  password: '',
  confirmPassword: '',
  fname: '',
  lname: '',
  idmajor: 'M01',
  idyear: 'Y01'
})

const switchToSignUp = () => {
  isLogin.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

const switchToLogin = () => {
  isLogin.value = true
  errorMessage.value = ''
  successMessage.value = ''
}

onMounted(async () => {
  const user = await checkAuth()
  if (user) {
    if (user.role?.toLowerCase() === 'admin') {
      navigateTo('/admin')
    } else {
      navigateTo('/Allearn_profile')
    }
    return
  }

  try {
    await fetchMajorsAndYears()
    if (displayMajors.value.length > 0) {
      formData.value.idmajor = String(displayMajors.value[0].idmajor)
    }
    if (displayYears.value.length > 0) {
      formData.value.idyear = String(displayYears.value[0].idyear)
    }
  } catch (err) {
    console.error('Error loading academic data:', err)
  }
})

const handleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  const userIdentifier = formData.value.username.trim()
  const password = formData.value.password.trim()

  if (!userIdentifier || !password) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้/รหัสนักศึกษา และรหัสผ่าน'
    return
  }

  loading.value = true
  try {
    const account = await login(userIdentifier, password)
    if (!account) {
      errorMessage.value = 'ชื่อผู้ใช้/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง'
      return
    }

    const redirectPath = (route.query.redirect as string) || (account.role?.toLowerCase() === 'admin' ? '/admin' : '/Allearn_profile')
    navigateTo(redirectPath)
  } catch (err: any) {
    errorMessage.value = err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
  } finally {
    loading.value = false
  }
}

const handleSignUp = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  const { studentId, username, password, confirmPassword, fname, lname, idmajor, idyear } = formData.value

  // 1. ตรวจสอบความครบถ้วนของข้อมูล
  if (!studentId.trim() || !username.trim() || !password.trim() || !confirmPassword.trim() || !fname.trim() || !lname.trim()) {
    errorMessage.value = 'กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง'
    return
  }

  // 2. ตรวจสอบรูปแบบรหัสนักศึกษา (12 - 13 หลัก)
  const cleanedStudentId = studentId.replace(/[^0-9]/g, '')
  if (cleanedStudentId.length < 12 || cleanedStudentId.length > 13) {
    errorMessage.value = 'กรุณากรอกรหัสนักศึกษาให้ถูกต้อง (ตัวเลข 12–13 หลัก เช่น 016630204001-1) เพื่อยืนยันสถานะนักศึกษา มทร.พระนคร'
    return
  }

  // 3. ตรวจสอบความยาวรหัสผ่าน
  if (password.length < 6) {
    errorMessage.value = 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร'
    return
  }

  // 4. ตรวจสอบรหัสผ่าน 2 ครั้งตรงกันหรือไม่
  if (password !== confirmPassword) {
    errorMessage.value = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง'
    return
  }

  loading.value = true
  try {
    await register({
      username: username.trim(),
      studentId: studentId.trim(),
      password: password.trim(),
      fname: fname.trim(),
      lname: lname.trim(),
      idmajor,
      idyear
    })

    successMessage.value = 'สมัครสมาชิกสำเร็จ! ท่านสามารถเข้าสู่ระบบด้วยชื่อผู้ใช้งาน/รหัสนักศึกษาได้ทันที'
    isLogin.value = true
    formData.value.password = ''
    formData.value.confirmPassword = ''
  } catch (err: any) {
    errorMessage.value = err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่อีกครั้ง'
  } finally {
    loading.value = false
  }
}

useHead({
  title: computed(() => (isLogin.value ? 'เข้าสู่ระบบ — RMUTP.SCI' : 'สมัครสมาชิกนักศึกษา — RMUTP.SCI'))
})
</script>
