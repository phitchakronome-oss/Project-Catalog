<script setup lang="ts">
import { LayoutGrid, FolderKanban, FileText } from 'lucide-vue-next'

const route = useRoute()
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)

const isProjectsActive = computed(() => route.path === '/project')
</script>

<template>
  <aside
    :class="[
      'bg-white border-r border-slate-100 transition-all duration-300 ease-in-out overflow-hidden flex flex-col shrink-0 select-none z-20',
      isSidebarOpen ? 'w-56 sm:w-60' : 'w-0 border-r-0'
    ]"
  >
    <div class="p-4 space-y-1.5 whitespace-nowrap w-56 sm:w-60">
      <!-- Menu Item (Active / Category indicator) -->
      <NuxtLink
        to="/"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.path === '/'
            ? 'bg-amber-50 text-amber-500 shadow-sm'
            : 'text-amber-500 hover:bg-amber-50/60'
        ]"
      >
        <LayoutGrid class="w-4 h-4 text-amber-500 shrink-0" />
        <span>Menu</span>
      </NuxtLink>

      <!-- All projects -->
      <NuxtLink
        to="/project"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          isProjectsActive && !route.query.tab
            ? 'bg-amber-50 text-amber-500 shadow-sm'
            : 'text-amber-500 hover:bg-amber-50/60'
        ]"
      >
        <FolderKanban class="w-4 h-4 text-amber-500 shrink-0" />
        <span>All projects</span>
      </NuxtLink>

      <!-- All poster -->
      <NuxtLink
        to="/project"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.query.tab === 'poster'
            ? 'bg-amber-50 text-amber-500 shadow-sm'
            : 'text-amber-500 hover:bg-amber-50/60'
        ]"
      >
        <FileText class="w-4 h-4 text-amber-500 shrink-0" />
        <span>All poster</span>
      </NuxtLink>
    </div>
  </aside>
</template>
