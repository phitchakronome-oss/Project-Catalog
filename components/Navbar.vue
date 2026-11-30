<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { User, Search, Menu, X, LogOut, ShieldCheck, Globe, ChevronDown, Check, Upload, LogIn } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const router = useRouter()
const { currentUser, isAuthenticated, isAdmin, checkAuth, logout } = useAuth()
const { currentLang, setLanguage, t, initLanguage } = useLanguage()

const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const isMounted = ref<boolean>(false)

const navSearchQuery = ref<string>('')
const isLangMenuOpen = ref<boolean>(false)
const isProfileMenuOpen = ref<boolean>(false)
const langMenuRef = ref<HTMLElement | null>(null)
const profileMenuRef = ref<HTMLElement | null>(null)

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

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node
  if (langMenuRef.value && !langMenuRef.value.contains(target)) {
    isLangMenuOpen.value = false
  }
  if (profileMenuRef.value && !profileMenuRef.value.contains(target)) {
    isProfileMenuOpen.value = false
  }
}

const handleNavSearch = () => {
  const q = navSearchQuery.value.trim()
  if (q) {
    router.push({ path: '/project', query: { q } })
  } else {
    router.push({ path: '/project' })
  }
}

const selectLang = (lang: 'th' | 'en') => {
  setLanguage(lang)
  isLangMenuOpen.value = false
}

const handleLogout = async () => {
  isProfileMenuOpen.value = false
  await logout()
}

onMounted(async () => {
  isMounted.value = true
  initLanguage()
  if (typeof route.query.q === 'string') {
    navSearchQuery.value = route.query.q
  }
  if (import.meta.client) {
    window.addEventListener('profile-updated', handleProfileUpdated)
    document.addEventListener('click', handleClickOutside)
  }
  await checkAuth()
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('profile-updated', handleProfileUpdated)
    document.removeEventListener('click', handleClickOutside)
  }
})

watch(
  () => route.path,
  async () => {
    isLangMenuOpen.value = false
    isProfileMenuOpen.value = false
    if (import.meta.client && isAuthenticated.value) {
      await checkAuth()
    }
  }
)

