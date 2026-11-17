<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { User, Search, Menu, X, LogOut, LayoutGrid, ShieldCheck } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const { currentUser, isAuthenticated, checkAuth, logout } = useAuth()
const { currentLang, toggleLanguage, t, initLanguage } = useLanguage()

const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const isMobileOpen = ref<boolean>(false)
const localProfileImg = ref<string>('')

const isAdmin = computed(() => {
  const role =
    currentUser.value?.role ||
    (import.meta.client ? sessionStorage.getItem('role') || localStorage.getItem('role') : '') ||
    ''
  return role.toLowerCase() === 'admin'
})

// Computed avatar image: checks currentUser state first, then local/sessionStorage
const userProfileImg = computed(() => {
  if (currentUser.value?.profile_img) return currentUser.value.profile_img
  if (localProfileImg.value) return localProfileImg.value
  if (import.meta.client) {
    return sessionStorage.getItem('profile_img') || localStorage.getItem('profile_img') || ''
  }
  return ''
})

const displayName = computed(() => {
  return (
    currentUser.value?.name ||
    currentUser.value?.auser ||
    (import.meta.client ? sessionStorage.getItem('name') || localStorage.getItem('name') : '') ||
    'User'
  )
})

const handleProfileUpdated = async () => {
  if (import.meta.client) {
    localProfileImg.value = sessionStorage.getItem('profile_img') || localStorage.getItem('profile_img') || ''
    await checkAuth()
  }
}

onMounted(async () => {
  initLanguage()
  if (import.meta.client) {
    localProfileImg.value = sessionStorage.getItem('profile_img') || localStorage.getItem('profile_img') || ''
    window.addEventListener('profile-updated', handleProfileUpdated)
  }
  await checkAuth()
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('profile-updated', handleProfileUpdated)
  }
})

// Refresh auth on route change
watch(
  () => route.path,
  async () => {
    if (import.meta.client && (sessionStorage.getItem('idacc') || localStorage.getItem('idacc'))) {
      localProfileImg.value = sessionStorage.getItem('profile_img') || localStorage.getItem('profile_img') || ''
      await checkAuth()
    }
  }
)

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<template>
  <nav class="fixed w-full top-0 bg-white/95 backdrop-blur-md z-[100] border-b border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
    <div class="w-full px-4 sm:px-6 py-2.5 flex justify-between items-center gap-4">
      <!-- LEFT: Hamburger & Logo -->
      <div class="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
        <!-- Hamburger Menu Button (switches to X when open) -->
        <button
          type="button"
          @click="toggleSidebar"
          class="p-2 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-amber-50/70 transition active:scale-95 cursor-pointer shrink-0"
          :title="isSidebarOpen ? 'ปิดเมนู' : 'เปิดเมนู'"
          aria-label="Toggle menu"
        >
          <X v-if="isSidebarOpen" class="w-5 h-5 text-amber-600" />
          <Menu v-else class="w-5 h-5" />
        </button>

        <!-- Science & Technology Logo -->
        <NuxtLink to="/" class="flex items-center gap-2 sm:gap-2.5 group min-w-0">
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm shrink-0 bg-white">
            <img src="/images/logosci.jpg" alt="Science and Technology Logo" class="w-full h-full object-cover" />
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-bold text-xs sm:text-sm tracking-tight text-amber-500 leading-tight truncate">
              {{ t('nav.brand.title') }}
            </span>
            <span class="text-[10px] sm:text-[11px] font-medium text-amber-500/80 leading-tight hidden xs:block truncate">
              {{ t('nav.brand.subtitle') }}
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- RIGHT: Navigation Links & Actions (Figma Style: grouped right with larger fonts) -->
      <div class="flex items-center gap-6 lg:gap-8 shrink-0">
        <!-- Navigation Links (Larger font & easier to read) -->
        <div class="hidden md:flex items-center space-x-6 lg:space-x-8">
          <NuxtLink
            to="/"
            :class="[
              'text-base lg:text-[17px] font-extrabold transition-colors',
              route.path === '/' ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            {{ t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            to="/project"
            :class="[
              'text-base lg:text-[17px] font-extrabold transition-colors',
              route.path.startsWith('/project') ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            {{ t('nav.project') }}
          </NuxtLink>
          <NuxtLink
            to="/Allearn_professor"
            :class="[
              'text-base lg:text-[17px] font-extrabold transition-colors',
              route.path.startsWith('/Allearn_professor') ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            {{ t('nav.advisor') }}
          </NuxtLink>
          <NuxtLink
            to="/contact"
            :class="[
              'text-base lg:text-[17px] font-extrabold transition-colors',
              route.path.startsWith('/contact') ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            {{ t('nav.contact') }}
          </NuxtLink>
        </div>

        <!-- Action Icons (Admin, EN, Grid, Profile) -->
        <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <!-- Admin Dashboard Shortcut (Visible for Admin) -->
          <NuxtLink
            v-if="isAdmin"
            to="/admin"
            class="px-3 py-1 bg-gradient-to-r from-[#582C83] to-purple-800 hover:from-purple-800 hover:to-[#582C83] text-amber-300 rounded-lg text-xs font-extrabold transition shadow-sm flex items-center gap-1.5 cursor-pointer"
            title="เข้าสู่หน้าจัดการระบบ (Admin Panel)"
          >
            <ShieldCheck class="w-3.5 h-3.5 text-amber-400" />
            <span class="hidden sm:inline">Admin</span>
          </NuxtLink>

          <!-- Language Switcher -->
          <button
            type="button"
            @click="toggleLanguage"
            class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer select-none"
            :title="t('nav.switchLang')"
          >
            {{ currentLang === 'th' ? 'EN' : 'TH' }}
          </button>

          <!-- All Projects Grid Icon Button -->
          <NuxtLink
            to="/project"
            class="w-8 h-8 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center transition shadow-sm cursor-pointer"
            :title="t('nav.allProjectsTooltip')"
          >
            <LayoutGrid class="w-4 h-4" />
          </NuxtLink>

          <!-- User Profile Avatar Button -->
          <div class="flex items-center gap-1.5">
            <NuxtLink
              v-if="isAuthenticated"
              to="/Allearn_profile"
              class="relative w-8 h-8 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center overflow-hidden ring-2 ring-amber-400 transition shadow-sm cursor-pointer shrink-0"
              :title="displayName"
            >
              <img
                v-if="userProfileImg"
                :src="userProfileImg"
                alt="profile"
                class="w-full h-full object-cover"
              />
              <User v-else class="w-4 h-4 text-white" />
            </NuxtLink>

            <NuxtLink
              v-else
              to="/login"
              class="w-8 h-8 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center transition shadow-sm cursor-pointer shrink-0"
              :title="t('nav.login')"
            >
              <User class="w-4 h-4 text-white" />
            </NuxtLink>

            <!-- Quick Logout Button if logged in -->
            <button
              v-if="isAuthenticated"
              type="button"
              @click="logout"
              class="text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
              :title="t('nav.logout')"
            >
              <LogOut class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
