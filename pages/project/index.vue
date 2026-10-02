<script setup lang="ts">
import { ref, computed } from 'vue'

const route = useRoute()

const searchQuery = ref<string>((route.query.q as string) || '')

watch(
  () => route.query.q,
  (newQ) => {
    searchQuery.value = (newQ as string) || ''
  }
)

useHead({
  title: 'โปรเจคต์และชีทสรุป — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-[#FAFAF9] min-h-screen text-slate-900 font-sans">
    <Navbar />
    <main class="pt-24 pb-20 px-6 max-w-7xl mx-auto">
      <!-- ส่วนหัวข้อแนะนำ -->
      <section>
        <div class="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div class="flex items-center gap-2 mb-1.5">
              <span class="w-2 h-2 rounded-full bg-rmutp-violet" />
              <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
                Resource Library
              </span>
            </div>
            <h1 class="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              คลังชีทสรุปและโปรเจกต์
            </h1>
            <p class="text-slate-500 font-normal text-xs sm:text-sm mt-1">
              ค้นหาและดาวน์โหลดเอกสารการเรียน โปรเจกต์วิจัย และสรุปบทเรียนทุกชั้นปี
            </p>
          </div>

          <!-- Page Search Filter Input -->
          <div class="w-full md:w-72">
            <input
              type="text"
              v-model="searchQuery"
              placeholder="กรองชื่อชีทสรุป..."
              class="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-rmutp-violet focus:ring-1 focus:ring-rmutp-violet/20 transition shadow-sm"
            />
          </div>
        </div>

        <!-- Filter notice if search active -->
        <div v-if="searchQuery" class="mb-6 flex items-center gap-2 text-xs text-slate-700 bg-purple-50/70 border border-purple-200/80 px-4 py-2.5 rounded-xl">
          <span>🔍 ผลการค้นหาสำหรับ:</span>
          <span class="font-bold text-slate-900">"{{ searchQuery }}"</span>
          <button
            type="button"
            @click="searchQuery = ''"
            class="text-rose-600 hover:underline ml-auto font-medium"
          >
            ล้างคำค้นหา
          </button>
        </div>

        <!-- เรียกใช้ SheetGrid component พร้อม searchQuery -->
        <SheetGrid :searchQuery="searchQuery" />
      </section>
    </main>
  </div>
</template>
