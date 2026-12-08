<script setup lang="ts">
import { FileCode2, Code2, Download, FileText, Sparkles, HelpCircle, Layers } from 'lucide-vue-next'

defineProps<{
  activeTab: string
  isExporting: boolean
}>()

const emit = defineEmits<{
  (e: 'update:activeTab', tab: string): void
  (e: 'export'): void
}>()

const navItems = [
  { id: 'generator', label: 'สร้างเล่มโครงงาน', icon: Sparkles },
  { id: 'preview', label: 'พรีวิวหน้าเอกสาร', icon: FileText },
  { id: 'code', label: 'โค้ด LaTeX สด', icon: Code2 },
  { id: 'snippets', label: 'คลังโค้ดตัวอย่าง', icon: Layers },
  { id: 'docs', label: 'คู่มือการรัน XeLaTeX', icon: HelpCircle },
]
</script>

<template>
  <section class="bg-white border-b border-slate-200/80">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start sm:items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shrink-0">
            <FileCode2 class="w-5 h-5" />
          </div>
          <div>
            <h1 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              ระบบจัดทำเล่มโครงงาน (LaTeX Template)
            </h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
              กรอกข้อมูลเพื่อสร้างไฟล์โครงงานมาตรฐาน มทร.พระนคร พรีวิวเอกสาร และดาวน์โหลดเป็นไฟล์ ZIP
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="emit('export')"
          :disabled="isExporting"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 shrink-0"
        >
          <Download :class="['w-4 h-4', isExporting ? 'animate-bounce' : '']" />
          <span>{{ isExporting ? 'กำลังเตรียมไฟล์...' : 'ดาวน์โหลด ZIP' }}</span>
        </button>
      </div>

      <!-- Navigation Tabs -->
      <nav class="flex items-center gap-1.5 overflow-x-auto pt-4 mt-4 border-t border-slate-100">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          @click="emit('update:activeTab', item.id)"
          :class="[
            'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all border',
            activeTab === item.id
              ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-xs'
              : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100/80'
          ]"
        >
          <component
            :is="item.icon"
            :class="['w-4 h-4 shrink-0', activeTab === item.id ? 'text-amber-600' : 'text-slate-400']"
          />
          <span>{{ item.label }}</span>
        </button>
      </nav>
    </div>
  </section>
</template>
