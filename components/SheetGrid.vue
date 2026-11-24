<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { FileText, ArrowUpRight, Plus, ChevronRight } from 'lucide-vue-next'
import { useSheets } from '~/composables/useSheets'
import type { Sheet } from '~/model'

const props = withDefaults(
  defineProps<{
    data?: Sheet[] | null
    title?: string
    icon?: string
    iconColor?: string
    emptyMsg?: string
    showBtn?: boolean
    searchQuery?: string
  }>(),
  {
    data: null,
    title: '',
    icon: '',
    iconColor: 'text-rmutp-violet',
    emptyMsg: 'ยังไม่มีโครงงานในระบบ',
    showBtn: false,
    searchQuery: ''
  }
)

const localSheets = ref<Sheet[]>([])
const { sheets: recommendedSheets, loading: serviceLoading, fetchRecommendedSheets } = useSheets()

onMounted(async () => {
  if (props.data !== null) {
    localSheets.value = props.data
    return
  }
  await fetchRecommendedSheets(12)
})

watch(
  () => props.data,
  (newVal) => {
    if (newVal !== null && newVal !== undefined) {
      localSheets.value = newVal
    }
  }
)

const loading = computed(() => (props.data === null ? serviceLoading.value : false))

const sheetsToDisplay = computed(() => {
  const list = props.data !== null ? props.data : (localSheets.value.length > 0 ? localSheets.value : recommendedSheets.value)
  const q = props.searchQuery?.trim().toLowerCase()
  if (!q) return list
  return list.filter((s) => (s.sheet_name || '').toLowerCase().includes(q))
})

const formatAuthor = (item: Sheet): string => {
  const acc = item.Account
  if (acc?.name || acc?.surname) {
    return `${acc.name || ''} ${acc.surname || ''}`.replace(/\s+/g, ' ').trim()
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
}
</script>

<template>
  <div class="mb-12">
    <!-- Optional Header when title is provided -->
    <div v-if="title" class="flex justify-between items-end border-b border-slate-200 pb-4 mb-6">
      <h2 class="font-heading text-xl font-extrabold text-slate-800 flex items-center gap-2">
        <FileText class="w-5 h-5 text-amber-500" />
        {{ title }}
      </h2>
      <NuxtLink
        v-if="showBtn"
        to="/Allearn_uploadui"
        class="bg-slate-900 hover:bg-amber-500 text-white hover:text-slate-950 px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm"
      >
        <Plus class="w-3.5 h-3.5" />
        <span>อัปโหลดผลงานใหม่</span>
      </NuxtLink>
    </div>

    <!-- Skeleton Loading state -->
    <div
      v-if="loading"
      :class="[
        title
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      ]"
    >
      <div
        v-for="n in (title ? 4 : 3)"
        :key="n"
        class="bg-white rounded-[24px] border border-slate-200/80 overflow-hidden shadow-xs animate-pulse"
      >
        <div class="aspect-[16/10] w-full bg-slate-200" />
        <div class="p-4 space-y-2.5">
          <div class="h-4 bg-slate-200 rounded-lg w-3/4" />
          <div class="h-3 bg-slate-100 rounded-lg w-1/2" />
          <div class="pt-2 flex justify-between items-center">
            <div class="h-3 bg-slate-100 rounded-lg w-1/3" />
            <div class="h-6 w-6 bg-slate-100 rounded-full" />
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="sheetsToDisplay.length === 0"
      class="text-center text-slate-400 py-12 rounded-2xl border border-dashed border-slate-200 bg-white"
    >
      <FileText class="w-8 h-8 text-slate-300 mx-auto mb-2" />
      <p class="text-sm font-medium">{{ emptyMsg }}</p>
    </div>

    <!-- Grid items -->
    <div
      v-else
      :class="[
        title
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      ]"
    >
      <div
        v-for="(s, idx) in sheetsToDisplay"
        :key="s.idsheet || s.created_at || idx"
        class="group bg-white rounded-[24px] border border-slate-200/85 overflow-hidden shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
      >
        <NuxtLink
          :to="s.idsheet ? `/content/${s.idsheet}` : s.file_url"
          :target="s.idsheet ? undefined : '_blank'"
          class="flex flex-col h-full justify-between"
        >
          <!-- 16:9 Project Banner Header -->
          <div>
            <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
              <ProjectBanner :sheet="s" overlay="portrait" />

              <span
                v-if="s.Subject?.subject_name"
                class="absolute top-3 left-3 z-10 inline-block px-2.5 py-0.5 rounded-full bg-slate-950/60 text-amber-300 border border-white/15 backdrop-blur-md text-[10px] font-bold max-w-[80%] truncate"
              >
                {{ s.Subject.subject_name }}
              </span>
            </div>

            <div class="p-4 pb-2">
              <h3 class="font-heading font-extrabold text-slate-900 group-hover:text-amber-600 transition-colors text-sm sm:text-base leading-snug line-clamp-2">
                {{ s.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
              </h3>
              <p class="text-xs text-slate-400 font-medium mt-1.5 truncate">
                โดย {{ formatAuthor(s) }}
              </p>
            </div>
          </div>

          <!-- Footer Action Row -->
          <div class="px-4 py-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 group-hover:text-amber-600 transition-colors">
            <span class="flex items-center gap-1.5">
              <FileText class="w-3.5 h-3.5" />
              <span>{{ s.idsheet ? 'ดูรายละเอียด' : 'เปิดดูไฟล์ PDF' }}</span>
            </span>
            <ChevronRight v-if="s.idsheet" class="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            <ArrowUpRight v-else class="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
