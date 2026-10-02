<script setup lang="ts">
import { onMounted } from 'vue'
import { useProfessors } from '~/composables/useProfessors'

const { professors, loading, fetchAllProfessors } = useProfessors()

onMounted(() => {
  fetchAllProfessors()
})
</script>

<template>
  <div v-if="loading" class="text-center py-8 text-slate-400 animate-pulse text-sm">
    กำลังโหลดรายชื่ออาจารย์...
  </div>
  <div v-else class="flex gap-5 overflow-x-auto pb-4 pt-2 px-1 scrollbar-thin scrollbar-thumb-slate-200">
    <NuxtLink
      v-for="p in professors"
      :key="p.idprofessor"
      :to="`/Allearn_professor?id=${p.idprofessor}`"
      class="min-w-[190px] max-w-[210px] bg-slate-50/60 hover:bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-rmutp-violet/40 transition-all hover:shadow-md hover:-translate-y-1 text-center group block shrink-0"
    >
      <div class="relative w-20 h-20 mx-auto mb-3.5 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-200/80 group-hover:ring-rmutp-violet/30 transition-all">
        <img
          :src="p.img_professor || '/images/Exprofile.png'"
          :alt="p.name"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <h3 class="font-heading font-bold text-sm text-slate-900 group-hover:text-rmutp-violet transition-colors leading-snug">
        {{ p.name }}
      </h3>
      <p class="text-xs text-slate-500 font-normal mt-0.5">
        {{ p.surname }}
      </p>
      <div class="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-center text-[11px] font-medium text-slate-400 group-hover:text-rmutp-violet transition-colors">
        ดูประวัติและรายวิชา →
      </div>
    </NuxtLink>
  </div>
</template>
