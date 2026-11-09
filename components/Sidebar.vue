<script setup lang="ts">
import { LayoutGrid, FolderKanban, GraduationCap, Upload, Phone } from 'lucide-vue-next'

const route = useRoute()
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
</script>

<template>
  <aside
    :class="[
      'bg-white border-r border-slate-100 transition-all duration-300 ease-in-out overflow-hidden flex flex-col shrink-0 select-none z-20',
      isSidebarOpen ? 'w-56 sm:w-60' : 'w-0 border-r-0'
    ]"
  >
    <div class="p-4 space-y-1.5 whitespace-nowrap w-56 sm:w-60">
      <!-- Home -->
      <NuxtLink
        to="/"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.path === '/'
            ? 'bg-amber-50 text-amber-600 shadow-sm'
            : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
        ]"
      >
        <LayoutGrid class="w-4 h-4 text-amber-500 shrink-0" />
        <span>หน้าแรก (Home)</span>
      </NuxtLink>

      <!-- All projects -->
      <NuxtLink
        to="/project"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.path.startsWith('/project')
            ? 'bg-amber-50 text-amber-600 shadow-sm'
            : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
        ]"
      >
        <FolderKanban class="w-4 h-4 text-amber-500 shrink-0" />
        <span>คลังโครงงาน (Project)</span>
      </NuxtLink>

      <!-- Advisors -->
      <NuxtLink
        to="/Allearn_professor"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.path.startsWith('/Allearn_professor')
            ? 'bg-amber-50 text-amber-600 shadow-sm'
            : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
        ]"
      >
        <GraduationCap class="w-4 h-4 text-amber-500 shrink-0" />
        <span>อาจารย์ที่ปรึกษา (Advisor)</span>
      </NuxtLink>

      <!-- Upload -->
      <NuxtLink
        to="/Allearn_uploadui"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.path.startsWith('/Allearn_uploadui')
            ? 'bg-amber-50 text-amber-600 shadow-sm'
            : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
        ]"
      >
        <Upload class="w-4 h-4 text-amber-500 shrink-0" />
        <span>อัปโหลดผลงาน</span>
      </NuxtLink>

      <!-- Contact -->
      <NuxtLink
        to="/contact"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm transition-all',
          route.path.startsWith('/contact')
            ? 'bg-amber-50 text-amber-600 shadow-sm'
            : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50/60'
        ]"
      >
        <Phone class="w-4 h-4 text-amber-500 shrink-0" />
        <span>ติดต่อคณะ (Contact)</span>
      </NuxtLink>
    </div>
  </aside>
</template>
