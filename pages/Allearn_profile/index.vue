<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Camera, Pencil, LogOut, IdCard, User as UserIcon, GraduationCap, Calendar, ShieldCheck } from 'lucide-vue-next'
import { authService, sheetService } from '~/services'
import type { Account, Sheet } from '~/model'

const user = ref<Account | null>(null)
const mySheets = ref<Sheet[]>([])
const favSheets = ref<Sheet[]>([])
const isModalOpen = ref<boolean>(false)
const loading = ref<boolean>(true)
const idAcc = ref<string>('')

const formatYear = (yearVal?: string | number) => {
  if (!yearVal) return 'ไม่ระบุชั้นปี'
  const str = String(yearVal).trim()
  return str.startsWith('ชั้นปี') ? str : `ชั้นปีที่ ${str}`
}

const fetchData = async (id: string) => {
  loading.value = true
  try {
    const [userData, userSheets, userFavs] = await Promise.all([
      authService.getAccountById(id),
      sheetService.getUserSheets(id),
      sheetService.getUserFavoriteSheets(id)
    ])

    user.value = userData

    if (userData?.profile_img) {
      sessionStorage.setItem('profile_img', userData.profile_img)
      if (import.meta.client) {
        window.dispatchEvent(new Event('profile-updated'))
      }
    }

    mySheets.value = userSheets
    favSheets.value = userFavs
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
    <div v-if="loading" class="min-h-screen flex items-center justify-center text-slate-500 font-bold">
      กำลังโหลดโปรไฟล์...
    </div>

    <main v-else class="max-w-6xl mx-auto pt-32 px-6">
      <!-- Profile Header Section -->
      <section class="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-100 relative flex flex-col md:flex-row gap-8 md:gap-12 items-center mb-16">
        <!-- Avatar Column -->
        <div class="flex flex-col items-center">
          <div
            @click="isModalOpen = true"
            class="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full ring-4 ring-yellow-400 ring-offset-4 overflow-hidden shadow-2xl group cursor-pointer"
            title="คลิกเพื่อเปลี่ยนรูปโปรไฟล์หรือแก้ไขข้อมูล"
          >
            <img
              :src="user?.profile_img || '/images/Exprofile.png'"
              alt="Profile"
              class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
            />
            <!-- Hover Overlay -->
            <div class="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-[2px]">
              <Camera class="w-8 h-8 text-yellow-400 mb-1" />
              <span class="text-xs font-bold">เปลี่ยนรูปโปรไฟล์</span>
            </div>
          </div>

          <div class="flex gap-2.5 mt-6">
            <button
              type="button"
              @click="isModalOpen = true"
              class="px-5 py-2.5 bg-slate-900 text-white rounded-full font-bold text-xs hover:bg-slate-800 transition shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Pencil class="w-3.5 h-3.5 text-yellow-400" />
              <span>แก้ไขโปรไฟล์</span>
            </button>
            <button
              type="button"
              @click="handleLogout"
              class="px-5 py-2.5 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white rounded-full font-bold text-xs border border-red-200 hover:border-transparent transition shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <LogOut class="w-3.5 h-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>

        <!-- Info Column -->
        <div class="text-center md:text-left flex-1 w-full">
          <!-- Status Pill -->
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold mb-3">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>สถานะ: {{ user?.role === 'admin' || user?.role === 'Admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา (Student)' }}</span>
          </div>

          <!-- Greeting & Full Name -->
          <h1 class="text-3xl sm:text-4xl font-black text-slate-800 mb-2 tracking-tight">
            สวัสดี!,
            <span class="text-blue-700">
              {{ user?.name }}
            </span>
            {{ user?.surname }}
          </h1>

          <!-- Badges (Major, Year, Admin) -->
          <div class="flex gap-2.5 mb-6 justify-center md:justify-start flex-wrap">
            <span class="bg-blue-600 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-sm flex items-center gap-1.5">
              <GraduationCap class="w-3.5 h-3.5" />
              {{ user?.Major?.major_name || 'ไม่ระบุสาขา' }}
            </span>

            <span class="bg-amber-100 text-amber-900 px-4 py-1.5 rounded-full text-xs font-bold border border-amber-200 flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-amber-700" />
              {{ formatYear(user?.Year?.year) }}
            </span>

            <span
              v-if="user?.role === 'admin' || user?.role === 'Admin'"
              class="bg-yellow-400 text-slate-900 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1"
            >
              <ShieldCheck class="w-3.5 h-3.5" />
              ADMIN
            </span>
          </div>

          <!-- Student Information Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto md:mx-0">
            <!-- Student ID Card -->
            <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-left flex items-center gap-3 hover:bg-slate-100/70 transition">
              <div class="w-10 h-10 rounded-xl bg-yellow-100 text-yellow-700 flex items-center justify-center shrink-0">
                <IdCard class="w-5 h-5" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">รหัสนักศึกษา</p>
                <p class="text-sm font-extrabold text-slate-800 font-mono truncate">
                  {{ user?.student_id || 'ยังไม่ได้ระบุ' }}
                </p>
              </div>
            </div>

            <!-- Username Card -->
            <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-left flex items-center gap-3 hover:bg-slate-100/70 transition">
              <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <UserIcon class="w-5 h-5" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">ชื่อผู้ใช้ (Username)</p>
                <p class="text-sm font-extrabold text-slate-800 font-mono truncate">
                  @{{ user?.auser || '-' }}
                </p>
              </div>
            </div>
          </div>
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
