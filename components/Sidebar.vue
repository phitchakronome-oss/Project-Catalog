<template>
  <aside :class="[
    'bg-slate-100 border-r border-slate-200 transition-all duration-300 overflow-hidden flex flex-col shrink-0',
    isOpen ? 'w-64' : 'w-0 border-r-0'
  ]">
    <div class="flex-1 overflow-y-auto p-5 pt-20 whitespace-nowrap" >
      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        เมนูหลัก
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          หน้าหลัก
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          คลังชีทสรุป
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          ทำเนียบคณาจารย์
        </NuxtLink>
      </nav>

      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        เมนูหลัก
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          หน้าหลัก
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          คลังชีทสรุป
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          ทำเนียบคณาจารย์
        </NuxtLink>
      </nav>

      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        เมนูหลัก
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          หน้าหลัก
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          คลังชีทสรุป
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          ทำเนียบคณาจารย์
        </NuxtLink>
      </nav>

      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        เมนูหลัก
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          หน้าหลัก
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          คลังชีทสรุป
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          ทำเนียบคณาจารย์
        </NuxtLink>
      </nav>

      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        เมนูหลัก
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          หน้าหลัก
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          คลังชีทสรุป
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          ทำเนียบคณาจารย์
        </NuxtLink>
      </nav>

      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        เมนูหลัก
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          หน้าหลัก
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          คลังชีทสรุป
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          ทำเนียบคณาจารย์
        </NuxtLink>
      </nav>
    </div>
  </aside>
</template>

<!-- components/Sidebar.vue -->
<script setup lang="ts">

const props = withDefaults(
  defineProps<{
    isOpen: boolean
  }>(),
  {
    isOpen: false
  }
)
</script>
