<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Professor } from '~/types'

const professors = ref<Professor[]>([])
const loading = ref<boolean>(true)

onMounted(async () => {
  try {
    const { data } = await supabase
      .from('Professor')
      .select('*')
      .order('idprofessor')

    professors.value = (data as Professor[]) || []
  } catch (err) {
    console.error('Error fetching professors:', err)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div v-if="loading" class="text-center py-6 text-slate-400 animate-pulse">
    กำลังโหลดรายชื่ออาจารย์...
  </div>
  <div v-else class="flex gap-8 overflow-x-auto pb-8 pt-2 px-2 scrollbar-hide shrink-0">
    <NuxtLink
      v-for="p in professors"
      :key="p.idprofessor"
      :to="`/Allearn_professor?id=${p.idprofessor}`"
      class="min-w-[220px] bg-white p-8 rounded-[2.5rem] shadow-xl text-center group border border-transparent hover:border-yellow-400 transition-all hover:-translate-y-2 block"
    >
      <div class="relative w-28 h-28 mx-auto mb-4 rounded-full overflow-hidden border-4 border-slate-50 group-hover:border-yellow-100 transition-all">
        <img
          :src="p.img_professor || '/images/Exprofile.png'"
          :alt="p.name"
          class="w-full h-full object-cover"
        />
      </div>
      <h3 class="text-lg font-bold text-slate-800 group-hover:text-yellow-600 transition-colors">
        {{ p.name }} <br />
        <span class="text-sm font-medium text-slate-400">{{ p.surname }}</span>
      </h3>
    </NuxtLink>
  </div>
</template>
