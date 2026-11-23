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
        class="fixed inset-0 top-[64px] bg-black/70 backdrop-blur-sm z-40 md:hidden"
        aria-hidden="true"
      />
    </Transition>

    <!-- Futuristic Holographic Command Sidebar -->
    <aside
      :class="[
        'bg-[#0a0517]/90 backdrop-blur-2xl border-r border-purple-500/20 transition-all duration-300 ease-in-out select-none flex flex-col justify-between overflow-y-auto',
        'fixed top-[64px] bottom-0 left-0 z-50 shadow-[0_0_50px_rgba(0,0,0,0.85)] md:shadow-none',
        'md:sticky md:top-[64px] md:h-[calc(100vh-64px)] md:self-start md:z-30 md:translate-x-0',
        isSidebarOpen
          ? 'w-64 translate-x-0'
          : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 pointer-events-none md:pointer-events-auto'
      ]"
    >
      <div class="p-4 space-y-2 whitespace-nowrap w-64">
        <div class="px-3 py-2 mb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-purple-300/60 border-b border-purple-500/15">
          <span>NAVIGATION MODULE</span>
          <Atom class="w-3.5 h-3.5 text-amber-400 animate-spin" style="animation-duration: 10s" />
        </div>

        <!-- Home -->
        <NuxtLink
          to="/"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path === '/'
              ? 'bg-gradient-to-r from-amber-500/20 to-purple-600/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'text-slate-300 hover:text-amber-300 hover:bg-purple-500/15 border border-transparent'
          ]"
        >
          <LayoutGrid class="w-4 h-4 text-amber-400 shrink-0" />
          <span>{{ t('sidebar.home') }}</span>
        </NuxtLink>

        <!-- All projects -->
        <NuxtLink
          to="/project"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/project')
              ? 'bg-gradient-to-r from-amber-500/20 to-purple-600/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'text-slate-300 hover:text-amber-300 hover:bg-purple-500/15 border border-transparent'
          ]"
        >
          <FolderKanban class="w-4 h-4 text-amber-400 shrink-0" />
          <span>{{ t('sidebar.project') }}</span>
        </NuxtLink>

        <!-- Advisors -->
        <NuxtLink
          to="/Allearn_professor"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_professor')
              ? 'bg-gradient-to-r from-amber-500/20 to-purple-600/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'text-slate-300 hover:text-amber-300 hover:bg-purple-500/15 border border-transparent'
          ]"
        >
          <GraduationCap class="w-4 h-4 text-amber-400 shrink-0" />
          <span>{{ t('sidebar.advisor') }}</span>
        </NuxtLink>

        <!-- PDF Print -->
        <a
          href="/pdfprint/index.html"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group',
            route.path.startsWith('/pdfprint')
              ? 'bg-gradient-to-r from-amber-500/20 to-purple-600/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'text-slate-300 hover:text-amber-300 hover:bg-purple-500/15 border border-transparent'
          ]"
        >
          <FileCheck2 class="w-4 h-4 text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
          <span>{{ t('sidebar.pdfprint') }}</span>
        </a>

        <!-- Upload -->
        <NuxtLink
          to="/Allearn_uploadui"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_uploadui')
              ? 'bg-gradient-to-r from-amber-500/20 to-purple-600/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'text-slate-300 hover:text-amber-300 hover:bg-purple-500/15 border border-transparent'
          ]"
        >
          <Upload class="w-4 h-4 text-amber-400 shrink-0" />
          <span>{{ t('sidebar.upload') }}</span>
        </NuxtLink>

        <!-- Contact -->
        <NuxtLink
          to="/contact"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/contact')
              ? 'bg-gradient-to-r from-amber-500/20 to-purple-600/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'text-slate-300 hover:text-amber-300 hover:bg-purple-500/15 border border-transparent'
          ]"
        >
          <Phone class="w-4 h-4 text-amber-400 shrink-0" />
          <span>{{ t('sidebar.contact') }}</span>
        </NuxtLink>
      </div>

      <!-- Bottom Sci-Lab Status Badge -->
      <div class="p-4 w-64 whitespace-nowrap">
        <div class="p-3.5 rounded-2xl bg-gradient-to-br from-purple-950/80 to-[#0e071c] border border-purple-500/25 text-xs">
          <div class="flex items-center gap-2 text-amber-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span class="font-mono text-[11px]">RMUTP.SCI NEXUS</span>
          </div>
          <p class="text-[10px] text-purple-200/70 mt-1">
            Quantum Archive &amp; AI Research Portal
          </p>
        </div>
      </div>
    </aside>
  </div>
</template>
