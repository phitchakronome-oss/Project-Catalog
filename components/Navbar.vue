<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { User, Menu, X, LogOut, ShieldCheck, Atom, Sparkles } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const { currentUser, isAuthenticated, isAdmin, checkAuth, logout } = useAuth()
const { currentLang, toggleLanguage, t, initLanguage } = useLanguage()

const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const isMounted = ref<boolean>(false)

const userProfileImg = computed(() => {
  if (!isMounted.value) return ''
  return currentUser.value?.profile_img || ''
})

const displayName = computed(() => {
  if (!isMounted.value) return 'User'
  return currentUser.value?.name || currentUser.value?.email || 'User'
})

const handleProfileUpdated = async () => {
  if (import.meta.client) {
    await checkAuth()
  }
}

onMounted(async () => {
  isMounted.value = true
  initLanguage()
  if (import.meta.client) {
    window.addEventListener('profile-updated', handleProfileUpdated)
  }
  await checkAuth()
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('profile-updated', handleProfileUpdated)
  }
})

watch(
  () => route.path,
  async () => {
    if (import.meta.client && isAuthenticated.value) {
      await checkAuth()
    }
  }
)

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<template>
  <nav class="fixed w-full top-0 z-[100] bg-[#080412]/80 backdrop-blur-2xl border-b border-purple-500/25 shadow-[0_8px_32px_rgba(0,0,0,0.65)]">
    <!-- Top Laser Beam Accent -->
    <div class="h-[2px] w-full bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500 opacity-90" />

    <div class="w-full px-4 sm:px-6 h-[62px] flex justify-between items-center gap-4">
      <!-- LEFT: Hamburger & Futuristic Sci-Tech Brand -->
      <div class="flex items-center gap-2.5 sm:gap-3.5 shrink-0 min-w-0">
        <button
          type="button"
          @click="toggleSidebar"
          class="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-200 hover:text-amber-300 hover:border-amber-400/60 hover:shadow-[0_0_15px_rgba(245,158,11,0.25)] transition-all active:scale-95 cursor-pointer shrink-0"
          :title="isSidebarOpen ? 'ปิดเมนู' : 'เปิดเมนู'"
          aria-label="Toggle menu"
        >
          <X v-if="isSidebarOpen" class="w-5 h-5 text-amber-400" />
          <Menu v-else class="w-5 h-5" />
        </button>

        <!-- Science & Technology Logo -->
        <NuxtLink to="/" class="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <div class="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[2px] bg-gradient-to-tr from-purple-600 via-amber-400 to-yellow-300 shadow-[0_0_18px_rgba(245,158,11,0.35)] group-hover:shadow-[0_0_26px_rgba(245,158,11,0.6)] transition-all shrink-0">
            <div class="w-full h-full rounded-full overflow-hidden bg-slate-950">
              <img src="/images/logosci.jpg" alt="Science and Technology Logo" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </div>
          </div>

          <div class="flex flex-col min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="font-heading font-extrabold text-xs sm:text-sm tracking-wide text-white group-hover:text-amber-300 transition-colors leading-tight truncate">
                {{ t('nav.brand.title') }}
              </span>
              <span class="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono text-[9px] font-bold tracking-wider">
                <Atom class="w-2.5 h-2.5 animate-spin" style="animation-duration: 9s" />
                SCI.LAB
              </span>
            </div>
            <span class="text-[10px] sm:text-[11px] font-medium text-purple-300/80 leading-tight hidden xs:block truncate">
              {{ t('nav.brand.subtitle') }}
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- RIGHT: Navigation Links & Cyber Controls -->
      <div class="flex items-center gap-4 lg:gap-7 shrink-0">
        <!-- Navigation Pill Dock -->
        <div class="hidden md:flex items-center gap-1.5 p-1 rounded-2xl bg-purple-950/45 border border-purple-500/20 backdrop-blur-md">
          <NuxtLink
            to="/"
            :class="[
              'px-3.5 py-1.5 rounded-xl text-sm font-bold transition-all duration-300',
              route.path === '/'
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
                : 'text-slate-200 hover:text-amber-300 hover:bg-purple-500/15'
            ]"
          >
            {{ t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            to="/project"
            :class="[
              'px-3.5 py-1.5 rounded-xl text-sm font-bold transition-all duration-300',
              route.path.startsWith('/project')
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
                : 'text-slate-200 hover:text-amber-300 hover:bg-purple-500/15'
            ]"
          >
            {{ t('nav.project') }}
          </NuxtLink>
          <NuxtLink
            to="/Allearn_professor"
            :class="[
              'px-3.5 py-1.5 rounded-xl text-sm font-bold transition-all duration-300',
              route.path.startsWith('/Allearn_professor')
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
                : 'text-slate-200 hover:text-amber-300 hover:bg-purple-500/15'
            ]"
          >
            {{ t('nav.advisor') }}
          </NuxtLink>
          <NuxtLink
            to="/contact"
            :class="[
              'px-3.5 py-1.5 rounded-xl text-sm font-bold transition-all duration-300',
              route.path.startsWith('/contact')
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
                : 'text-slate-200 hover:text-amber-300 hover:bg-purple-500/15'
            ]"
          >
            {{ t('nav.contact') }}
          </NuxtLink>
        </div>

        <!-- Action Icons (Admin, Language, Profile) -->
        <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <!-- Admin Dashboard Shortcut -->
          <NuxtLink
            v-if="isAdmin"
            to="/admin"
            class="px-3 py-1.5 bg-gradient-to-r from-purple-700 to-[#582C83] hover:from-purple-600 hover:to-purple-800 text-amber-300 border border-amber-400/40 rounded-xl text-xs font-extrabold transition shadow-[0_0_15px_rgba(139,92,246,0.35)] flex items-center gap-1.5 cursor-pointer"
            title="เข้าสู่หน้าจัดการระบบ (Admin Panel)"
          >
            <ShieldCheck class="w-3.5 h-3.5 text-amber-400" />
            <span class="hidden sm:inline">Admin</span>
          </NuxtLink>

          <!-- Language Switcher -->
          <button
            type="button"
            @click="toggleLanguage"
            class="px-3 py-1.5 bg-purple-950/70 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-400/35 hover:border-amber-400 active:scale-95 rounded-xl text-xs font-mono font-extrabold transition-all shadow-sm cursor-pointer select-none"
            :title="t('nav.switchLang')"
          >
            {{ currentLang === 'th' ? 'EN' : 'TH' }}
          </button>

          <!-- User Profile Avatar Button -->
          <div class="flex items-center gap-1.5">
            <NuxtLink
              v-if="isAuthenticated"
              to="/Allearn_profile"
              class="relative w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-purple-600 p-[2px] hover:scale-105 transition-transform shadow-[0_0_15px_rgba(245,158,11,0.35)] cursor-pointer shrink-0"
              :title="displayName"
            >
              <div class="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center">
                <img
                  v-if="userProfileImg"
                  :src="userProfileImg"
                  alt="profile"
                  class="w-full h-full object-cover"
                />
                <User v-else class="w-4 h-4 text-amber-300" />
              </div>
            </NuxtLink>

            <NuxtLink
              v-else
              to="/login"
              class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_16px_rgba(245,158,11,0.35)] active:scale-95 cursor-pointer shrink-0"
              :title="t('nav.login')"
            >
              <User class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">{{ t('nav.login') }}</span>
            </NuxtLink>

            <!-- Quick Logout Button if logged in -->
            <button
              v-if="isAuthenticated"
              type="button"
              @click="logout"
              class="text-purple-300/70 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors p-1.5 cursor-pointer"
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
