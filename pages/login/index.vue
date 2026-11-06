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
      class="absolute top-8 left-8 z-20 bg-yellow-400 hover:bg-yellow-300 text-slate-900 px-5 py-2.5 rounded-full font-bold transition shadow-lg text-xs flex items-center gap-2 active:scale-95"
    >
      <span>←</span> กลับหน้าหลัก
    </NuxtLink>

    <!-- Auth Card -->
    <div class="relative z-20 bg-white p-8 sm:p-12 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-slate-100 my-10">
      <!-- Logo & Header -->
      <div class="text-center mb-8">
        <NuxtLink to="/" class="inline-block mb-3">
          <span class="font-heading text-2xl font-black text-slate-900 tracking-tight">
            RMUTP.<span class="text-yellow-500">SCI</span>
          </span>
        </NuxtLink>
        <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-800">
          {{ isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก' }}
        </h2>
        <p class="text-slate-400 text-xs mt-1 font-medium">
          {{ isLogin ? 'ยินดีต้อนรับสู่ระบบ RMUTP.SCI Platform' : 'สร้างบัญชีผู้ใช้งานเพื่อเข้าถึงและแบ่งปันเอกสาร' }}
        </p>
        <div class="h-1 w-10 bg-yellow-400 mx-auto mt-3 rounded-full" />
      </div>

      <!-- Success Alert -->
      <div v-if="successMessage" class="mb-5 p-3.5 bg-green-50 border border-green-200 text-green-700 rounded-2xl text-xs font-medium text-center">
        {{ successMessage }}
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-xs font-medium text-center">
        {{ errorMessage }}
      </div>

      <!-- LOGIN FORM -->
      <form v-if="isLogin" @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-600 mb-1.5 ml-1">
            ชื่อผู้ใช้งาน (Username)
          </label>
          <input
            v-model="formData.username"
            type="text"
            required
            autocomplete="username"
            placeholder="เช่น student6401"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-yellow-400 focus:bg-white text-slate-900 transition shadow-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-600 mb-1.5 ml-1">
            รหัสผ่าน (Password)
          </label>
          <input
            v-model="formData.password"
            type="password"
            required
            autocomplete="current-password"
            placeholder="••••••••"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-yellow-400 focus:bg-white text-slate-900 transition shadow-sm"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3.5 rounded-xl transition text-sm mt-3 shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <span v-if="loading" class="animate-spin text-base">⏳</span>
          <span>{{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}</span>
        </button>

        <div class="text-center pt-3 border-t border-slate-100 mt-4">
          <p class="text-xs text-slate-500">
            ยังไม่มีบัญชีผู้ใช้งาน?
            <button
              type="button"
              @click="() => { isLogin = false; errorMessage = ''; successMessage = '' }"
              class="text-yellow-600 hover:text-yellow-700 font-bold ml-1 hover:underline cursor-pointer"
            >
              สมัครสมาชิกที่นี่
            </button>
          </p>
        </div>
      </form>

      <!-- SIGN UP FORM -->
      <form v-else @submit.prevent="handleSignUp" class="space-y-3.5">
        <div>
          <label class="block text-xs font-bold text-slate-600 mb-1 ml-1">ชื่อผู้ใช้งาน (Username)</label>
          <input
            v-model="formData.username"
            placeholder="ตั้งชื่อผู้ใช้ เช่น student6401"
            required
            class="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-600 mb-1 ml-1">รหัสผ่าน (Password)</label>
          <input
            v-model="formData.password"
            type="password"
            placeholder="กำหนดรหัสผ่าน"
            required
            class="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white"
          />
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1 ml-1">ชื่อ</label>
            <input
              v-model="formData.fname"
              placeholder="ชื่อจริง"
              required
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1 ml-1">นามสกุล</label>
            <input
              v-model="formData.lname"
              placeholder="นามสกุล"
              required
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 focus:bg-white"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1 ml-1">สาขาวิชา</label>
            <select
              v-model="formData.idmajor"
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 cursor-pointer"
            >
              <option v-for="m in majors" :key="m.idmajor" :value="m.idmajor">
                {{ m.major_name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1 ml-1">ชั้นปี</label>
            <select
              v-model="formData.idyear"
              class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-yellow-400 cursor-pointer"
            >
              <option v-for="y in years" :key="y.idyear" :value="y.idyear">
                ชั้นปีที่ {{ y.year }}
              </option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3.5 rounded-xl transition text-xs mt-2 shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <span v-if="loading" class="animate-spin text-base">⏳</span>
          <span>{{ loading ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันการสมัครสมาชิก' }}</span>
        </button>

        <div class="text-center pt-2">
          <button
            type="button"
            @click="() => { isLogin = true; errorMessage = ''; successMessage = '' }"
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
definePageMeta({
  layout: false
})

import { useAuth } from '~/composables/useAuth'
import { useAcademic } from '~/composables/useAcademic'

const route = useRoute()
const { login, register, isAuthenticated, currentUser, checkAuth } = useAuth()
const { majors, years, fetchMajorsAndYears } = useAcademic()

const heroImages: string[] = ['/images/B-Sci-scaled.jpg']
const isLogin = ref<boolean>(true)
const loading = ref<boolean>(false)
const errorMessage = ref<string>('')
const successMessage = ref<string>('')

const formData = ref({
  username: '',
  password: '',
  fname: '',
  lname: '',
  idmajor: '',
  idyear: ''
})

onMounted(async () => {
  // If already logged in, redirect directly to profile
  const user = await checkAuth()
  if (user) {
    if (user.role?.toLowerCase() === 'admin') {
      navigateTo('/admin')
    } else {
      navigateTo('/Allearn_profile')
    }
    return
  }

  // Load majors and years for registration
  try {
    const { majors: m, years: y } = await fetchMajorsAndYears()
    if (m.length > 0) {
      formData.value.idmajor = String(m[0].idmajor)
    }
    if (y.length > 0) {
      formData.value.idyear = String(y[0].idyear)
    }
  } catch (err) {
    console.error('Error loading majors/years:', err)
  }
})

const handleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!formData.value.username.trim() || !formData.value.password.trim()) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
    return
  }

  loading.value = true
  try {
    const account = await login(formData.value.username.trim(), formData.value.password.trim())
    if (!account) {
      errorMessage.value = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'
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

  const { username, password, fname, lname, idmajor, idyear } = formData.value
  if (!username.trim() || !password.trim() || !fname.trim() || !lname.trim()) {
    errorMessage.value = 'กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง'
    return
  }

  loading.value = true
  try {
    await register({
      username: username.trim(),
      password: password.trim(),
      fname: fname.trim(),
      lname: lname.trim(),
      idmajor,
      idyear
    })

    successMessage.value = 'สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบด้วยข้อมูลที่คุณสมัคร'
    isLogin.value = true
    formData.value.password = ''
  } catch (err: any) {
    errorMessage.value = err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก'
  } finally {
    loading.value = false
  }
}

useHead({
  title: computed(() => (isLogin.value ? 'เข้าสู่ระบบ — RMUTP.SCI' : 'สมัครสมาชิก — RMUTP.SCI'))
})
</script>


