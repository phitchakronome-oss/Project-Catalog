<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Major, Year } from '~/types'

const heroImages: string[] = ['/images/B-Sci-scaled.jpg']
const isLogin = ref<boolean>(true)
const loading = ref<boolean>(false)
const error = ref<string>('')

const majors = ref<Major[]>([])
const years = ref<Year[]>([])

const formData = ref({
  username: '',
  password: '',
  fname: '',
  lname: '',
  idmajor: '',
  idyear: ''
})

onMounted(async () => {
  try {
    const [{ data: majorData }, { data: yearData }] = await Promise.all([
      supabase.from('Major').select('*'),
      supabase.from('Year').select('*')
    ])
    majors.value = (majorData as Major[]) || []
    years.value = (yearData as Year[]) || []

    if (majors.value.length > 0) {
      formData.value.idmajor = String(majors.value[0].idmajor)
    }
    if (years.value.length > 0) {
      formData.value.idyear = String(years.value[0].idyear)
    }
  } catch (err) {
    console.error('Error loading majors/years:', err)
  }
})

const handleLogin = async () => {
  loading.value = true
  error.value = ''

  try {
    const { data, error: err } = await supabase
      .from('Account')
      .select('idacc, role, profile_img')
      .eq('auser', formData.value.username)
      .eq('apass', formData.value.password)
      .single()

    if (err || !data) {
      error.value = 'Username หรือ Password ไม่ถูกต้อง'
    } else {
      if (import.meta.client) {
        sessionStorage.setItem('idacc', data.idacc)
        sessionStorage.setItem('role', data.role)
        if (data.profile_img) {
          sessionStorage.setItem('profile_img', data.profile_img)
        }
      }

      if (data.role?.toLowerCase() === 'admin') {
        navigateTo('/admin')
      } else {
        navigateTo('/Allearn_profile')
      }
    }
  } catch (err) {
    console.error(err)
    error.value = 'เกิดข้อผิดพลาดในการเชื่อมต่อ'
  } finally {
    loading.value = false
  }
}

const handleSignUp = async () => {
  const { username, password, fname, lname, idmajor, idyear } = formData.value
  if (!username || !password || !fname || !lname) {
    alert('กรุณากรอกข้อมูลให้ครบ')
    return
  }

  loading.value = true
  try {
    const { error: err } = await supabase.from('Account').insert({
      idacc: crypto.randomUUID(),
      auser: username,
      apass: password,
      name: fname,
      surname: lname,
      idmajor: idmajor,
      idyear: idyear,
      role: 'user'
    })

    if (err) {
      alert(err.message)
    } else {
      alert('สมัครสมาชิกสำเร็จ!')
      isLogin.value = true
    }
  } catch (err: any) {
    alert(err.message || 'เกิดข้อผิดพลาด')
  } finally {
    loading.value = false
  }
}

useHead({
  title: computed(() => (isLogin.value ? 'เข้าสู่ระบบ — RMUTP.SCI' : 'สมัครสมาชิก — RMUTP.SCI'))
})
</script>

