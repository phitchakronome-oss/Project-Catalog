<script setup lang="ts">
import { onMounted } from 'vue'
import { FileCheck2, ArrowRight } from 'lucide-vue-next'

onMounted(() => {
  if (import.meta.client) {
    window.location.replace('/pdfprint/index.html')
  }
})

useHead({
  title: 'ระบบจัดทำคำร้องโครงงาน (PDF Print) — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-[80vh] bg-[#FAFAF9] text-slate-900 flex items-center justify-center font-sans p-6">
    <div class="relative text-center p-8 sm:p-10 bg-white rounded-[28px] border border-slate-200/85 shadow-[0_12px_40px_rgba(15,23,42,0.06)] max-w-md w-full overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-500 to-amber-400" />
      <div class="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/80 flex items-center justify-center mx-auto mb-4">
        <FileCheck2 class="w-7 h-7 animate-pulse" />
      </div>
      <h1 class="font-heading text-xl font-extrabold text-slate-900 mb-1.5">
        ระบบจัดทำคำร้องโครงงาน
      </h1>
      <p class="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
        กำลังเปิดหน้าจัดทำและพิมพ์คำร้อง PDF (5 เอกสาร) กรุณารอสักครู่...
      </p>
      <a
        href="/pdfprint/index.html"
        class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs sm:text-sm font-extrabold rounded-xl transition shadow-sm"
      >
        <span>กดที่นี่หากไม่เปิดอัตโนมัติ</span>
        <ArrowRight class="w-4 h-4" />
      </a>
    </div>
  </div>
</template>
