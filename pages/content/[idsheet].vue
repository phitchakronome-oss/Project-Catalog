<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Sheet } from '~/types'

const route = useRoute()
const idsheet = computed(() => route.params.idsheet as string)

const sheet = ref<Sheet | null>(null)
const loading = ref<boolean>(true)

onMounted(async () => {
  if (!idsheet.value) return
  try {
    const { data } = await supabase
      .from('Sheet')
      .select('*, Account(name, surname), Subject(subject_name)')
      .eq('idsheet', idsheet.value)
      .single()

    sheet.value = data as unknown as Sheet
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
})

useHead({
  title: computed(() => (sheet.value?.sheet_name ? `${sheet.value.sheet_name} — RMUTP.SCI` : 'รายละเอียดชีท — RMUTP.SCI'))
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 font-sans pb-20">
    <Navbar />

    <main class="max-w-4xl mx-auto pt-32 px-6">
      <div v-if="loading" class="text-center py-20 text-slate-400 font-bold animate-pulse">
        กำลังโหลดข้อมูลชีท...
      </div>

      <div v-else-if="!sheet" class="text-center py-20 text-slate-400 font-bold">
        ไม่พบชีทที่ต้องการ
      </div>

      <div v-else class="bg-white rounded-3xl p-10 shadow-lg border border-slate-100">
        <h1 class="text-3xl font-black text-slate-900 mb-2">
          {{ sheet.sheet_name || 'Study Sheet' }}
        </h1>

        <div class="flex gap-3 mb-6 items-center flex-wrap">
          <span class="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-black">
            {{ sheet.Subject?.subject_name || 'ทั่วไป' }}
          </span>
          <span class="text-slate-500 text-xs">
            อัปโหลดโดย {{ sheet.Account ? `${sheet.Account.name} ${sheet.Account.surname}` : 'ไม่ระบุชื่อ' }}
          </span>
        </div>

        <p v-if="sheet.description" class="text-slate-700 text-base leading-relaxed mb-8">
          {{ sheet.description }}
        </p>

        <div class="pt-4 border-t border-slate-100 flex gap-4">
          <a
            :href="sheet.file_url"
            target="_blank"
            class="bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-black px-6 py-3 rounded-xl transition shadow"
          >
            เปิดดูไฟล์ PDF →
          </a>
          <NuxtLink
            to="/project"
            class="border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold px-6 py-3 rounded-xl transition"
          >
            กลับหน้าโปรเจคต์
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>
