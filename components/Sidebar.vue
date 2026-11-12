<script setup lang="ts">
import { watch } from 'vue'
import { LayoutGrid, FolderKanban, GraduationCap, Upload, Phone, FileCheck2 } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const { t } = useLanguage()

const closeSidebar = () => {
  isSidebarOpen.value = false
}

// Automatically close sidebar when navigation route changes
watch(
  () => route.fullPath,
  () => {
    isSidebarOpen.value = false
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
        @click="closeSidebar"
        class="fixed inset-0 top-[57px] bg-black/50 backdrop-blur-[2px] z-40 md:hidden"
        aria-hidden="true"
      />
    </Transition>

    <!-- Sidebar Aside: Off-canvas drawer on mobile, inline sticky sidebar on PC -->
    <aside
      :class="[
        // Styling & Base layout
        'bg-white border-r border-slate-100 transition-all duration-300 ease-in-out select-none flex flex-col overflow-y-auto',
        // Mobile: Fixed drawer floating on top so <main> content is NEVER squeezed!
        'fixed top-[57px] bottom-0 left-0 z-50 shadow-2xl md:shadow-none',
        // PC (md: and up): Unchanged inline sticky sidebar
        'md:sticky md:top-[57px] md:h-[calc(100vh-57px)] md:self-start md:z-30 md:translate-x-0',
        // Responsive visibility
        isSidebarOpen
          ? 'w-64 translate-x-0'
          : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 pointer-events-none md:pointer-events-auto'
      ]"
    >
      <div class="p-4 space-y-1.5 whitespace-nowrap w-64">
        <!-- Home -->
        <NuxtLink
          to="/"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path === '/'
              ? 'bg-amber-50 text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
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
            'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/project')
              ? 'bg-amber-50 text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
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
            'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_professor')
              ? 'bg-amber-50 text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <GraduationCap class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.advisor') }}</span>
        </NuxtLink>

        <!-- PDF Print / คำร้องโครงงาน -->
        <a
          href="/pdfprint/index.html"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all group',
            route.path.startsWith('/pdfprint')
              ? 'bg-amber-50 text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <FileCheck2 class="w-4 h-4 text-amber-500 shrink-0 group-hover:scale-110 transition-transform" />
          <div class="flex items-center gap-2">
            <span>{{ t('sidebar.pdfprint') }}</span>
            <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
              NEW
            </span>
          </div>
        </a>

        <!-- Upload -->
        <NuxtLink
          to="/Allearn_uploadui"
          @click="closeSidebar"
          :class="[
            'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/Allearn_uploadui')
              ? 'bg-amber-50 text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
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
            'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
            route.path.startsWith('/contact')
              ? 'bg-amber-50 text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
          ]"
        >
          <Phone class="w-4 h-4 text-amber-500 shrink-0" />
          <span>{{ t('sidebar.contact') }}</span>
        </NuxtLink>
      </div>
    </aside>
  </div>
</template>