<template>
  <div class="relative min-h-screen flex flex-col justify-center items-center overflow-x-hidden font-sans">
    <!-- Background & Overlay -->
    <div class="absolute inset-0 z-0">
      <div
        class="absolute inset-0 bg-cover bg-center"
        :style="{ backgroundImage: `url(${heroImages[0]})` }"
      />
      <div class="absolute inset-0 bg-black/70" />
    </div>

    <!-- Back Button -->
    <NuxtLink
      to="/"
      class="absolute top-10 left-10 z-20 bg-yellow-500 text-black px-6 py-2.5 rounded-full font-bold hover:bg-yellow-400 transition shadow-lg text-sm"
    >
      ← กลับไปหน้าหลัก
    </NuxtLink>

    <!-- Auth Card -->
    <div class="relative z-20 bg-white p-12 rounded-[3.5rem] shadow-[0_25px_80px_rgba(0,0,0,0.5)] w-[95%] max-w-[450px] border border-slate-100 my-20">
      <div class="text-center mb-10">
        <h2 class="text-slate-800 text-4xl font-black tracking-tighter uppercase italic">
          {{ isLogin ? 'Sign In' : 'Sign Up' }}
        </h2>
        <div class="h-1.5 w-12 bg-yellow-400 mx-auto mt-2 rounded-full" />
      </div>

      <p v-if="error" class="text-red-500 text-center text-sm mb-5 font-bold">
        {{ error }}
      </p>

      <!-- LOGIN FORM -->
      <form v-if="isLogin" @submit.prevent="handleLogin" class="space-y-6 px-2">
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase text-slate-400 ml-1 tracking-[0.2em]">
            Username
          </label>
          <input
            v-model="formData.username"
            type="text"
            required
            placeholder="Enter your username"
            class="w-full px-6 py-4 text-base bg-slate-50 border border-slate-200 rounded-[1.5rem] outline-none focus:border-yellow-400 text-black transition-all shadow-sm"
          />
        </div>

        <div class="space-y-2">
          <label class="text-xs font-bold uppercase text-slate-400 ml-1 tracking-[0.2em]">
            Password
          </label>
          <input
            v-model="formData.password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full px-6 py-4 text-base bg-slate-50 border border-slate-200 rounded-[1.5rem] outline-none focus:border-yellow-400 text-black transition-all shadow-sm"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-yellow-400 text-black font-black py-4 rounded-[1.5rem] hover:bg-black hover:text-white transition-all text-sm tracking-[0.2em] uppercase mt-4 shadow-xl active:scale-95 disabled:opacity-50"
        >
          {{ loading ? 'Processing...' : 'Login Now' }}
        </button>

        <p class="text-center text-sm text-slate-400 pt-4">
          ยังไม่มีบัญชี?
          <span
            @click="isLogin = false"
            class="text-yellow-600 font-bold cursor-pointer hover:underline underline-offset-8 ml-1"
          >
            สมัครสมาชิก
          </span>
        </p>
      </form>

      <!-- SIGN UP FORM -->
      <form v-else @submit.prevent="handleSignUp" class="space-y-5 px-2">
        <div class="space-y-2">
          <label class="text-[11px] font-bold uppercase text-slate-400 ml-1 tracking-[0.15em]">
            Account Information
          </label>
          <div class="grid grid-cols-1 gap-3">
            <input
              v-model="formData.username"
              placeholder="Username"
              required
              class="w-full px-5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-black outline-none focus:border-yellow-400"
            />
            <input
              v-model="formData.password"
              type="password"
              placeholder="Password"
              required
              class="w-full px-5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-black outline-none focus:border-yellow-400"
            />
          </div>
        </div>

        <div class="space-y-2">
          <label class="text-[11px] font-bold uppercase text-slate-400 ml-1 tracking-[0.15em]">
            Personal Details
          </label>
          <div class="grid grid-cols-2 gap-3">
            <input
              v-model="formData.fname"
              placeholder="ชื่อ"
              required
              class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-black outline-none focus:border-yellow-400"
            />
            <input
              v-model="formData.lname"
              placeholder="นามสกุล"
              required
              class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-black outline-none focus:border-yellow-400"
            />
          </div>
        </div>

        <div class="space-y-2">
          <label class="text-[11px] font-bold uppercase text-slate-400 ml-1 tracking-[0.15em]">
            Academic
          </label>
          <div class="grid grid-cols-1 gap-3">
            <select
              v-model="formData.idmajor"
              class="w-full px-5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-black outline-none focus:border-yellow-400 cursor-pointer"
            >
              <option v-for="m in majors" :key="m.idmajor" :value="m.idmajor">
                {{ m.major_name }}
              </option>
            </select>
            <select
              v-model="formData.idyear"
              class="w-full px-5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-black outline-none focus:border-yellow-400 cursor-pointer"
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
          class="w-full bg-yellow-400 text-black font-black py-4 rounded-xl hover:bg-black hover:text-white transition-all text-xs tracking-[0.2em] uppercase mt-4 shadow-xl active:scale-95 disabled:opacity-50"
        >
          {{ loading ? 'Saving...' : 'Create Account' }}
        </button>

        <p
          @click="isLogin = true"
          class="text-center text-xs text-slate-400 underline cursor-pointer hover:text-slate-800 pt-2 underline-offset-8"
        >
          กลับไปหน้าเข้าสู่ระบบ
        </p>
      </form>
    </div>
  </div>
</template>
