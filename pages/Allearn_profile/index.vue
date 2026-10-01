<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Account, Sheet } from '~/types'

const user = ref<Account | null>(null)
const mySheets = ref<Sheet[]>([])
const favSheets = ref<Sheet[]>([])
const isModalOpen = ref<boolean>(false)
const loading = ref<boolean>(true)
const idAcc = ref<string>('')

const fetchData = async (id: string) => {
  loading.value = true
  try {
    const { data: userData } = await supabase
      .from('Account')
      .select(`
        idacc,
        auser,
        name,
        surname,
        profile_img,
        role,
        Major(major_name),
        Year(year)
      `)
      .eq('idacc', id)
      .single()

    user.value = userData as unknown as Account

    if (userData?.profile_img) {
      sessionStorage.setItem('profile_img', userData.profile_img)
    }

    const { data: myData } = await supabase
      .from('Sheet')
      .select(`
        created_at,
        file_url,
        sheet_cover,
        sheet_name
      `)
      .eq('idacc', id)
      .order('created_at', { ascending: false })

    mySheets.value = (myData as Sheet[]) || []

    const { data: favData } = await supabase
      .from('favsheet')
      .select(`
        Sheet(file_url, sheet_cover, sheet_name, created_at)
      `)
      .eq('idacc', id)

    const cleanFavs =
      (favData?.map((f: any) => f.Sheet).filter(Boolean) as Sheet[]) || []

    favSheets.value = cleanFavs
  } catch (err) {
    console.error('Fetch error:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    const id = sessionStorage.getItem('idacc')
    if (!id) {
      navigateTo('/login')
      return
    }
    idAcc.value = id
    fetchData(id)
  }
})

const handleLogout = () => {
  if (import.meta.client) {
    sessionStorage.clear()
    navigateTo('/login')
  }
}

useHead({
  title: 'โปรไฟล์ของฉัน — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-[#f1f5f9] min-h-screen font-sans pb-20">
    <Navbar />

    <div v-if="loading" class="min-h-screen flex items-center justify-center text-slate-500 font-bold">
      กำลังโหลดโปรไฟล์...
    </div>

    <main v-else class="max-w-6xl mx-auto pt-32 px-6">
      <!-- Profile Header Section -->
      <section class="bg-white rounded-[3rem] p-10 shadow-xl border border-white relative flex flex-col md:flex-row gap-10 items-center mb-16">
        <div class="flex flex-col items-center">
          <div class="relative w-52 h-52 rounded-full ring-4 ring-yellow-400 ring-offset-4 overflow-hidden shadow-2xl">
            <img
              :src="user?.profile_img || '/images/Exprofile.png'"
              alt="Profile"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="flex gap-2 mt-6">
            <button
              type="button"
              @click="isModalOpen = true"
              class="px-6 py-2 bg-slate-900 text-white rounded-full font-bold text-xs hover:bg-slate-800 transition"
            >
              แก้ไขโปรไฟล์
            </button>
            <button
              type="button"
              @click="handleLogout"
              class="px-6 py-2 bg-red-500 text-white rounded-full font-bold text-xs hover:bg-red-600 transition"
            >
              LOGOUT
            </button>
          </div>
        </div>

        <div class="text-center md:text-left flex-1">
          <h1 class="text-4xl font-black text-slate-800 mb-2">
            สวัสดี!,
            <span class="text-blue-700">
              {{ user?.name }}
            </span>
            {{ user?.surname }}
          </h1>

          <div class="flex gap-3 mb-6 justify-center md:justify-start flex-wrap">
            <span class="bg-blue-600 text-white px-5 py-1.5 rounded-full text-xs font-bold">
              {{ user?.Major?.major_name || 'ไม่ระบุสาขา' }}
            </span>

            <span class="bg-cyan-100 text-cyan-800 px-5 py-1.5 rounded-full text-xs font-bold border border-cyan-200">
              ชั้นปีที่ {{ user?.Year?.year || '-' }}
            </span>

            <span
              v-if="user?.role === 'admin' || user?.role === 'Admin'"
              class="bg-yellow-400 text-slate-900 px-4 py-1.5 rounded-full text-xs font-black uppercase"
            >
              ADMIN
            </span>
          </div>

          <p class="text-xs font-mono text-slate-400">
            Username: @{{ user?.auser }}
          </p>
        </div>
      </section>

      <!-- Sheet Grids -->
      <SheetGrid
        title="ชีทของฉัน"
        :data="mySheets"
        emptyMsg="คุณยังไม่ได้อัปโหลดชีทเลย"
        :showBtn="true"
      />

      <SheetGrid
        title="ชีทที่ถูกใจ"
        :data="favSheets"
        emptyMsg="ยังไม่มีชีทที่ถูกใจ"
      />
    </main>

    <!-- Edit Profile Modal -->
    <EditProfileModal
      v-if="isModalOpen"
      :user="user"
      :idAcc="idAcc"
      @close="isModalOpen = false"
      @save="fetchData(idAcc)"
    />
  </div>
</template>
