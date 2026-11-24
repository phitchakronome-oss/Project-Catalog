<script setup lang="ts">
definePageMeta({
  layout: false,
  middleware: 'auth'
})

const route = useRoute()
const { currentUser, sendOtp, verifyOtp } = useAuth()

const step = ref<'email' | 'otp'>('email')
const email = ref('')
const otpCode = ref('')
const sendingOtp = ref(false)
const verifyingOtp = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const safeRedirect = computed(() => {
  const r = route.query.redirect as string | undefined
  if (r && r.startsWith('/') && !r.startsWith('//')) return r
  return '/Allearn_profile'
})

onMounted(() => {
  if (currentUser.value?.emailVerified) {
    navigateTo(safeRedirect.value)
  }
})

const handleSendOtp = async () => {
  if (sendingOtp.value) return
  errorMessage.value = ''
  successMessage.value = ''
  const cleaned = email.value.trim().toLowerCase()
  if (!/^[a-z0-9._%+-]+@rmutp\.ac\.th$/.test(cleaned)) {
    errorMessage.value = 'กรุณากรอกอีเมลของมหาวิทยาลัย (@rmutp.ac.th) เท่านั้น'
    return
  }

  email.value = cleaned
  step.value = 'otp'
  sendingOtp.value = true
  successMessage.value = 'กำลังส่งรหัสยืนยัน 6 หลักไปยังอีเมลของคุณ... เมื่อได้รับอีเมลแล้วสามารถกรอกรหัสได้เลย'

  try {
    await sendOtp(cleaned, 'verify_email')
    successMessage.value = 'ส่งรหัสยืนยัน 6 หลักไปยังอีเมลของคุณแล้ว'
  } catch (err: any) {
    successMessage.value = ''
    errorMessage.value = err.message || 'ไม่สามารถส่งรหัสยืนยันได้'
  } finally {
    sendingOtp.value = false
  }
}

const handleVerifyOtp = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  verifyingOtp.value = true
  try {
    await verifyOtp(email.value, 'verify_email', otpCode.value)
    successMessage.value = 'ยืนยันอีเมล @rmutp.ac.th สำเร็จ! กำลังพาคุณกลับ...'
    setTimeout(() => navigateTo(safeRedirect.value), 800)
  } catch (err: any) {
    errorMessage.value = err.message || 'รหัสยืนยันไม่ถูกต้อง'
  } finally {
    verifyingOtp.value = false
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
      to="/"
      class="absolute top-6 left-6 sm:top-8 sm:left-8 z-20 bg-white/95 hover:bg-amber-500 text-slate-900 hover:text-white px-5 py-2.5 rounded-full font-bold transition shadow-lg text-xs flex items-center gap-2 active:scale-95"
    >
      <span>←</span> กลับหน้าหลัก
    </NuxtLink>

    <div class="relative z-20 bg-white p-6 sm:p-10 rounded-[28px] shadow-2xl w-full max-w-md border border-slate-100 my-8 overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-500 to-amber-400" />

      <div class="text-center mb-6 pt-1">
        <div class="w-12 h-12 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm bg-white mx-auto mb-3">
          <img src="/images/logosci.jpg" alt="RMUTP.SCI" class="w-full h-full object-cover" />
        </div>
        <h2 class="font-heading text-2xl font-extrabold text-slate-900">ยืนยันอีเมลนักศึกษา</h2>
        <p class="text-slate-500 text-xs mt-1">
          กรุณายืนยันอีเมล <strong>@rmutp.ac.th</strong> เพื่อเปิดใช้งานการอัปโหลดผลงาน
        </p>
      </div>

      <div v-if="successMessage" class="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs font-medium text-center flex items-center justify-center gap-2">
        <span v-if="sendingOtp" class="inline-block w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin shrink-0" />
        <span>{{ successMessage }}</span>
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
          :disabled="sendingOtp"
          class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold py-3.5 rounded-xl transition text-sm shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          {{ sendingOtp ? 'กำลังส่งรหัส...' : 'ส่งรหัสยืนยัน 6 หลัก' }}
        </button>
      </form>

      <OtpInput
        v-else
        v-model="otpCode"
        :email="email"
        :loading="verifyingOtp"
        submit-label="ยืนยันอีเมล"
        @submit="handleVerifyOtp"
        @resend="handleSendOtp"
        @change-email="step = 'email'; otpCode = ''; errorMessage = ''; successMessage = ''"
      />
    </div>
  </div>
</template>
