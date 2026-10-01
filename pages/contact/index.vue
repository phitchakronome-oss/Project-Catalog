<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Major, Year } from '~/types'

const isLogin = ref<boolean>(true)
const majors = ref<Major[]>([])
const years = ref<Year[]>([])
const loading = ref<boolean>(false)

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

    if (majors.value.length > 0) formData.value.idmajor = String(majors.value[0].idmajor)
    if (years.value.length > 0) formData.value.idyear = String(years.value[0].idyear)
  } catch (err) {
    console.error(err)
  }
})

const handleLogin = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('Account')
      .select('idacc, role, profile_img')
      .eq('auser', formData.value.username)
      .eq('apass', formData.value.password)
      .single()

    if (error || !data) {
      alert('Username หรือ Password ไม่ถูกต้อง')
    } else {
      if (import.meta.client) {
        sessionStorage.setItem('idacc', data.idacc)
        sessionStorage.setItem('role', data.role)
        if (data.profile_img) {
          sessionStorage.setItem('profile_img', data.profile_img)
        }
      }
      navigateTo(data.role?.toLowerCase() === 'admin' ? '/admin' : '/')
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleSignUp = async () => {
  const { username, password, fname, lname, idmajor, idyear } = formData.value
  if (!username || !password || !fname || !lname) return alert('กรุณากรอกข้อมูลให้ครบ')

  loading.value = true
  try {
    const { error } = await supabase.from('Account').insert({
      idacc: crypto.randomUUID(),
      auser: username,
      apass: password,
      name: fname,
      surname: lname,
      idmajor: idmajor,
      idyear: idyear,
      role: 'user'
    })

    if (error) {
      alert(error.message)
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
  title: 'ติดต่อ / เข้าสู่ระบบ — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-white min-h-screen font-sans flex flex-col relative">
    <Navbar />

    <main class="flex-1 flex items-center justify-center p-6 pt-32 z-10">
      <div class="w-full max-w-[400px] bg-white p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100">
        <!-- Logo Section -->
        <div class="text-center mb-6">
          <h2 class="text-slate-800 text-3xl font-black tracking-tighter">
            {{ isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก' }}
          </h2>
          <div class="h-1 w-8 bg-yellow-400 mx-auto mt-1 rounded-full" />
        </div>

        <!-- Login Form -->
        <form v-if="isLogin" @submit.prevent="handleLogin" class="space-y-4">
          <div class="space-y-1">
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Username</label>
            <input
              v-model="formData.username"
              type="text"
              required
              class="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Password</label>
            <input
              v-model="formData.password"
              type="password"
              required
              class="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3 rounded-lg shadow-sm mt-4 transition-colors active:scale-[0.98] disabled:opacity-50"
          >
            {{ loading ? 'PLEASE WAIT...' : 'LOGIN' }}
          </button>

          <div class="text-center mt-4">
            <p class="text-slate-500 text-xs">
              ยังไม่มีบัญชี?
              <span @click="isLogin = false" class="text-yellow-600 font-bold cursor-pointer hover:underline">
                สมัครสมาชิก
              </span>
            </p>
          </div>
        </form>

        <!-- Sign Up Form -->
        <form v-else @submit.prevent="handleSignUp" class="space-y-3">
          <div class="space-y-1">
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Username</label>
            <input
              v-model="formData.username"
              required
              class="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 transition-all"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Password</label>
            <input
              v-model="formData.password"
              type="password"
              required
              class="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 transition-all"
            />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div class="space-y-1">
              <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">ชื่อ</label>
              <input
                v-model="formData.fname"
                placeholder="First Name"
                required
                class="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400"
              />
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">นามสกุล</label>
              <input
                v-model="formData.lname"
                placeholder="Last Name"
                required
                class="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">สาขา</label>
            <select
              v-model="formData.idmajor"
              class="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 cursor-pointer"
            >
              <option v-for="m in majors" :key="m.idmajor" :value="m.idmajor">
                {{ m.major_name }}
              </option>
            </select>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">ชั้นปี</label>
            <select
              v-model="formData.idyear"
              class="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 cursor-pointer"
            >
              <option v-for="y in years" :key="y.idyear" :value="y.idyear">
                ชั้นปีที่ {{ y.year }}
              </option>
            </select>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3 rounded-lg shadow-sm mt-3 transition-colors active:scale-[0.98]"
          >
            {{ loading ? 'SAVING...' : 'SIGN UP' }}
          </button>

          <div class="text-center mt-2">
            <p
              @click="isLogin = true"
              class="text-slate-500 text-xs font-medium underline cursor-pointer hover:text-slate-800 transition-colors"
            >
              กลับไป Login
            </p>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>
