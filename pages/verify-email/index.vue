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
  <div class="relative min-h-screen flex flex-col justify-center items-center overflow-x-hidden font-sans py-12 px-4 bg-[#06030d] text-slate-100">
    <!-- 3D Quantum & Cosmic Background -->
    <div class="absolute inset-0 z-0 overflow-hidden">
      <div class="absolute inset-0 bg-cover bg-center opacity-25" style="background-image: url('/images/B-Sci-scaled.jpg')" />
      <div class="absolute inset-0 bg-gradient-to-b from-[#06030d]/90 via-[#120826]/80 to-[#06030d]" />
      <div class="absolute inset-0 sci-grid-bg opacity-60" />
      <ClientOnly>
        <SciQuantumCanvas variant="hero" class="absolute inset-0 w-full h-full opacity-80" />
      </ClientOnly>
    </div>

    <NuxtLink
      to="/"
      class="absolute top-6 left-6 sm:top-8 sm:left-8 z-20 bg-purple-950/80 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-400/40 px-5 py-2.5 rounded-full font-extrabold transition shadow-[0_0_20px_rgba(245,158,11,0.25)] text-xs flex items-center gap-2 active:scale-95 backdrop-blur-xl"
    >
      <span>←</span> กลับหน้าหลัก
    </NuxtLink>

    <div class="relative z-20 sci-card p-6 sm:p-10 rounded-[30px] w-full max-w-md my-8 overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500" />

      <div class="text-center mb-6 pt-1">
        <div class="w-13 h-13 rounded-full p-[2px] bg-gradient-to-tr from-purple-600 via-amber-400 to-yellow-300 shadow-[0_0_20px_rgba(245,158,11,0.4)] mx-auto mb-3">
          <div class="w-full h-full rounded-full overflow-hidden bg-slate-950">
            <img src="/images/logosci.jpg" alt="RMUTP.SCI" class="w-full h-full object-cover" />
          </div>
        </div>
        <h2 class="font-heading text-2xl font-black text-white">ยืนยันอีเมลนักศึกษา</h2>
        <p class="text-purple-200/75 text-xs mt-1">
          กรุณายืนยันอีเมล <strong class="text-amber-300">@rmutp.ac.th</strong> เพื่อเปิดใช้งานการอัปโหลดผลงาน
        </p>
      </div>

      <div v-if="successMessage" class="mb-4 p-3.5 bg-emerald-950/85 border border-emerald-400/50 text-emerald-200 rounded-2xl text-xs font-medium text-center flex items-center justify-center gap-2">
        <span v-if="sendingOtp" class="inline-block w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
        <span>{{ successMessage }}</span>
      </div>
      <div v-if="errorMessage" class="mb-4 p-3.5 bg-rose-950/85 border border-rose-400/50 text-rose-200 rounded-2xl text-xs font-medium text-center">
        {{ errorMessage }}
      </div>

      <form v-if="step === 'email'" @submit.prevent="handleSendOtp" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-purple-200 mb-1.5 ml-1">
            อีเมลมหาวิทยาลัย (@rmutp.ac.th)
          </label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="name@rmutp.ac.th"
            class="w-full px-4 py-3 text-sm bg-[#090414]/90 border border-purple-500/40 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-white placeholder:text-purple-300/40 transition"
          />
        </div>
        <button
          type="submit"
          :disabled="sendingOtp"
          class="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-slate-950 font-extrabold py-3.5 rounded-xl transition text-sm shadow-[0_0_24px_rgba(245,158,11,0.4)] active:scale-95 disabled:opacity-50 cursor-pointer"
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
