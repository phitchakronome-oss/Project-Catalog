<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'

definePageMeta({
  layout: false
})

const { sendOtp, verifyOtp, resetPassword } = useAuth()

const step = ref<'email' | 'otp' | 'password'>('email')
const email = ref('')
const otpCode = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleSendOtp = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  const cleaned = email.value.trim().toLowerCase()
  if (!/^[a-z0-9._%+-]+@rmutp\.ac\.th$/.test(cleaned)) {
    errorMessage.value = 'กรุณากรอกอีเมลของมหาวิทยาลัย (@rmutp.ac.th) เท่านั้น'
    return
  }

  email.value = cleaned
  step.value = 'otp'
  successMessage.value = 'กำลังส่งรหัสยืนยัน 6 หลักไปยังอีเมลของคุณ... เมื่อได้รับอีเมลแล้วสามารถกรอกรหัสได้เลย'

  try {
    await sendOtp(cleaned, 'reset_password')
    successMessage.value = 'หากอีเมลนี้ยืนยันแล้ว ระบบได้ส่งรหัส 6 หลักไปให้เรียบร้อย'
  } catch (err: any) {
    successMessage.value = ''
    errorMessage.value = err.message || 'ไม่สามารถส่งรหัสยืนยันได้'
  }
}

const handleVerifyOtp = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true
  try {
    await verifyOtp(email.value, 'reset_password', otpCode.value)
    step.value = 'password'
    successMessage.value = 'ยืนยันตัวตนสำเร็จ กรุณาตั้งรหัสผ่านใหม่'
  } catch (err: any) {
    errorMessage.value = err.message || 'รหัสยืนยันไม่ถูกต้อง'
  } finally {
    loading.value = false
  }
}

const handleResetPassword = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  if (password.value.length < 8) {
    errorMessage.value = 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร'
    return
  }
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน'
    return
  }

  loading.value = true
  try {
    const user = await resetPassword(password.value)
    successMessage.value = 'ตั้งรหัสผ่านใหม่สำเร็จ! กำลังเข้าสู่ระบบ...'
    setTimeout(() => {
      navigateTo(user?.role?.toLowerCase() === 'admin' ? '/admin' : '/Allearn_profile')
    }, 800)
  } catch (err: any) {
    errorMessage.value = err.message || 'ไม่สามารถตั้งรหัสผ่านใหม่ได้'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="relative min-h-screen flex flex-col justify-center items-center overflow-x-hidden font-sans py-12 px-4">
    <div class="absolute inset-0 z-0">
      <div class="absolute inset-0 bg-cover bg-center" style="background-image: url('/images/B-Sci-scaled.jpg')" />
      <div class="absolute inset-0 bg-black/75 backdrop-blur-[2px]" />
    </div>

    <NuxtLink
      to="/login"
      class="absolute top-6 left-6 sm:top-8 sm:left-8 z-20 bg-white/95 hover:bg-amber-500 text-slate-900 hover:text-white px-5 py-2.5 rounded-full font-bold transition shadow-lg text-xs flex items-center gap-2 active:scale-95"
    >
      <span>←</span> กลับหน้าเข้าสู่ระบบ
    </NuxtLink>

    <div class="relative z-20 bg-white p-6 sm:p-10 rounded-[28px] shadow-2xl w-full max-w-md border border-slate-100 my-8 overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-500 to-amber-400" />

      <div class="text-center mb-6 pt-1">
        <div class="w-12 h-12 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm bg-white mx-auto mb-3">
          <img src="/images/logosci.jpg" alt="RMUTP.SCI" class="w-full h-full object-cover" />
        </div>
        <h2 class="font-heading text-2xl font-extrabold text-slate-900">ลืมรหัสผ่าน</h2>
        <p class="text-slate-500 text-xs mt-1">
          ยืนยันด้วยรหัส 6 หลักทางอีเมล @rmutp.ac.th เพื่อตั้งรหัสผ่านใหม่
        </p>
      </div>

      <div v-if="successMessage" class="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs font-medium text-center">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl text-xs font-medium text-center">
        {{ errorMessage }}
      </div>

      <form v-if="step === 'email'" @submit.prevent="handleSendOtp" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
            อีเมลมหาวิทยาลัย (@rmutp.ac.th)
          </label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="name@rmutp.ac.th"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:bg-white text-slate-900 transition"
          />
        </div>
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold py-3.5 rounded-xl transition text-sm shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          {{ loading ? 'กำลังส่งรหัส...' : 'ส่งรหัสยืนยัน 6 หลัก' }}
        </button>
      </form>

      <OtpInput
        v-else-if="step === 'otp'"
        v-model="otpCode"
        :email="email"
        :loading="loading"
        submit-label="ยืนยันรหัส"
        @submit="handleVerifyOtp"
        @resend="handleSendOtp"
        @change-email="step = 'email'; otpCode = ''; errorMessage = ''; successMessage = ''"
      />

      <form v-else @submit.prevent="handleResetPassword" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
            รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)
          </label>
          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              minlength="8"
              placeholder="••••••••"
              class="w-full pl-4 pr-11 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:bg-white text-slate-900 transition"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
            >
              <component :is="showPassword ? EyeOff : Eye" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
            ยืนยันรหัสผ่านใหม่
          </label>
          <input
            v-model="confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            required
            minlength="8"
            placeholder="••••••••"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:bg-white text-slate-900 transition"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-[#582C83] to-purple-800 hover:from-purple-800 hover:to-purple-900 text-white font-extrabold py-3.5 rounded-xl transition text-sm shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          {{ loading ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่' }}
        </button>
      </form>
    </div>
  </div>
</template>