watch(
  () => route.query.q,
  (newQ) => {
    navSearchQuery.value = typeof newQ === 'string' ? newQ : ''
  }
)

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<template>
  <nav class="fixed w-full top-0 bg-white/95 backdrop-blur-md z-[100] border-b border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
    <div class="w-full px-3 sm:px-6 h-[57px] flex justify-between items-center gap-2 sm:gap-3 lg:gap-6">
      <!-- LEFT: Hamburger & Brand Logo -->
      <div class="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 md:flex-initial">
        <button
          type="button"
          @click="toggleSidebar"
          class="p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-amber-600 hover:bg-amber-50/80 transition active:scale-95 cursor-pointer shrink-0"
          :title="isSidebarOpen ? 'ซ่อนเมนูด้านข้าง' : 'แสดงเมนูด้านข้าง'"
          aria-label="Toggle menu"
        >
          <Menu class="w-5 h-5" />
        </button>

        <NuxtLink to="/" class="flex items-center gap-2 sm:gap-2.5 group min-w-0">
          <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm shrink-0 bg-white">
            <img src="/images/logosci.jpg" alt="Science and Technology Logo" class="w-full h-full object-cover" />
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-bold text-[11px] sm:text-sm tracking-tight text-amber-500 leading-snug truncate">
              {{ t('nav.brand.title') }}
            </span>
            <span class="text-[11px] font-medium text-slate-700 leading-none hidden sm:block truncate">
              {{ t('nav.brand.subtitle') }}
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- CENTER: Search Pill (Desktop) -->
      <form
        @submit.prevent="handleNavSearch"
        class="hidden md:flex flex-1 max-w-xs lg:max-w-sm mx-auto items-center"
      >
        <div class="relative w-full">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="navSearchQuery"
            type="text"
            :placeholder="currentLang === 'th' ? 'ค้นหาโครงงาน, งานวิจัย...' : 'Search projects, research...'"
            class="w-full pl-9 pr-4 py-1.5 bg-slate-50/80 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-full text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 outline-none transition-all"
          />
        </div>
      </form>

      <!-- RIGHT: Navigation Links + Divider + Utility Controls (Language, Admin, Profile) -->
      <div class="flex items-center gap-3 lg:gap-5 shrink-0 h-full">
        <!-- Navigation Links -->
        <div class="hidden lg:flex items-center gap-1 xl:gap-2 h-full">
          <NuxtLink
            to="/"
            :class="[
              'relative h-full flex items-center px-3 text-sm font-bold transition-colors',
              route.path === '/' ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            <span>{{ t('nav.home') }}</span>
            <span
              v-if="route.path === '/'"
              class="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-amber-500"
            />
          </NuxtLink>
          <NuxtLink
            to="/project"
            :class="[
              'relative h-full flex items-center px-3 text-sm font-bold transition-colors',
              route.path.startsWith('/project') ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            <span>{{ t('nav.project') }}</span>
            <span
              v-if="route.path.startsWith('/project')"
              class="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-amber-500"
            />
          </NuxtLink>
          <NuxtLink
            to="/Allearn_professor"
            :class="[
              'relative h-full flex items-center px-3 text-sm font-bold transition-colors',
              route.path.startsWith('/Allearn_professor') ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            <span>{{ t('nav.advisor') }}</span>
            <span
              v-if="route.path.startsWith('/Allearn_professor')"
              class="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-amber-500"
            />
          </NuxtLink>
          <NuxtLink
            to="/contact"
            :class="[
              'relative h-full flex items-center px-3 text-sm font-bold transition-colors',
              route.path.startsWith('/contact') ? 'text-amber-600' : 'text-amber-500 hover:text-amber-600'
            ]"
          >
            <span>{{ t('nav.contact') }}</span>
            <span
              v-if="route.path.startsWith('/contact')"
              class="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-amber-500"
            />
          </NuxtLink>
        </div>

        <!-- Subtle Divider between Nav Links & Utility Controls -->
        <div class="hidden lg:block h-5 w-px bg-slate-200 shrink-0" />

        <!-- Utility Controls: Language, Admin, Profile -->
        <div class="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <!-- Language Dropdown -->
          <div ref="langMenuRef" class="relative shrink-0">
            <button
              type="button"
              @click="isLangMenuOpen = !isLangMenuOpen; isProfileMenuOpen = false"
              class="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold transition cursor-pointer select-none"
              :title="t('nav.switchLang')"
            >
              <Globe class="w-4 h-4 text-slate-500" />
              <span class="uppercase">{{ currentLang }}</span>
              <ChevronDown class="w-3.5 h-3.5 text-slate-400 transition-transform" :class="isLangMenuOpen ? 'rotate-180' : ''" />
            </button>

            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 translate-y-1 scale-95"
              enter-to-class="opacity-100 translate-y-0 scale-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 translate-y-0 scale-100"
              leave-to-class="opacity-0 translate-y-1 scale-95"
            >
              <div
                v-if="isLangMenuOpen"
                class="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50"
              >
                <button
                  type="button"
                  @click="selectLang('en')"
                  class="w-full px-3.5 py-2 text-left text-xs font-semibold flex items-center justify-between hover:bg-amber-50 transition cursor-pointer"
                  :class="currentLang === 'en' ? 'text-amber-600' : 'text-slate-600'"
                >
                  <span>English</span>
                  <Check v-if="currentLang === 'en'" class="w-3.5 h-3.5 text-amber-500" />
                </button>
                <button
                  type="button"
                  @click="selectLang('th')"
                  class="w-full px-3.5 py-2 text-left text-xs font-semibold flex items-center justify-between hover:bg-amber-50 transition cursor-pointer"
                  :class="currentLang === 'th' ? 'text-amber-600' : 'text-slate-600'"
                >
                  <span>ไทย</span>
                  <Check v-if="currentLang === 'th'" class="w-3.5 h-3.5 text-amber-500" />
                </button>
              </div>
            </Transition>
          </div>

          <!-- Admin Dashboard Shortcut (Visible for Admin) -->
          <NuxtLink
            v-if="isAdmin"
            to="/admin"
            class="px-2 sm:px-3 py-1.5 bg-gradient-to-r from-[#582C83] to-purple-800 hover:from-purple-800 hover:to-[#582C83] text-amber-300 rounded-lg text-xs font-extrabold transition shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
            title="เข้าสู่หน้าจัดการระบบ (Admin Panel)"
          >
            <ShieldCheck class="w-3.5 h-3.5 text-amber-400" />
            <span class="hidden sm:inline">Admin</span>
          </NuxtLink>

          <!-- User Profile Avatar Dropdown -->
          <div ref="profileMenuRef" class="relative shrink-0">
            <button
              v-if="isAuthenticated"
              type="button"
              @click="isProfileMenuOpen = !isProfileMenuOpen; isLangMenuOpen = false"
              class="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center overflow-hidden ring-2 ring-amber-400/70 transition shadow-sm cursor-pointer shrink-0"
              :title="displayName"
            >
              <img
                v-if="userProfileImg"
                :src="userProfileImg"
                alt="profile"
                class="w-full h-full object-cover"
              />
              <User v-else class="w-4 h-4 text-white" />
            </button>

            <NuxtLink
              v-else
              to="/login"
              class="w-9 h-9 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center transition shadow-sm cursor-pointer shrink-0"
              :title="t('nav.login')"
            >
              <User class="w-4 h-4 text-white" />
            </NuxtLink>

            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 translate-y-1 scale-95"
              enter-to-class="opacity-100 translate-y-0 scale-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 translate-y-0 scale-100"
              leave-to-class="opacity-0 translate-y-1 scale-95"
            >
              <div
                v-if="isAuthenticated && isProfileMenuOpen"
                class="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50"
              >
                <div class="px-3.5 py-2 border-b border-slate-100">
                  <p class="text-xs font-bold text-slate-800 truncate">{{ displayName }}</p>
                </div>
                <NuxtLink
                  to="/Allearn_profile"
                  @click="isProfileMenuOpen = false"
                  class="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-600 transition"
                >
                  <User class="w-3.5 h-3.5 text-slate-400" />
                  <span>{{ currentLang === 'th' ? 'โปรไฟล์' : 'Profile' }}</span>
                </NuxtLink>
                <NuxtLink
                  to="/Allearn_uploadui"
                  @click="isProfileMenuOpen = false"
                  class="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-600 transition"
                >
                  <Upload class="w-3.5 h-3.5 text-slate-400" />
                  <span>{{ currentLang === 'th' ? 'อัปโหลดผลงาน' : 'Upload' }}</span>
                </NuxtLink>
                <button
                  type="button"
                  @click="handleLogout"
                  class="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer border-t border-slate-100 mt-1 pt-2"
                >
                  <LogOut class="w-3.5 h-3.5" />
                  <span>{{ currentLang === 'th' ? 'ออกจากระบบ' : 'Logout' }}</span>
                </button>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
