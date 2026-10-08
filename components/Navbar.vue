<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { User, Search, Menu, X, LogOut, LogIn } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'

const route = useRoute()
const { currentUser, isAuthenticated, checkAuth, logout } = useAuth()

type Lang = 'th' | 'en'
const lang = useState<Lang>('app_lang', () => 'th')
const isSearchOpen = ref<boolean>(false)
const searchQuery = ref<string>('')
const isMobileOpen = ref<boolean>(false)


onMounted(async () => {
  await checkAuth()
})

interface NavTranslation {
  home: string
  project: string
  Allearn_professor: string
  contact: string
  searchPlaceholder: string
  profile: string
  login: string
  logout: string
}

const translations: Record<Lang, NavTranslation> = {
  th: {
    home: 'หน้าแรก',
    project: 'โปรเจคต์',
    Allearn_professor: 'อาจารย์',
    contact: 'ติดต่อเรา',
    searchPlaceholder: 'ค้นหาชีทสรุปหรืออาจารย์...',
    profile: 'โปรไฟล์ของฉัน',
    login: 'เข้าสู่ระบบ',
    logout: 'ออกจากระบบ'
  },
  en: {
    home: 'Home',
    project: 'Projects',
    Allearn_professor: 'Professors',
    contact: 'Contact Us',
    searchPlaceholder: 'Search sheets or professors...',
    profile: 'My Profile',
    login: 'Login',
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

const isLinkActive = (href: string) => {
  if (href === '/') return route.path === '/'
  return route.path.startsWith(href)
}

const toggleLanguage = () => {
  lang.value = lang.value === 'th' ? 'en' : 'th'
}

const handleSearch = () => {
  const query = searchQuery.value.trim()
  if (query) {
    navigateTo(`/project?q=${encodeURIComponent(query)}`)
  } else {
    navigateTo('/project')
  }
}


  const emit = defineEmits<{
  (e: 'toggleSidebar'): void
}>()
</script>

<template>
  <nav class="fixed w-full top-0 bg-white/95 backdrop-blur-md z-[100] border-b border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
    <div class=" mx-auto pl-1 pr-4 py-2.5 flex justify-between items-center gap-4">
      
      <!-- LOGO + Sidebar Toggle -->
      <div class="flex items-center gap-3">
        <!-- ปุ่มสามขีดสำหรับเปิด/ปิด Sidebar -->
        <button
          type="button"
          @click="emit('toggleSidebar')"
          class="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition active:scale-95 cursor-pointer"
          style="margin: 0px 20px;"
          title="เปิด/ปิด เมนู"
        >
          <Menu class="w-5 h-5" />
        </button>

        <!-- LOGO -->
        <NuxtLink to="/" class="group flex items-center gap-2.5 shrink-0">
          <div class="w-8 h-8 rounded-lg bg-rmutp-violet text-white flex items-center justify-center font-heading font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
            SCI
          </div>
          <div class="flex flex-col">
            <span class="font-heading text-lg font-black text-slate-900 tracking-tight leading-none group-hover:text-rmutp-violet transition-colors">
              RMUTP<span class="text-rmutp-amber">.SCI</span>
            </span>
            <span class="text-[10px] text-slate-400 font-medium leading-tight">คณะวิทยาศาสตร์และเทคโนโลยี</span>
          </div>
        </NuxtLink>
      </div>

      <!-- Desktop Menu Links -->
      <div class="hidden md:flex items-center space-x-1 shrink-0">
        <NuxtLink
          v-for="link in navLinks"
          :key="link.href"
          :to="link.href"
          :class="[
            'relative px-3.5 py-2 text-sm transition-colors',
            isLinkActive(link.href)
              ? 'text-rmutp-violet font-bold'
              : 'text-slate-600 hover:text-slate-900 font-medium'
          ]"
        >
          {{ t[link.key] }}
          <span
            v-if="isLinkActive(link.href)"
            class="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-rmutp-violet rounded-full"
          />
        </NuxtLink>
      </div>

      <!-- SEARCH BAR -->
      <div class="hidden lg:flex items-center flex-1 max-w-xs mx-4 relative">
        <!-- Search Input ... -->
      </div>

      <!-- RIGHT SIDE (Auth & Lang) -->
      <div class="hidden md:flex items-center gap-2.5 shrink-0">
        <!-- Language Switcher & Profile/Login ... -->
      </div>

      <!-- Mobile Toggle (สำหรับ Drawer บนมือถือ) -->
      <div class="md:hidden flex items-center gap-2">
        <button
          type="button"
          @click="toggleLanguage"
          class="h-8 px-2.5 rounded-lg text-xs font-bold font-mono border border-slate-200"
        >
          {{ lang === 'th' ? 'EN' : 'TH' }}
        </button>
        <button
          type="button"
          @click="isMobileOpen = true"
          class="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
        >
          <Menu class="w-5 h-5 text-slate-900" />
        </button>
      </div>
    </div>

    <!-- MOBILE MENU DRAWER (Teleport) -->
    <!-- ... คงเดิม ... -->
  </nav>
</template>
