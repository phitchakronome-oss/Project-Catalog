<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { FileText, ArrowUpRight, Plus } from 'lucide-vue-next'
import { useSheets } from '~/composables/useSheets'
import type { Sheet } from '~/types'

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
    emptyMsg: 'ยังไม่มีชีทในระบบ',
    showBtn: false,
    searchQuery: ''
  }
)

const localSheets = ref<Sheet[]>([])
const { sheets: recommendedSheets, loading: serviceLoading, fetchRecommendedSheets } = useSheets()

onMounted(async () => {
  // If data was passed via props, use it
  if (props.data !== null) {
    localSheets.value = props.data
    return
  }

  // Otherwise fetch the latest recommended sheets
  await fetchRecommendedSheets(12)
})

// Keep localSheets in sync when props.data changes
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
</script>

<template>
  <div>
    <!-- Optional Header when title is provided -->
    <div v-if="title" class="flex justify-between items-end border-b border-slate-200 pb-4 mb-6">
      <h2 class="font-heading text-xl font-bold text-slate-800 flex items-center gap-2">
        <FileText class="w-5 h-5 text-rmutp-violet" />
        {{ title }}
      </h2>
      <NuxtLink
        v-if="showBtn"
        to="/Allearn_uploadui"
        class="bg-slate-900 hover:bg-rmutp-violet text-white px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 shadow-sm"
      >
        <Plus class="w-3.5 h-3.5" />
        <span>เพิ่มชีทใหม่</span>
      </NuxtLink>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="py-12 text-center font-medium text-slate-400 animate-pulse text-sm">
      กำลังโหลดข้อมูลชีทสรุป...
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
        :key="s.created_at || idx"
        class="group bg-white rounded-2xl border border-slate-200/80 hover:border-rmutp-violet/40 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
      >
        <NuxtLink
          :to="s.file_url"
          target="_blank"
          class="flex flex-col h-full"
        >
          <!-- Cover Image Preview -->
          <div class="relative h-48 bg-slate-100 overflow-hidden border-b border-slate-100">
            <img
              :src="s.sheet_cover || '/images/Exsheet.png'"
              alt="Sheet"
              class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div class="absolute top-3 left-3">
              <span class="inline-block bg-white/90 backdrop-blur-sm text-slate-700 text-[10px] font-semibold px-2.5 py-1 rounded-md border border-slate-200/60 shadow-sm">
                เอกสารการเรียน
              </span>
            </div>
          </div>

          <!-- Card Content Body -->
          <div class="p-5 flex flex-col flex-1 justify-between">
            <div>
              <h3 class="font-heading font-bold text-slate-900 group-hover:text-rmutp-violet transition-colors text-sm sm:text-base leading-snug line-clamp-2 mb-2">
                {{ s.sheet_name || 'Study Sheet' }}
              </h3>
            </div>

            <!-- Footer Action Row -->
            <div class="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-rmutp-violet transition-colors">
              <span class="flex items-center gap-1.5">
                <FileText class="w-3.5 h-3.5" />
                <span>เปิดดูไฟล์ PDF</span>
              </span>
              <ArrowUpRight class="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
