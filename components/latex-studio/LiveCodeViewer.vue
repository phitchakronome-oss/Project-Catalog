<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ThesisInfo, ThesisPrelims } from '~/types/thesis'
import {
  generateThesisInformationTex,
  generateProjectTex,
  generateBiographyTex,
  generateRunScript,
} from '~/utils/latexThesis/latexGenerator'
import { Copy, Check, Download, Code2, Sparkles } from 'lucide-vue-next'
import { saveAs } from 'file-saver'

const props = defineProps<{
  thesisInfo: ThesisInfo
  thesisPrelims: ThesisPrelims
  isExporting: boolean
}>()

const emit = defineEmits<{
  (e: 'exportZip'): void
}>()

type FileKey = 'info' | 'project' | 'bio' | 'run'

const activeFile = ref<FileKey>('info')
const copied = ref(false)

const files = computed(() => ({
  info: {
    name: '2_ThesisInformation.tex',
    content: generateThesisInformationTex(props.thesisInfo, props.thesisPrelims),
    language: 'latex',
    description: 'ไฟล์กำหนดชื่อเรื่อง ผู้จัดทำ อาจารย์ที่ปรึกษา บทคัดย่อ และกิตติกรรมประกาศ',
  },
  project: {
    name: 'project.tex',
    content: generateProjectTex(props.thesisInfo),
    language: 'latex',
    description: 'ไฟล์ Master Document ควบคุมโครงสร้างเอกสาร สารบัญ แพ็กเกจ และคำสั่งรวม',
  },
  bio: {
    name: '8_Biography.tex',
    content: generateBiographyTex(props.thesisInfo),
    language: 'latex',
    description: 'ไฟล์ประวัติและข้อมูลการศึกษาของผู้จัดทำโครงงานทุกคน',
  },
  run: {
    name: 'run.sh',
    content: generateRunScript(),
    language: 'bash',
    description: 'Bash Script อัตโนมัติสำหรับคอมไพล์ด้วย XeLaTeX 2 รอบ',
  },
}))

const fileKeys: FileKey[] = ['info', 'project', 'bio', 'run']
const currentFile = computed(() => files.value[activeFile.value])

const handleCopy = () => {
  navigator.clipboard.writeText(currentFile.value.content)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

const handleDownloadSingle = () => {
  const blob = new Blob([currentFile.value.content], { type: 'text/plain;charset=utf-8' })
  saveAs(blob, currentFile.value.name)
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
      <div>
        <h2 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <Code2 class="w-5 h-5 text-amber-600" />
          <span>ซอร์สโค้ด LaTeX แบบเรียลไทม์ (Live LaTeX Code)</span>
        </h2>
        <p class="text-sm text-slate-500 mt-0.5">
          โค้ดจะอัปเดตทันทีตามข้อมูลที่คุณแก้ไขในฟอร์ม พร้อมนำไปใส่ในโปรเจกต์หรือรันด้วย XeLaTeX
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="handleCopy"
          class="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-200 transition-all"
        >
          <template v-if="copied">
            <Check class="w-4 h-4 text-emerald-600" />
            <span class="text-emerald-600">คัดลอกแล้ว!</span>
          </template>
          <template v-else>
            <Copy class="w-4 h-4" />
            <span>คัดลอกโค้ด</span>
          </template>
        </button>

        <button
          type="button"
          @click="handleDownloadSingle"
          class="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-200 transition-all"
        >
          <Download class="w-4 h-4" />
          <span>ดาวน์โหลดเฉพาะไฟล์นี้</span>
        </button>

        <button
          type="button"
          @click="emit('exportZip')"
          :disabled="isExporting"
          class="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold shadow-sm transition-all disabled:opacity-60"
        >
          <Sparkles class="w-4 h-4" />
          <span>ดาวน์โหลดทั้งโปรเจกต์ ZIP</span>
        </button>
      </div>
    </div>

    <!-- File Tabs -->
    <div class="flex gap-2 overflow-x-auto pb-2 mb-3">
      <button
        v-for="key in fileKeys"
        :key="key"
        type="button"
        @click="activeFile = key"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all border',
          activeFile === key
            ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-xs'
            : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-slate-200'
        ]"
      >
        <span>{{ files[key].name }}</span>
      </button>
    </div>

    <div class="text-xs text-slate-500 mb-3 px-1">
      ℹ️ {{ currentFile.description }}
    </div>

    <!-- Code Editor Window Container -->
    <div class="rounded-2xl border border-slate-200 bg-slate-900 shadow-md overflow-hidden font-mono text-xs">
      <!-- Editor Top Bar -->
      <div class="flex items-center justify-between px-4 py-2.5 bg-slate-800 border-b border-slate-700 text-slate-300">
        <div class="flex items-center space-x-2">
          <span class="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
          <span class="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
          <span class="ml-2 font-medium text-slate-200">{{ currentFile.name }}</span>
        </div>
        <div class="text-[11px] text-slate-400 uppercase tracking-wider font-sans">
          UTF-8 | XeLaTeX Ready
        </div>
      </div>

      <!-- Code Content -->
      <div class="p-4 sm:p-6 overflow-x-auto max-h-[600px] bg-slate-900 leading-relaxed">
        <pre class="text-slate-100 font-mono whitespace-pre selection:bg-amber-500 selection:text-white">{{ currentFile.content }}</pre>
      </div>
    </div>
  </div>
</template>
