<template>
  <nav  class="fixed w-full top-0 bg-white/95 backdrop-blur-md z-[100] border-b border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
    <div class="w-full px-4 py-2.5 flex justify-between items-center gap-4">
      <div class="flex items-center gap-2">
      <!-- ปุ่มสามขีดเปิด Sidebar -->
      <button
        type="button"
        @click="emit('toggleSidebar')"
        class="-ml-1 p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition active:scale-95 cursor-pointer flex items-center justify-center"
        title="เปิด/ปิด เมนู"
      >
        <Menu class="w-5 h-5" />
      </button>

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
    <div class="max-w-7xl mx-auto px-6 py-2.5 flex justify-between items-center gap-4">
      <!-- LOGO -->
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
        <!-- <form @submit.prevent="handleSearch" class="relative w-full">
          <input
            type="text"
            v-model="searchQuery"
            @focus="isSearchOpen = true"
            @blur="setTimeout(() => isSearchOpen = false, 200)"
            :placeholder="t.searchPlaceholder"
            class="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white rounded-xl py-1.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 border border-slate-200 focus:border-rmutp-violet focus:ring-1 focus:ring-rmutp-violet/20 outline-none transition-all"
          />
          <button
            type="submit"
            class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rmutp-violet transition"
            title="ค้นหา"
          >
            <Search class="w-3.5 h-3.5" />
          </button>
        </form> -->
      </div>
      <!-- RIGHT SIDE (Auth & Lang) -->
      <div class="hidden md:flex items-center gap-2.5 shrink-0">
        <!-- Language Switcher -->
        <button
          type="button"
          @click="toggleLanguage"
          class="h-8 px-2.5 flex items-center justify-center rounded-lg text-xs font-bold font-mono border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
        >
          {{ lang === 'th' ? 'EN' : 'TH' }}
        </button>
        <!-- Logged In State -->
        <div v-if="isAuthenticated" class="flex items-center gap-2 bg-slate-50 p-1 pr-2.5 rounded-xl border border-slate-200/80">
          <NuxtLink
            to="/Allearn_profile"
            class="relative w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-rmutp-violet transition"
            :title="t.profile"
          >
            <img
              v-if="currentUser?.profile_img"
              :src="currentUser.profile_img"
              alt="profile"
              class="w-full h-full object-cover"
            />

            <User v-else class="w-3.5 h-3.5" />
          </NuxtLink>



          <span class="text-xs font-medium text-slate-700 max-w-[100px] truncate">
            {{ currentUser?.name || 'User' }}
          </span>



          <button
            type="button"
            @click="logout"
            class="text-slate-400 hover:text-rose-500 transition-colors p-1"
            :title="t.logout"
          >
            <LogOut class="w-3.5 h-3.5" />
          </button>
        </div>



        <!-- Not Logged In State -->

        <div v-else class="flex items-center gap-2">
          <NuxtLink
            to="/login"
            class="flex items-center gap-1.5 bg-slate-900 hover:bg-rmutp-violet text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition active:scale-95 shadow-sm"
          >
            <LogIn class="w-3.5 h-3.5" />
            <span>{{ t.login }}</span>
          </NuxtLink>
        </div>
      </div>



      <!-- Mobile Toggle -->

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



    <!-- MOBILE MENU DRAWER -->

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
          class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110]"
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
          class="fixed top-0 right-0 w-80 h-screen bg-white shadow-2xl p-6 z-[120] flex flex-col justify-between"
        >
          <div>
            <div class="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-rmutp-violet text-white flex items-center justify-center font-heading font-black text-xs shadow-sm">
                  SCI
                </div>
                <span class="font-heading font-black text-lg tracking-tight text-slate-900">
                  RMUTP<span class="text-rmutp-amber">.SCI</span>
                </span>
              </div>
              <button
                type="button"
                @click="isMobileOpen = false"
                class="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X class="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <!-- Mobile Search -->
            <form @submit.prevent="() => { handleSearch(); isMobileOpen = false }" class="relative mb-6">
              <input
                type="text"
                v-model="searchQuery"
                :placeholder="t.searchPlaceholder"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-rmutp-violet"
              />
              <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>
            <nav class="flex flex-col gap-1.5">
              <NuxtLink
                v-for="link in navLinks"
                :key="link.href"
                :to="link.href"
                @click="isMobileOpen = false"
                :class="[
                  'px-3.5 py-2.5 rounded-xl font-medium text-sm transition-colors flex items-center justify-between',
                  isLinkActive(link.href)
                    ? 'bg-purple-50 text-rmutp-violet font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                ]"
              >
                <span>{{ t[link.key] }}</span>
                <span v-if="isLinkActive(link.href)" class="w-1.5 h-1.5 rounded-full bg-rmutp-violet" />
              </NuxtLink>
            </nav>
          </div>
          <!-- Bottom Auth Actions -->
          <div class="pt-6 border-t border-slate-100">
            <template v-if="isAuthenticated">
              <NuxtLink
                to="/Allearn_profile"
                @click="isMobileOpen = false"
                class="flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 rounded-xl font-medium text-sm text-slate-800 transition mb-2 border border-slate-200/80"
              >
                <div class="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold">
                  <User class="w-4 h-4" />
                </div>
                <div class="truncate">
                  <div class="text-xs font-semibold">{{ currentUser?.name || 'ผู้ใช้งาน' }}</div>
                  <div class="text-[11px] text-slate-400 font-normal">{{ t.profile }}</div>
                </div>
              </NuxtLink>
              <button
                type="button"
                @click="() => { logout(); isMobileOpen = false }"
                class="w-full flex items-center justify-center gap-2 p-2.5 text-rose-600 hover:bg-rose-50 rounded-xl font-medium text-xs transition"
              >
                <LogOut class="w-4 h-4" />
                <span>{{ t.logout }}</span>
              </button>
            </template>
            <template v-else>
              <NuxtLink
                to="/login"
                @click="isMobileOpen = false"
                class="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-rmutp-violet text-white py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
              >
                <LogIn class="w-4 h-4" />
                <span>{{ t.login }}</span>
              </NuxtLink>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>
    </div>
  </nav>
</template>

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