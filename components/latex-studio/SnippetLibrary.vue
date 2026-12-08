<script setup lang="ts">
import { ref, computed } from 'vue'
import { codeSnippetsList } from '~/utils/latexThesis/initialThesisData'
import { Layers, Copy, Check, Terminal, Sigma, Image, Table2, Quote, Search } from 'lucide-vue-next'

const selectedCategory = ref<string>('all')
const searchQuery = ref<string>('')
const copiedId = ref<string | null>(null)

const categories = [
  { id: 'all', label: 'ทั้งหมด', icon: Layers },
  { id: 'code', label: 'กล่องซอร์สโค้ด', icon: Terminal },
  { id: 'math', label: 'สูตร & ทฤษฎีบท', icon: Sigma },
  { id: 'diagram', label: 'ผังงาน TikZ', icon: Image },
  { id: 'table', label: 'ตาราง & CSV', icon: Table2 },
  { id: 'citation', label: 'การอ้างอิง', icon: Quote },
]

const filteredSnippets = computed(() => {
  const query = searchQuery.value.toLowerCase()
  return codeSnippetsList.filter((item) => {
    const matchesCategory = selectedCategory.value === 'all' || item.category === selectedCategory.value
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.latexCode.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })
})

const handleCopy = (id: string, code: string) => {
  navigator.clipboard.writeText(code)
  copiedId.value = id
  setTimeout(() => {
    copiedId.value = null
  }, 2000)
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <!-- Header -->
    <div class="mb-6">
      <h2 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
        <Layers class="w-5 h-5 text-amber-600" />
        <span>คลัง Snippets คำสั่ง LaTeX สำหรับเล่มโครงงาน</span>
      </h2>
      <p class="text-sm text-slate-500 mt-0.5">
        รวมโค้ดสำเร็จรูปที่ปรับแต่งไว้ในคลาส <code class="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">RmutpThesis.cls</code> ให้สามารถคัดลอกไปวางในบทที่ 1-5 ได้ทันที
      </p>
    </div>

    <!-- Filter and Search Bar -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
      <!-- Category Pills -->
      <div class="flex flex-wrap gap-1.5 w-full sm:w-auto">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          @click="selectedCategory = cat.id"
          :class="[
            'flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border',
            selectedCategory === cat.id
              ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
              : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
          ]"
        >
          <component :is="cat.icon" class="w-3.5 h-3.5" />
          <span>{{ cat.label }}</span>
        </button>
      </div>

      <!-- Search input -->
      <div class="relative w-full sm:w-64">
        <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="ค้นหา snippet หรือคำสั่ง..."
          class="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:border-amber-500 focus:outline-none"
        />
      </div>
    </div>

    <!-- Snippet Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div
        v-for="snippet in filteredSnippets"
        :key="snippet.id"
        class="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-amber-300 transition-all shadow-xs"
      >
        <div>
          <div class="flex items-start justify-between gap-3 mb-2">
            <div>
              <h3 class="text-base font-bold text-slate-900 tracking-tight">
                {{ snippet.title }}
              </h3>
              <p class="text-xs text-slate-500 mt-1">
                {{ snippet.description }}
              </p>
            </div>
            <button
              type="button"
              @click="handleCopy(snippet.id, snippet.latexCode)"
              class="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors shrink-0"
              title="คัดลอกโค้ด LaTeX"
            >
              <template v-if="copiedId === snippet.id">
                <Check class="w-3.5 h-3.5 text-emerald-600" />
                <span class="text-emerald-600">คัดลอกแล้ว</span>
              </template>
              <template v-else>
                <Copy class="w-3.5 h-3.5" />
                <span>คัดลอก</span>
              </template>
            </button>
          </div>

          <div class="my-3 px-3 py-2 rounded-lg bg-amber-50/70 border border-amber-200/60 text-xs text-amber-800 font-mono">
            💡 {{ snippet.previewDescription }}
          </div>
        </div>

        <!-- Code preview block -->
        <div class="mt-3 rounded-xl bg-slate-900 border border-slate-800 p-3.5 overflow-x-auto">
          <pre class="text-xs font-mono text-slate-100 leading-relaxed">{{ snippet.latexCode }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>
