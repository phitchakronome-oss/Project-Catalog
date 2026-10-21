<template>
  <aside :class="[
    'bg-slate-100 border-r border-slate-200 transition-all duration-300 overflow-hidden flex flex-col shrink-0',
    isOpen ? 'w-64' : 'w-0 border-r-0'
  ]">
    <div class="flex-1 overflow-y-auto p-5 pt-20 whitespace-nowrap">
      <h2 class="font-bold text-sm text-slate-500 uppercase tracking-wider mb-4">
        {{ manu.title.home }}
      </h2>
      <nav class="flex flex-col gap-1.5 text-sm text-slate-700">
        <NuxtLink to="/" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          {{ manu.filed.project }}
        </NuxtLink>
        <NuxtLink to="/project" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          {{ manu.filed.Allearn_professor }}
        </NuxtLink>
        <NuxtLink to="/Allearn_professor" class="p-2.5 rounded-xl hover:bg-slate-200/80 transition font-medium">
          {{ manu.filed.contact }}
        </NuxtLink>
        
      </nav>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import menus from './locales/menus.locales';

const props = withDefaults(
  defineProps<{
    isOpen: boolean
  }>(),
  {
    isOpen: false
  }
)

type Lang = 'th' | 'en'
const lang = useState<Lang>('app_lang', () => 'th')

// ดึงก้อนภาษาตามภาษาที่เลือกในระบบปัจจุบัน
const manu = computed(() => menus[lang.value])
</script>
