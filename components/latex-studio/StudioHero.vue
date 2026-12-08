<script setup lang="ts">
import { Sparkles, ArrowRight, ShieldCheck, FileCheck, Code, Zap } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'startConfig'): void
  (e: 'exploreSnippets'): void
  (e: 'openDocs'): void
}>()
</script>

<template>
  <div class="relative overflow-hidden pt-8 pb-12 md:pt-12 md:pb-16 border-b border-slate-800/60 bg-gradient-to-b from-slate-900/60 via-slate-950 to-slate-950">
    <!-- Background ambient glowing spheres -->
    <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-rmutp-600/15 rounded-full blur-[120px] pointer-events-none" />
    <div class="absolute top-1/3 left-1/4 w-[350px] h-[250px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
    <div class="absolute top-1/2 right-1/4 w-[300px] h-[200px] bg-indigo-500/10 rounded-full blur-[90px] pointer-events-none" />

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <!-- Badges -->
      <div class="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 mb-6 backdrop-blur-md">
        <span class="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <span class="font-medium text-slate-200">RMUTP Computer Science LaTeX Thesis System</span>
        <span class="text-slate-500">|</span>
        <span class="text-rmutp-400">XeLaTeX Standard 2568</span>
      </div>

      <!-- Headline -->
      <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-snug">
        ระบบจัดทำเล่มโครงงานวิจัย <br />
        <span class="bg-gradient-to-r from-rmutp-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
          LaTeX Template อัตโนมัติ
        </span>
      </h1>

      <p class="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
        สร้าง ปรับแต่ง และดาวน์โหลดโครงสร้างเล่มโครงงานสาขาวิชาวิทยาการคอมพิวเตอร์
        มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร จัดการหน้าปก สารบัญ บรรณานุกรม
        และกล่องโค้ดโปรแกรมให้ถูกต้องตามมาตรฐานบัณฑิตศึกษา 100%
      </p>

      <!-- Action Buttons -->
      <div class="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          @click="emit('startConfig')"
          class="flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-rmutp-600 via-blue-600 to-indigo-600 hover:from-rmutp-500 hover:to-indigo-500 text-white font-semibold text-base shadow-xl shadow-rmutp-600/30 hover:scale-105 transition-all duration-200"
        >
          <Sparkles class="w-5 h-5 text-yellow-300" />
          <span>เริ่มต้นปรับแต่งเล่มโครงงาน</span>
          <ArrowRight class="w-4 h-4 ml-1" />
        </button>

        <button
          type="button"
          @click="emit('exploreSnippets')"
          class="flex items-center space-x-2 px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 hover:text-white font-medium text-base border border-slate-700 transition-all duration-150"
        >
          <Code class="w-5 h-5 text-rmutp-400" />
          <span>คลัง Snippets โค้ด &amp; ตาราง</span>
        </button>

        <button
          type="button"
          @click="emit('openDocs')"
          class="flex items-center space-x-2 px-5 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white font-medium text-base border border-slate-800 transition-all duration-150"
        >
          <Zap class="w-5 h-5 text-amber-400" />
          <span>วิธีคอมไพล์ใน 2 นาที</span>
        </button>
      </div>

      <!-- Feature Badges Grid -->
      <div class="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
        <div class="glass-card p-4 rounded-xl border border-slate-800/80 bg-slate-900/50">
          <div class="flex items-center space-x-2.5 text-rmutp-400 mb-1.5">
            <ShieldCheck class="w-4 h-4" />
            <span class="text-xs font-semibold uppercase tracking-wider">ฟอนต์มาตรฐาน</span>
          </div>
          <p class="text-sm font-semibold text-slate-200">TH Sarabun New 16pt</p>
          <p class="text-xs text-slate-400 mt-0.5">ระยะขอบ 1.5/1.0 นิ้วเป๊ะ</p>
        </div>

        <div class="glass-card p-4 rounded-xl border border-slate-800/80 bg-slate-900/50">
          <div class="flex items-center space-x-2.5 text-blue-400 mb-1.5">
            <FileCheck class="w-4 h-4" />
            <span class="text-xs font-semibold uppercase tracking-wider">ระบบอ้างอิง</span>
          </div>
          <p class="text-sm font-semibold text-slate-200">APA &amp; Vancouver</p>
          <p class="text-xs text-slate-400 mt-0.5">รองรับ BibTeX อัตโนมัติ</p>
        </div>

        <div class="glass-card p-4 rounded-xl border border-slate-800/80 bg-slate-900/50">
          <div class="flex items-center space-x-2.5 text-indigo-400 mb-1.5">
            <Code class="w-4 h-4" />
            <span class="text-xs font-semibold uppercase tracking-wider">กล่องโค้ดโปรแกรม</span>
          </div>
          <p class="text-sm font-semibold text-slate-200">C, MATLAB &amp; Python</p>
          <p class="text-xs text-slate-400 mt-0.5">สารบัญโปรแกรมแยกเฉพาะ</p>
        </div>

        <div class="glass-card p-4 rounded-xl border border-slate-800/80 bg-slate-900/50">
          <div class="flex items-center space-x-2.5 text-emerald-400 mb-1.5">
            <Zap class="w-4 h-4" />
            <span class="text-xs font-semibold uppercase tracking-wider">พร้อมรันทันที</span>
          </div>
          <p class="text-sm font-semibold text-slate-200">1-Click ZIP Export</p>
          <p class="text-xs text-slate-400 mt-0.5">มาพร้อม run.sh และ cls</p>
        </div>
      </div>
    </div>
  </div>
</template>
