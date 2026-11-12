<script setup lang="ts">
import { onMounted } from 'vue'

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
  <div class="min-h-screen bg-slate-900 text-white flex items-center justify-center font-sans p-6">
    <div class="text-center p-8 bg-slate-800/80 rounded-3xl border border-slate-700 shadow-xl max-w-sm">
      <div class="text-4xl mb-3 animate-bounce">📄</div>
      <h1 class="text-lg font-bold mb-1">ระบบจัดทำคำร้องโครงงาน</h1>
      <p class="text-xs text-slate-400 mb-5">กำลังเปิดหน้าจัดทำและพิมพ์คำร้อง PDF (5 เอกสาร)...</p>
      <a
        href="/pdfprint/index.html"
        class="inline-block px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition shadow"
      >
        กดที่นี่หากไม่เปิดอัตโนมัติ
      </a>
    </div>
  </div>
</template>
