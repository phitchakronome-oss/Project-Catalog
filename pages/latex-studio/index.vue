<script setup lang="ts">
import { ref, reactive } from 'vue'
import { initialThesisInfo, initialThesisPrelims } from '~/utils/latexThesis/initialThesisData'
import type { ThesisInfo, ThesisPrelims } from '~/types/thesis'
import { exportThesisZip } from '~/utils/latexThesis/zipExporter'
import StudioHeader from '~/components/latex-studio/StudioHeader.vue'
import ThesisConfigurator from '~/components/latex-studio/ThesisConfigurator.vue'
import DocumentPreview from '~/components/latex-studio/DocumentPreview.vue'
import LiveCodeViewer from '~/components/latex-studio/LiveCodeViewer.vue'
import SnippetLibrary from '~/components/latex-studio/SnippetLibrary.vue'
import DocumentationGuide from '~/components/latex-studio/DocumentationGuide.vue'

useHead({
  title: 'สร้างเล่มโครงงาน (LaTeX) | RMUTP.SCI',
})

const activeTab = ref<string>('generator')
const thesisInfo = reactive<ThesisInfo>(structuredClone(initialThesisInfo))
const thesisPrelims = reactive<ThesisPrelims>(structuredClone(initialThesisPrelims))
const isExporting = ref<boolean>(false)

const handleExportZip = async () => {
  try {
    isExporting.value = true
    await exportThesisZip(thesisInfo, thesisPrelims)
  } catch (error) {
    console.error('Failed to export zip:', error)
    alert('เกิดข้อผิดพลาดในการสร้างไฟล์ ZIP กรุณาลองใหม่อีกครั้ง')
  } finally {
    isExporting.value = false
  }
}
</script>

<template>
  <div class="min-h-full bg-[#FAFAF9] text-slate-900 flex flex-col">
    <!-- Top Studio Header & Tabs -->
    <StudioHeader
      :active-tab="activeTab"
      :is-exporting="isExporting"
      @update:active-tab="activeTab = $event"
      @export="handleExportZip"
    />

    <!-- Main Tab Views -->
    <main class="flex-1">
      <ThesisConfigurator
        v-if="activeTab === 'generator'"
        :thesis-info="thesisInfo"
        :thesis-prelims="thesisPrelims"
        :is-exporting="isExporting"
        @go-to-preview="activeTab = 'preview'"
        @go-to-code="activeTab = 'code'"
        @export-zip="handleExportZip"
      />

      <DocumentPreview
        v-else-if="activeTab === 'preview'"
        :thesis-info="thesisInfo"
        :thesis-prelims="thesisPrelims"
      />

      <LiveCodeViewer
        v-else-if="activeTab === 'code'"
        :thesis-info="thesisInfo"
        :thesis-prelims="thesisPrelims"
        :is-exporting="isExporting"
        @export-zip="handleExportZip"
      />

      <SnippetLibrary v-else-if="activeTab === 'snippets'" />

      <DocumentationGuide v-else-if="activeTab === 'docs'" />
    </main>
  </div>
</template>
