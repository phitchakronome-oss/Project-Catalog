<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Camera, Pencil, LogOut, IdCard, Mail, GraduationCap, Calendar, ShieldCheck } from 'lucide-vue-next'
import { sheetService } from '~/services'
import { useAuth } from '~/composables/useAuth'
import type { Account, Sheet } from '~/model'

definePageMeta({
  middleware: 'auth'
})

const { currentUser, checkAuth, logout } = useAuth()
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
    const [freshUser, userSheets, userFavs] = await Promise.all([
      checkAuth(),
      sheetService.getUserSheets(id),
      sheetService.getUserFavoriteSheets(id)
    ])

    user.value = freshUser || currentUser.value
    mySheets.value = userSheets
    favSheets.value = userFavs
  } catch (err) {
    console.error('Fetch error:', err)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const acc = currentUser.value || (await checkAuth())
  if (!acc?.idacc) {
    navigateTo('/login?redirect=/Allearn_profile')
    return
  }
  idAcc.value = acc.idacc
  await fetchData(acc.idacc)
})

const handleLogout = () => {
  logout()
}

useHead({
  title: 'โปรไฟล์ของฉัน — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen font-sans pb-24 text-slate-900">
    <div v-if="loading" class="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-[#582C83] font-bold">
      <div class="w-10 h-10 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
      <span class="text-xs sm:text-sm font-mono">กำลังโหลดข้อมูลโปรไฟล์...</span>
    </div>

    <main v-else class="max-w-6xl mx-auto pt-10 sm:pt-14 px-4 sm:px-6">
      <!-- Bright Holographic Profile Header Section -->
      <section class="relative sci-card rounded-[30px] p-6 sm:p-10 md:p-12 overflow-hidden flex flex-col md:flex-row gap-8 md:gap-12 items-center mb-14">
        <div class="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500" />
        <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-300/20 blur-3xl pointer-events-none" />

        <!-- Avatar Column -->
        <div class="flex flex-col items-center pt-2 relative z-10">
          <div
            @click="isModalOpen = true"
            class="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full p-[3px] bg-gradient-to-tr from-[#582C83] via-amber-400 to-purple-500 shadow-[0_10px_30px_rgba(88,44,131,0.2)] group cursor-pointer"
            title="คลิกเพื่อเปลี่ยนรูปโปรไฟล์หรือแก้ไขข้อมูล"
          >
            <div class="w-full h-full rounded-full overflow-hidden bg-white relative">
              <img
                :src="user?.profile_img || '/images/Exprofile.png'"
                alt="Profile"
                class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-[#582C83]/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-xs">
                <Camera class="w-8 h-8 text-amber-300 mb-1" />
                <span class="text-xs font-bold text-amber-100">เปลี่ยนรูปโปรไฟล์</span>
              </div>
            </div>
          </div>

          <div class="flex gap-2.5 mt-6">
            <button
              type="button"
              @click="isModalOpen = true"
              class="px-5 py-2.5 bg-gradient-to-r from-[#582C83] to-purple-700 hover:from-amber-500 hover:to-amber-400 text-amber-300 hover:text-slate-950 rounded-full font-extrabold text-xs transition shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Pencil class="w-3.5 h-3.5" />
              <span>แก้ไขโปรไฟล์</span>
            </button>
            <button
              type="button"
              @click="handleLogout"
              class="px-5 py-2.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-full font-bold text-xs border border-rose-200 hover:border-transparent transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <LogOut class="w-3.5 h-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>

        <!-- Info Column -->
        <div class="text-center md:text-left flex-1 w-full pt-2 relative z-10">
          <!-- Status Pill -->
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-100/90 border border-purple-200 text-[#582C83] text-xs font-bold mb-3">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>สถานะ: {{ user?.role?.toLowerCase() === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา (Student)' }}</span>
          </div>

          <!-- Greeting & Full Name -->
          <h1 class="font-heading text-3xl sm:text-4xl font-black text-slate-900 mb-3 tracking-tight">
            สวัสดี!,
            <span class="sci-text-gradient">
              {{ user?.name }}
            </span>
            {{ user?.surname }}
          </h1>

          <!-- Badges (Major, Year, Admin) -->
          <div class="flex gap-2.5 mb-6 justify-center md:justify-start flex-wrap">
            <span class="bg-gradient-to-r from-[#582C83] to-purple-700 text-white px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs">
              <GraduationCap class="w-3.5 h-3.5 text-amber-300" />
              {{ user?.Major?.major_name || 'ไม่ระบุสาขา' }}
            </span>

            <span class="bg-amber-100/90 text-amber-800 px-4 py-1.5 rounded-full text-xs font-bold border border-amber-300 flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-amber-600" />
              {{ formatYear(user?.Year?.year) }}
            </span>

            <NuxtLink
              v-if="user?.role?.toLowerCase() === 'admin'"
              to="/admin"
              class="bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition shadow-sm"
              title="ไปที่หน้าจัดการระบบ Admin Dashboard"
            >
              <ShieldCheck class="w-3.5 h-3.5" />
              <span>ADMIN PANEL →</span>
            </NuxtLink>
          </div>

          <!-- Student Information Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl mx-auto md:mx-0">
            <!-- Student ID Card -->
            <div class="bg-purple-50/70 border border-purple-200 hover:border-amber-400 rounded-2xl p-4 text-left flex items-center gap-3.5 transition">
              <div class="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                <IdCard class="w-5 h-5" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">รหัสนักศึกษา</p>
                <p class="text-sm font-extrabold text-slate-900 font-mono truncate mt-0.5">
                  {{ user?.student_id || 'ยังไม่ได้ระบุ' }}
                </p>
              </div>
            </div>

            <!-- Email Card -->
            <div class="bg-purple-50/70 border border-purple-200 hover:border-amber-400 rounded-2xl p-4 text-left flex items-center gap-3.5 transition">
              <div class="w-10 h-10 rounded-xl bg-purple-100 border border-purple-300 text-[#582C83] flex items-center justify-center shrink-0">
                <Mail class="w-5 h-5" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  อีเมลมหาลัย
                </p>
                <p class="text-sm font-extrabold text-[#582C83] font-mono break-all mt-0.5">
                  {{ user?.email || 'ยังไม่ได้ระบุอีเมล' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Project Grids -->
      <SheetGrid
        title="โครงงานและผลงานของฉัน"
        :data="mySheets"
        emptyMsg="คุณยังไม่ได้อัปโหลดโครงงานหรือผลงานเลย"
        :showBtn="true"
      />

      <SheetGrid
        title="โครงงานที่บันทึกไว้ (ถูกใจ)"
        :data="favSheets"
        emptyMsg="ยังไม่มีโครงงานที่กดถูกใจ"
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
