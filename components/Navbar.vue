<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { User, Search, Menu, X, LogOut } from 'lucide-vue-next'

const route = useRoute()

type Lang = 'th' | 'en'
const lang = ref<Lang>('th')
const userImg = ref<string | null>(null)
const isSearchOpen = ref<boolean>(false)
const searchQuery = ref<string>('')
const isMobileOpen = ref<boolean>(false)

onMounted(() => {
  if (import.meta.client) {
    const img = sessionStorage.getItem('profile_img')
    if (img) userImg.value = img
  }
})

interface NavTranslation {
  home: string
  project: string
  Allearn_professor: string
  contact: string
  searchPlaceholder: string
  subject: string
  professor: string
  profile: string
  logout: string
}

const translations: Record<Lang, NavTranslation> = {
  th: {
    home: 'หน้าแรก',
    project: 'โปรเจคต์',
    Allearn_professor: 'อาจารย์',
    contact: 'ติดต่อ',
    searchPlaceholder: 'ค้นหาโปรเจคต์หรือชื่ออาจารย์...',
    subject: 'หมวดหมู่แนะนำ',
    professor: 'อาจารย์ยอดนิยม',
    profile: 'โปรไฟล์ของฉัน',
    logout: 'ออกจากระบบ'
  },
  en: {
    home: 'Home',
    project: 'Projects',
    Allearn_professor: 'Professors',
    contact: 'Contact',
    searchPlaceholder: 'Search projects or names...',
    subject: 'Recommended Categories',
    professor: 'Popular Professors',
    profile: 'My Profile',
    logout: 'Logout'
  }
}

const t = computed(() => translations[lang.value])

interface NavLink {
  key: keyof NavTranslation
  href: string
}

const navLinks: NavLink[] = [
  { key: 'home', href: '/' },
  { key: 'project', href: '/project' },
  { key: 'Allearn_professor', href: '/Allearn_professor' },
  { key: 'contact', href: '/contact' }
]

const toggleLanguage = () => {
  lang.value = lang.value === 'th' ? 'en' : 'th'
}

const handleLogout = () => {
  if (import.meta.client) {
    sessionStorage.clear()
    navigateTo('/login')
  }
}
</script>

<template>
  <nav class="fixed w-full top-0 bg-white/80 backdrop-blur-xl z-[100] border-b border-slate-200/50">
    <div class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
      <!-- LOGO -->
      <NuxtLink to="/" class="group">
        <span class="text-2xl font-black text-slate-900 tracking-tighter transition-all group-hover:tracking-normal">
          RMUTP.<span class="text-yellow-500">SCI</span>
        </span>
      </NuxtLink>

      <!-- Desktop Menu Links -->
      <div class="hidden md:flex items-center space-x-1">
        <NuxtLink
          v-for="link in navLinks"
          :key="link.href"
          :to="link.href"
          :class="[
            'relative px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:text-yellow-600 rounded-xl',
            route.path === link.href ? 'text-yellow-600 bg-yellow-50' : 'text-slate-500'
          ]"
        >
          <span class="relative z-10">{{ t[link.key] }}</span>
        </NuxtLink>
      </div>

      <!-- SEARCH BAR -->
      <div class="hidden lg:flex items-center flex-1 max-w-xs mx-8 relative">
        <div class="relative w-full">
          <input
            type="text"
            v-model="searchQuery"
            @focus="isSearchOpen = true"
            @blur="setTimeout(() => isSearchOpen = false, 200)"
            :placeholder="t.searchPlaceholder"
            class="w-full bg-slate-100 rounded-2xl py-2.5 px-10 text-[11px] font-bold focus:ring-2 focus:ring-yellow-400 outline-none transition-all"
          />
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      <!-- RIGHT SIDE -->
      <div class="hidden md:flex items-center gap-4">
        <button
          type="button"
          @click="toggleLanguage"
          class="w-10 h-10 flex items-center justify-center rounded-xl text-[10px] font-black border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          {{ lang === 'th' ? 'EN' : 'TH' }}
        </button>

        <div class="flex items-center gap-2 bg-slate-50 p-1 pr-4 rounded-2xl border border-slate-100">
          <NuxtLink
            to="/Allearn_profile"
            class="relative w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center overflow-hidden hover:scale-105 transition-transform"
          >
            <img v-if="userImg" :src="userImg" alt="profile" class="w-full h-full object-cover" />
            <User v-else class="w-4 h-4" />
          </NuxtLink>
          <button
            type="button"
            @click="handleLogout"
            class="text-slate-400 hover:text-red-500 transition-colors"
            title="ออกจากระบบ"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Mobile Toggle -->
      <div class="md:hidden flex items-center gap-3">
        <button
          type="button"
          @click="isMobileOpen = true"
          class="p-2 bg-slate-100 rounded-xl"
        >
          <Menu class="w-5 h-5 text-slate-900" />
        </button>
      </div>
    </div>

    <!-- MOBILE MENU -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isMobileOpen"
          @click="isMobileOpen = false"
          class="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
        />
      </Transition>

      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-x-full"
        enter-to-class="translate-x-0"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="translate-x-0"
        leave-to-class="translate-x-full"
      >
        <div
          v-if="isMobileOpen"
          class="fixed top-0 right-0 w-80 h-screen bg-white shadow-[-20px_0_50px_rgba(0,0,0,0.1)] p-8 z-50 flex flex-col"
        >
          <div class="flex justify-between items-center mb-12">
            <span class="font-black text-xl tracking-tighter">MENU</span>
            <button
              type="button"
              @click="isMobileOpen = false"
              class="p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X class="w-6 h-6" />
            </button>
          </div>

          <div class="flex flex-col gap-6 flex-1">
            <NuxtLink
              v-for="link in navLinks"
              :key="link.href"
              :to="link.href"
              @click="isMobileOpen = false"
              class="text-2xl font-black text-slate-900 hover:text-yellow-500 transition-colors uppercase italic"
            >
              {{ t[link.key] }}
            </NuxtLink>
          </div>

          <div class="pt-8 border-t border-slate-100 space-y-4">
            <NuxtLink
              to="/Allearn_profile"
              @click="isMobileOpen = false"
              class="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl font-bold"
            >
              <User class="w-5 h-5" /> {{ t.profile }}
            </NuxtLink>
            <button
              type="button"
              @click="handleLogout"
              class="w-full flex items-center gap-4 p-4 text-red-500 font-bold"
            >
              <LogOut class="w-5 h-5" /> {{ t.logout }}
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </nav>
</template>
