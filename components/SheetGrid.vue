<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Sheet } from '~/types'

const props = withDefaults(
  defineProps<{
    data?: Sheet[] | null
    title?: string
    icon?: string
    iconColor?: string
    emptyMsg?: string
    showBtn?: boolean
  }>(),
  {
    data: null,
    title: '',
    icon: '',
    iconColor: 'text-blue-900',
    emptyMsg: 'ยังไม่มีชีทในระบบ',
    showBtn: false
  }
)

const localSheets = ref<Sheet[]>([])
const loading = ref<boolean>(false)

onMounted(async () => {
  // If data was passed via props, use it
  if (props.data !== null) {
    localSheets.value = props.data
    return
  }

  // Otherwise fetch the latest recommended sheets
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('Sheet')
      .select('created_at, file_url, sheet_cover, sheet_name')
      .order('created_at', { ascending: false })
      .limit(6)

    if (error) {
      console.error('Supabase error:', error)
    } else {
      localSheets.value = data || []
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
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

const sheetsToDisplay = computed(() => {
  return props.data !== null ? props.data : localSheets.value
})
</script>

<template>
  <div>
    <!-- Optional Header when title is provided -->
    <div v-if="title" class="flex justify-between items-end border-b-2 border-slate-200 pb-4 mb-8">
      <h2 class="text-2xl font-black text-slate-800 flex items-center gap-3">
        <span v-if="icon" :class="iconColor">📁</span>
        {{ title }}
      </h2>
      <NuxtLink
        v-if="showBtn"
        to="/Allearn_uploadui"
        class="bg-yellow-400 hover:bg-black hover:text-white text-black px-6 py-2 rounded-2xl font-bold text-sm shadow-md transition-all"
      >
        + เพิ่มชีทใหม่
      </NuxtLink>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="py-10 text-center font-bold text-slate-400 animate-pulse">
      กำลังโหลดชีทแนะนำ...
    </div>

    <!-- Empty state -->
    <div
      v-else-if="sheetsToDisplay.length === 0"
      class="text-center text-slate-400 py-10"
      :class="{ 'bg-white rounded-[2rem] border-2 border-dashed border-slate-200 py-20': title }"
    >
      {{ emptyMsg }}
    </div>

    <!-- Grid items -->
    <div
      v-else
      :class="[
        title
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8'
          : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
      ]"
    >
      <div
        v-for="(s, idx) in sheetsToDisplay"
        :key="s.created_at || idx"
        class="group transition-all duration-300 hover:-translate-y-2"
      >
        <NuxtLink
          :to="s.file_url"
          target="_blank"
          :class="[
            'relative overflow-hidden shadow-xl block border-4 border-white transition-all',
            title
              ? 'rounded-[2rem] bg-white group-hover:shadow-2xl'
              : 'h-[400px] rounded-[2.5rem] bg-slate-200 group-hover:shadow-2xl'
          ]"
        >
          <div :class="title ? 'relative h-48 bg-slate-100 overflow-hidden' : 'relative h-full w-full'">
            <img
              :src="s.sheet_cover || '/images/Exsheet.png'"
              alt="Sheet"
              class="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
              :class="!title ? 'opacity-80 group-hover:opacity-100' : ''"
            />
          </div>

          <!-- Bottom Card Info (Full card overlay for default grid) -->
          <template v-if="!title">
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <div class="absolute bottom-0 p-8 w-full text-white">
              <span class="bg-yellow-400 text-black px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                เอกสารการเรียน
              </span>
              <h3 class="text-2xl font-black mt-2 leading-tight group-hover:text-yellow-300 transition-colors">
                {{ s.sheet_name || 'Study Sheet' }}
              </h3>
              <p class="mt-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                View PDF →
              </p>
            </div>
          </template>

          <!-- Bottom Card Info for profile page subgrids -->
          <div v-else class="p-6 text-center">
            <h3 class="font-bold text-slate-800">
              {{ s.sheet_name || 'Study Sheet' }}
            </h3>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
