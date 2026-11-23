<script setup lang="ts">
import { watch } from 'vue'
import { LayoutGrid, FolderKanban, GraduationCap, Upload, Phone, FileCheck2, Atom } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const { t } = useLanguage()

const closeSidebar = () => {
  isSidebarOpen.value = false
}

watch(
  () => route.fullPath,
  () => {
    isSidebarOpen.value = false
  }
)
</script>

<template>
  <div>
    <!-- Mobile Backdrop Overlay -->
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
        @click="closeSidebar"
        class="fixed inset-0 top-[64px] bg-purple-950/35 backdrop-blur-xs z-40 md:hidden"
        aria-hidden="true"
      />
    </Transition>

    <!-- Bright Holographic Command Sidebar -->
    <aside
      :class="[
        'bg-white/90 backdrop-blur-2xl border-r border-purple-200/80 transition-all duration-300 ease-in-out select-none flex flex-col justify-between overflow-y-auto',
        'fixed top-[64px] bottom-0 left-0 z-50 shadow-[0_12px_40px_rgba(88,44,131,0.18)] md:shadow-none',
        'md:sticky md:top-[64px] md:h-[calc(100vh-64px)] md:self-start md:z-30 md:translate-x-0',
        isSidebarOpen
          ? 'w-64 translate-x-0'
          : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 pointer-events-none md:pointer-events-auto'
      ]"
    >
      <div class="p-4 space-y-1.5 whitespace-nowrap w-64">
        <div class="px-3 py-2 mb-1 flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-purple-600/75 border-b border-purple-100">
          <span>NAVIGATION MODULE</span>
          <Atom class="w-3.5 h-3.5 text-amber-500 animate-spin" style="animation-duration: 10s" />
        </div>

        <!-- Home -->
        <NuxtLink
          to="/"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path === '/'
              ? 'bg-gradient-to-r from-[#582C83] to-purple-700 text-amber-300 shadow-[0_6px_18px_rgba(88,44,131,0.25)]'
              : 'text-slate-700 hover:text-[#582C83] hover:bg-purple-50/80'
          ]"
        >
          <LayoutGrid class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.home') }}</span>
        </NuxtLink>

        <!-- All projects -->
        <NuxtLink
          to="/project"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/project')
              ? 'bg-gradient-to-r from-[#582C83] to-purple-700 text-amber-300 shadow-[0_6px_18px_rgba(88,44,131,0.25)]'
              : 'text-slate-700 hover:text-[#582C83] hover:bg-purple-50/80'
          ]"
        >
          <FolderKanban class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.project') }}</span>
        </NuxtLink>

        <!-- Advisors -->
        <NuxtLink
          to="/Allearn_professor"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_professor')
              ? 'bg-gradient-to-r from-[#582C83] to-purple-700 text-amber-300 shadow-[0_6px_18px_rgba(88,44,131,0.25)]'
              : 'text-slate-700 hover:text-[#582C83] hover:bg-purple-50/80'
          ]"
        >
          <GraduationCap class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.advisor') }}</span>
        </NuxtLink>

        <!-- PDF Print -->
        <a
          href="/pdfprint/index.html"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group',
            route.path.startsWith('/pdfprint')
              ? 'bg-gradient-to-r from-[#582C83] to-purple-700 text-amber-300 shadow-[0_6px_18px_rgba(88,44,131,0.25)]'
              : 'text-slate-700 hover:text-[#582C83] hover:bg-purple-50/80'
          ]"
        >
          <FileCheck2 class="w-4 h-4 text-amber-500 shrink-0 group-hover:scale-110 transition-transform" />
          <span>{{ t('sidebar.pdfprint') }}</span>
        </a>

        <!-- Upload -->
        <NuxtLink
          to="/Allearn_uploadui"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_uploadui')
              ? 'bg-gradient-to-r from-[#582C83] to-purple-700 text-amber-300 shadow-[0_6px_18px_rgba(88,44,131,0.25)]'
              : 'text-slate-700 hover:text-[#582C83] hover:bg-purple-50/80'
          ]"
        >
          <Upload class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.upload') }}</span>
        </NuxtLink>

        <!-- Contact -->
        <NuxtLink
          to="/contact"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/contact')
              ? 'bg-gradient-to-r from-[#582C83] to-purple-700 text-amber-300 shadow-[0_6px_18px_rgba(88,44,131,0.25)]'
              : 'text-slate-700 hover:text-[#582C83] hover:bg-purple-50/80'
          ]"
        >
          <Phone class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.contact') }}</span>
        </NuxtLink>
      </div>

      <!-- Bottom Sci-Lab Status Badge -->
      <div class="p-4 w-64 whitespace-nowrap">
        <div class="p-3.5 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-amber-50 border border-purple-200/80 text-xs shadow-xs">
          <div class="flex items-center gap-2 text-[#582C83] font-extrabold">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span class="font-mono text-[11px]">RMUTP.SCI NEXUS</span>
          </div>
          <p class="text-[10px] text-slate-500 font-medium mt-1">
            Quantum Archive &amp; AI Research Portal
          </p>
        </div>
      </div>
    </aside>
  </div>
</template>
