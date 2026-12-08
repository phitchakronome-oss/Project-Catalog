<script setup lang="ts">
import { watch } from 'vue'
import { LayoutGrid, Home, FolderKanban, GraduationCap, Upload, Phone, FileCheck2, FileCode2 } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const { t } = useLanguage()

const closeSidebarOnMobile = () => {
  if (import.meta.client && window.innerWidth < 768) {
    isSidebarOpen.value = false
  }
}

// Automatically close sidebar on mobile when navigation route changes
watch(
  () => route.fullPath,
  () => {
    closeSidebarOnMobile()
  }
)
</script>

<template>
  <div>
    <!-- Mobile Backdrop Overlay: Clicking outside on mobile closes sidebar -->
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isSidebarOpen"
        @click="isSidebarOpen = false"
        class="fixed inset-0 top-[57px] bg-black/50 backdrop-blur-[2px] z-40 md:hidden"
        aria-hidden="true"
      />
    </Transition>

    <!-- Sidebar Aside: Off-canvas drawer on mobile, inline sticky sidebar on PC -->
    <aside
      :class="[
        'bg-white border-r border-slate-200/80 transition-all duration-300 ease-in-out select-none flex flex-col overflow-y-auto overflow-x-hidden',
        'fixed top-[57px] bottom-0 left-0 z-50 shadow-2xl md:shadow-none',
        'md:sticky md:top-[57px] md:h-[calc(100vh-57px)] md:self-start md:z-30 md:translate-x-0',
        isSidebarOpen
          ? 'w-60 translate-x-0'
          : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 pointer-events-none md:pointer-events-auto'
      ]"
    >
      <div class="p-4 space-y-1 whitespace-nowrap w-60">
        <!-- MENU Header -->
        <div class="flex items-center gap-2 px-3 py-2 mb-1 text-slate-400">
          <LayoutGrid class="w-4 h-4 shrink-0" />
          <span class="text-xs font-extrabold tracking-wider uppercase">MENU</span>
        </div>

        <!-- Home -->
        <NuxtLink
          to="/"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path === '/'
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <Home class="w-4 h-4 shrink-0" />
          <span>{{ t('sidebar.home') }}</span>
        </NuxtLink>

        <!-- All projects -->
        <NuxtLink
          to="/project"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/project')
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <FolderKanban class="w-4 h-4 shrink-0" />
          <span>{{ t('sidebar.project') }}</span>
        </NuxtLink>

        <!-- Advisors -->
        <NuxtLink
          to="/Allearn_professor"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_professor')
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <GraduationCap class="w-4 h-4 shrink-0" />
          <span>{{ t('sidebar.advisor') }}</span>
        </NuxtLink>

        <!-- PDF Print / คำร้องโครงงาน -->
        <a
          href="/pdfprint/index.html"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all group',
            route.path.startsWith('/pdfprint')
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <FileCheck2 class="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
          <span>{{ t('sidebar.pdfprint') }}</span>
        </a>

        <!-- RMUTP LaTeX Thesis Studio -->
        <NuxtLink
          to="/latex-studio"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all group',
            route.path.startsWith('/latex-studio')
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <FileCode2 class="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
          <span>{{ t('sidebar.latexStudio') }}</span>
        </NuxtLink>

        <!-- Upload -->
        <NuxtLink
          to="/Allearn_uploadui"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_uploadui')
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <Upload class="w-4 h-4 shrink-0" />
          <span>{{ t('sidebar.upload') }}</span>
        </NuxtLink>

        <!-- Contact -->
        <NuxtLink
          to="/contact"
          @click="closeSidebarOnMobile"
          :class="[
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/contact')
              ? 'bg-amber-50 text-amber-600 shadow-xs'
              : 'text-amber-600/85 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <Phone class="w-4 h-4 shrink-0" />
          <span>{{ t('sidebar.contact') }}</span>
        </NuxtLink>
      </div>
    </aside>
  </div>
</template>
