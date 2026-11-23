<template>
  <div class="relative min-h-screen flex flex-col justify-center items-center overflow-x-hidden font-sans py-12 px-4 bg-gradient-to-br from-[#4C1D95] via-[#582C83] to-[#3B1566] text-slate-900">
    <!-- 3D Quantum & Vibrant Royal Purple-Gold Background -->
    <div class="absolute inset-0 z-0 overflow-hidden">
      <div
        class="absolute inset-0 bg-cover bg-center opacity-40"
        :style="{ backgroundImage: `url(${heroImages[0]})` }"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-[#4C1D95]/70 via-[#582C83]/60 to-[#3B1566]/85" />
      <div class="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-300/25 blur-[130px] rounded-full pointer-events-none" />
      <ClientOnly>
        <SciQuantumCanvas variant="hero" class="absolute inset-0 w-full h-full opacity-90" />
      </ClientOnly>
    </div>

    <!-- Back Button -->
    <NuxtLink
      to="/"
      class="absolute top-6 left-6 sm:top-8 sm:left-8 z-20 bg-white/95 hover:bg-amber-400 text-[#582C83] hover:text-slate-950 border border-white px-5 py-2.5 rounded-full font-extrabold transition shadow-lg text-xs flex items-center gap-2 active:scale-95 backdrop-blur-xl"
    >
      <span>←</span> กลับหน้าหลัก
    </NuxtLink>

    <!-- Bright Holographic Auth Card -->
    <div class="relative z-20 sci-card p-6 sm:p-10 rounded-[30px] w-full max-w-lg my-8 transition-all overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500" />

      <!-- Logo & Header -->
      <div class="text-center mb-6 pt-1">
        <NuxtLink to="/" class="inline-flex items-center justify-center gap-2.5 mb-3">
          <div class="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-[#582C83] via-amber-400 to-purple-500 shadow-md">
            <div class="w-full h-full rounded-full overflow-hidden bg-white">
              <img src="/images/logosci.jpg" alt="RMUTP.SCI" class="w-full h-full object-cover" />
            </div>
          </div>
          <span class="font-heading text-2xl font-black text-slate-900 tracking-tight">
            RMUTP.<span class="text-amber-500">SCI</span>
          </span>
        </NuxtLink>
        <h2 class="font-heading text-2xl sm:text-3xl font-black text-slate-900">
          {{ isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิกนักศึกษา' }}
        </h2>
        <p class="text-slate-600 text-xs mt-1 font-medium">
          {{
            isLogin
              ? 'ยินดีต้อนรับสู่ระบบคลังโครงงานและบริการ คณะวิทยาศาสตร์และเทคโนโลยี'
              : 'ยืนยันตัวตนด้วยอีเมล @rmutp.ac.th เพื่อสร้างบัญชีนักศึกษา'
          }}
        </p>
        <div class="h-1 w-14 bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500 mx-auto mt-3 rounded-full" />
      </div>

      <!-- Success Alert -->
      <div v-if="successMessage" class="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-medium text-center flex items-center justify-center gap-2">
        <span v-if="sendingOtp" class="inline-block w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin shrink-0" />
        <span v-else>✓</span>
        <span>{{ successMessage }}</span>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-medium text-center">
        {{ errorMessage }}
      </div>

      <!-- ================= LOGIN FORM ================= -->
      <form v-if="isLogin" @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
            อีเมล @rmutp.ac.th หรือ รหัสนักศึกษา
          </label>
          <input
            v-model="loginIdentifier"
            type="text"
            required
            autocomplete="username"
            placeholder="เช่น name@rmutp.ac.th หรือ 016630204001-1"
            class="w-full px-4 py-3 text-sm bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 text-slate-900 placeholder:text-slate-400 transition"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5 ml-1">
            <label class="block text-xs font-bold text-slate-700">
              รหัสผ่าน (Password)
            </label>
            <NuxtLink to="/forgot-password" class="text-xs font-bold text-[#582C83] hover:text-amber-600 hover:underline">
              ลืมรหัสผ่าน?
            </NuxtLink>
          </div>
          <div class="relative">
            <input
              v-model="loginPassword"
              :type="showLoginPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              placeholder="••••••••"
              class="w-full pl-4 pr-11 py-3 text-sm bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 text-slate-900 placeholder:text-slate-400 transition"
            />
            <button
              type="button"
              @click="showLoginPassword = !showLoginPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#582C83] transition p-1 cursor-pointer"
              title="ดูรหัสผ่าน"
            >
              <component :is="showLoginPassword ? EyeOff : Eye" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-[#582C83] via-purple-700 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white hover:text-slate-950 font-extrabold py-3.5 rounded-xl transition text-sm mt-3 shadow-[0_8px_22px_rgba(88,44,131,0.3)] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span v-if="loading" class="animate-spin text-base">⏳</span>
          <span>{{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}</span>
        </button>

        <div class="text-center pt-3 border-t border-purple-100 mt-4">
          <p class="text-xs text-slate-500">
            ยังไม่มีบัญชีผู้ใช้งาน?
            <button
              type="button"
              @click="switchToSignUp"
              class="text-[#582C83] hover:text-amber-600 font-extrabold ml-1 hover:underline cursor-pointer"
            >
              สมัครด้วยอีเมล @rmutp.ac.th
            </button>
          </p>
        </div>
      </form>

      <!-- ================= SIGN UP (3 STEPS) ================= -->
      <div v-else class="space-y-4">
        <!-- Step Indicator -->
        <div class="flex items-center justify-center gap-2 text-[11px] font-bold">
          <span :class="signUpStep === 'email' ? 'bg-[#582C83] text-amber-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'" class="px-2.5 py-1 rounded-full">1. อีเมล</span>
          <span class="text-purple-300">→</span>
          <span :class="signUpStep === 'otp' ? 'bg-[#582C83] text-amber-300' : signUpStep === 'profile' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-purple-50 text-slate-400 border border-purple-100'" class="px-2.5 py-1 rounded-full">2. รหัส 6 หลัก</span>
          <span class="text-purple-300">→</span>
          <span :class="signUpStep === 'profile' ? 'bg-[#582C83] text-amber-300' : 'bg-purple-50 text-slate-400 border border-purple-100'" class="px-2.5 py-1 rounded-full">3. ตั้งรหัส &amp; ข้อมูล</span>
        </div>

        <!-- Step 1: Email -->
        <form v-if="signUpStep === 'email'" @submit.prevent="handleSendRegisterOtp" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
              อีเมลมหาวิทยาลัย (@rmutp.ac.th) <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="registerEmail"
              type="email"
              required
              placeholder="name@rmutp.ac.th"
              class="w-full px-4 py-3 text-sm bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl outline-none focus:border-amber-500 text-slate-900 placeholder:text-slate-400 transition"
            />
            <p class="text-[11px] text-slate-400 mt-1.5 ml-1">
              ระบบจะส่งรหัสยืนยัน 6 หลักไปยังอีเมลมหาลัยของคุณเท่านั้น
            </p>
          </div>
          <button
            type="submit"
            :disabled="sendingOtp"
            class="w-full bg-gradient-to-r from-[#582C83] via-purple-700 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white hover:text-slate-950 font-extrabold py-3.5 rounded-xl transition text-sm shadow-[0_8px_22px_rgba(88,44,131,0.3)] active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {{ sendingOtp ? 'กำลังส่งรหัสยืนยัน...' : 'ส่งรหัสยืนยัน 6 หลัก' }}
          </button>
        </form>

        <!-- Step 2: OTP -->
        <OtpInput
          v-else-if="signUpStep === 'otp'"
          v-model="otpCode"
          :email="registerEmail"
          :loading="loading"
          submit-label="ยืนยันรหัส 6 หลัก"
          @submit="handleVerifyRegisterOtp"
          @resend="handleSendRegisterOtp"
          @change-email="signUpStep = 'email'; otpCode = ''; errorMessage = ''; successMessage = ''"
        />

        <!-- Step 3: Password + Profile -->
        <form v-else @submit.prevent="handleCompleteSignUp" class="space-y-3.5">
          <div class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium text-center">
            ยืนยันอีเมล {{ registerEmail }} แล้ว
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center justify-between">
              <span>รหัสนักศึกษา (Student ID) <span class="text-rose-500">*</span></span>
              <span class="text-[10px] font-medium text-[#582C83] bg-purple-100 border border-purple-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck class="w-3 h-3 text-amber-600" />
                <span>มทร.พระนคร</span>
              </span>
            </label>
            <input
              v-model="formData.studentId"
              type="text"
              required
              maxlength="14"
              placeholder="เช่น 016630204001-1 (12–13 หลัก)"
              class="w-full px-3.5 py-2.5 text-xs bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl text-slate-900 placeholder:text-slate-400 outline-none focus:border-amber-500 transition"
            />
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
                ชื่อจริง <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="formData.fname"
                type="text"
                placeholder="ชื่อจริง"
                required
                class="w-full px-3 py-2.5 text-xs bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl text-slate-900 placeholder:text-slate-400 outline-none focus:border-amber-500 transition"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
                นามสกุล <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="formData.lname"
                type="text"
                placeholder="นามสกุล"
                required
                class="w-full px-3 py-2.5 text-xs bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl text-slate-900 placeholder:text-slate-400 outline-none focus:border-amber-500 transition"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
              ตั้งรหัสผ่าน (อย่างน้อย 8 ตัวอักษร) <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <input
                v-model="formData.password"
                :type="showSignUpPassword ? 'text' : 'password'"
                placeholder="กำหนดรหัสผ่านอย่างน้อย 8 ตัวอักษร"
                required
                minlength="8"
                class="w-full pl-3.5 pr-10 py-2.5 text-xs bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl text-slate-900 placeholder:text-slate-400 outline-none focus:border-amber-500 transition"
              />
              <button
                type="button"
                @click="showSignUpPassword = !showSignUpPassword"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#582C83] p-1 cursor-pointer"
              >
                <component :is="showSignUpPassword ? EyeOff : Eye" class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1 ml-1 flex items-center justify-between">
              <span>ยืนยันรหัสผ่านอีกครั้ง <span class="text-rose-500">*</span></span>
              <span
                v-if="formData.confirmPassword"
                :class="formData.password === formData.confirmPassword ? 'text-emerald-600' : 'text-rose-600'"
                class="text-[10px] font-bold"
              >
                {{ formData.password === formData.confirmPassword ? '✓ ตรงกัน' : '✗ ไม่ตรงกัน' }}
              </span>
            </label>
            <div class="relative">
              <input
                v-model="formData.confirmPassword"
                :type="showSignUpConfirmPassword ? 'text' : 'password'"
                placeholder="กรอกรหัสผ่านซ้ำอีกครั้ง"
                required
                minlength="8"
                class="w-full pl-3.5 pr-10 py-2.5 text-xs bg-purple-50/50 focus:bg-white border rounded-xl text-slate-900 placeholder:text-slate-400 outline-none transition"
                :class="formData.confirmPassword && formData.password !== formData.confirmPassword ? 'border-rose-500 focus:border-rose-500' : 'border-purple-200 focus:border-amber-500'"
              />
              <button
                type="button"
                @click="showSignUpConfirmPassword = !showSignUpConfirmPassword"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#582C83] p-1 cursor-pointer"
              >
                <component :is="showSignUpConfirmPassword ? EyeOff : Eye" class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
                สาขาวิชา <span class="text-rose-500">*</span>
              </label>
              <select
                v-model="formData.idmajor"
                required
                class="w-full px-3 py-2.5 text-xs bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl text-slate-900 outline-none focus:border-amber-500 cursor-pointer transition"
              >
                <option v-for="m in displayMajors" :key="m.idmajor" :value="m.idmajor">
                  {{ m.major_name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1 ml-1">
                ชั้นปี <span class="text-rose-500">*</span>
              </label>
              <select
                v-model="formData.idyear"
                required
                class="w-full px-3 py-2.5 text-xs bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl text-slate-900 outline-none focus:border-amber-500 cursor-pointer transition"
              >
                <option v-for="y in displayYears" :key="y.idyear" :value="y.idyear">
                  {{ y.year }}
                </option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gradient-to-r from-[#582C83] via-purple-700 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white hover:text-slate-950 font-extrabold py-3.5 rounded-xl transition text-xs mt-3 shadow-[0_8px_22px_rgba(88,44,131,0.3)] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span v-if="loading" class="animate-spin text-base">⏳</span>
            <span>{{ loading ? 'กำลังบันทึกข้อมูล...' : 'สร้างบัญชีและเข้าสู่ระบบ' }}</span>
          </button>
        </form>

        <div class="text-center pt-2 border-t border-purple-100">
          <button
            type="button"
            @click="switchToLogin"
            class="text-xs text-[#582C83] hover:text-amber-600 font-bold underline cursor-pointer"
          >
            มีบัญชีอยู่แล้ว? กลับไปเข้าสู่ระบบ
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Eye, EyeOff, ShieldCheck } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'
import { useAcademic } from '~/composables/useAcademic'
import { ACADEMIC_YEARS, FACULTY_MAJORS } from '~/utils/academicConstants'

definePageMeta({
  layout: false
})

const route = useRoute()
const { login, sendOtp, verifyOtp, register, checkAuth } = useAuth()
const { majors, years, fetchMajorsAndYears } = useAcademic()

const heroImages: string[] = ['/images/B-Sci-scaled.jpg']
const isLogin = ref<boolean>(true)
const signUpStep = ref<'email' | 'otp' | 'profile'>('email')
const loading = ref<boolean>(false)
const sendingOtp = ref<boolean>(false)
const errorMessage = ref<string>('')
const successMessage = ref<string>('')

const loginIdentifier = ref<string>('')
const loginPassword = ref<string>('')
const registerEmail = ref<string>('')
const otpCode = ref<string>('')

const showLoginPassword = ref<boolean>(false)
const showSignUpPassword = ref<boolean>(false)
const showSignUpConfirmPassword = ref<boolean>(false)

const displayMajors = computed(() => (majors.value && majors.value.length >= 4 ? majors.value : FACULTY_MAJORS))
const displayYears = computed(() => (years.value && years.value.length > 0 ? years.value : ACADEMIC_YEARS))

const formData = ref({
  studentId: '',
  password: '',
  confirmPassword: '',
  fname: '',
  lname: '',
  idmajor: 'M01',
  idyear: 'Y01'
})

const safeRedirectPath = (fallback: string): string => {
  const r = route.query.redirect as string | undefined
  if (r && r.startsWith('/') && !r.startsWith('//')) return r
  return fallback
}

const switchToSignUp = () => {
  isLogin.value = false
  signUpStep.value = 'email'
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
    const target = user.role?.toLowerCase() === 'admin' ? '/admin' : '/Allearn_profile'
    navigateTo(safeRedirectPath(target))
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

  const identifier = loginIdentifier.value.trim()
  const password = loginPassword.value
  if (!identifier || !password) {
    errorMessage.value = 'กรุณากรอกอีเมล/รหัสนักศึกษา และรหัสผ่าน'
    return
  }

  loading.value = true
  try {
    const account = await login(identifier, password)
    if (!account) {
      errorMessage.value = 'อีเมล/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง'
      return
    }
    const defaultTarget = account.role?.toLowerCase() === 'admin' ? '/admin' : '/Allearn_profile'
    navigateTo(safeRedirectPath(defaultTarget))
  } catch (err: any) {
    errorMessage.value = err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
  } finally {
    loading.value = false
  }
}

const handleSendRegisterOtp = async () => {
  if (sendingOtp.value) return
  errorMessage.value = ''
  successMessage.value = ''
  const cleaned = registerEmail.value.trim().toLowerCase()
  if (!/^[a-z0-9._%+-]+@rmutp\.ac\.th$/.test(cleaned)) {
    errorMessage.value = 'อนุญาตเฉพาะอีเมลของมหาวิทยาลัย (@rmutp.ac.th) เท่านั้น'
    return
  }

  registerEmail.value = cleaned
  signUpStep.value = 'otp'
  sendingOtp.value = true
  successMessage.value = 'กำลังส่งรหัสยืนยัน 6 หลักไปที่อีเมลของคุณ... เมื่อได้รับอีเมลแล้วสามารถกรอกรหัสได้เลย'

  try {
    await sendOtp(cleaned, 'register')
    successMessage.value = 'ส่งรหัสยืนยัน 6 หลักไปที่อีเมลของคุณแล้ว'
  } catch (err: any) {
    successMessage.value = ''
    errorMessage.value = err.message || 'ไม่สามารถส่งรหัสยืนยันได้'
  } finally {
    sendingOtp.value = false
  }
}

const handleVerifyRegisterOtp = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true
  try {
    await verifyOtp(registerEmail.value, 'register', otpCode.value)
    signUpStep.value = 'profile'
    successMessage.value = 'ยืนยันอีเมลสำเร็จ! กรุณาตั้งรหัสผ่านและกรอกข้อมูลนักศึกษา'
  } catch (err: any) {
    errorMessage.value = err.message || 'รหัสยืนยันไม่ถูกต้อง'
  } finally {
    loading.value = false
  }
}

const handleCompleteSignUp = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  const { studentId, password, confirmPassword, fname, lname, idmajor, idyear } = formData.value
  const cleanedStudentId = studentId.replace(/[^0-9]/g, '')
  if (cleanedStudentId.length < 12 || cleanedStudentId.length > 13) {
    errorMessage.value = 'กรุณากรอกรหัสนักศึกษาให้ถูกต้อง (12–13 หลัก)'
    return
  }
  if (password.length < 8) {
    errorMessage.value = 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร'
    return
  }
  if (password !== confirmPassword) {
    errorMessage.value = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน'
    return
  }
  if (!fname.trim() || !lname.trim()) {
    errorMessage.value = 'กรุณากรอกชื่อและนามสกุล'
    return
  }

  loading.value = true
  try {
    await register({
      studentId: studentId.trim(),
      password,
      fname: fname.trim(),
      lname: lname.trim(),
      idmajor,
      idyear
    })
    navigateTo(safeRedirectPath('/Allearn_profile'))
  } catch (err: any) {
    errorMessage.value = err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก'
  } finally {
    loading.value = false
  }
}
</script>
