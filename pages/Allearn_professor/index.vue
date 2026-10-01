<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Professor, ProfessorSubject } from '~/types'

const route = useRoute()

const professors = ref<Professor[]>([])
const prof = ref<Professor | null>(null)
const subjects = ref<ProfessorSubject[]>([])
const loading = ref<boolean>(true)

const currentId = computed(() => (route.query.id as string) || '')

const loadData = async () => {
  loading.value = true
  const id = currentId.value

  try {
    if (id) {
      // 1. ถ้ามี ID ให้ดึงข้อมูลอาจารย์คนนั้น
      const { data: profData } = await supabase
        .from('Professor')
        .select('*, Major(major_name)')
        .eq('idprofessor', id)
        .single()

      const { data: subData } = await supabase
        .from('professor_subject')
        .select('Subject(*)')
        .eq('idprofessor', id)

      prof.value = profData as Professor | null
      subjects.value = (subData as ProfessorSubject[]) || []
    } else {
      // 2. ถ้าไม่มี ID ให้ดึงรายชื่อทั้งหมด
      const { data } = await supabase
        .from('Professor')
        .select('*')
        .order('idprofessor')

      professors.value = (data as Professor[]) || []
    }
  } catch (err) {
    console.error('Error loading professor data:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

watch(() => route.query.id, () => {
  loadData()
})

useHead({
  title: computed(() => prof.value ? `${prof.value.name} ${prof.value.surname} — อาจารย์` : 'คณาจารย์ — RMUTP.SCI')
})
</script>

<template>
  <div>
    <Navbar />

    <!-- ==========================================
         CASE 1: หน้าแสดงรายละเอียดอาจารย์ (เมื่อมี id ใน URL)
         ========================================== -->
    <div v-if="currentId" class="min-h-screen bg-[#f5f7fa]">
      <div v-if="loading" class="pt-32 text-center text-slate-500 animate-pulse font-bold">
        กำลังโหลดข้อมูล...
      </div>
      <div v-else-if="!prof" class="pt-32 text-center text-slate-500 font-bold">
        ไม่พบข้อมูลอาจารย์
      </div>
      <div v-else class="max-w-5xl mx-auto px-6 pt-32 pb-12">
        <div class="bg-white rounded-[40px] p-10 shadow-lg flex flex-col md:flex-row gap-10 items-center">
          <img
            :src="prof.img_professor || '/images/Exprofile.png'"
            :alt="prof.name"
            class="w-64 h-80 object-cover rounded-3xl border-4 border-yellow-400 shadow-md"
          />
          <div class="flex-1">
            <h1 class="text-4xl font-bold text-[#1f3c88] mb-2">
              {{ prof.name }} {{ prof.surname }}
            </h1>
            <p v-if="prof.Eng_name" class="text-gray-500 text-lg mb-4">
              {{ prof.Eng_name }}
            </p>
            <div class="flex items-center gap-2 text-gray-600 mb-6">
              <span>📧</span> {{ prof.professor_email || 'ไม่ระบุอีเมล' }}
            </div>

            <h4 class="font-bold text-[#1f3c88] mb-2">สาขาวิชา</h4>
            <span class="bg-blue-600 text-white px-4 py-1 rounded-full text-sm inline-block">
              {{ prof.Major?.major_name || 'ทั่วไป' }}
            </span>

            <h4 class="font-bold text-[#1f3c88] mt-6 mb-2">วิชาที่สอน</h4>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="(s, i) in subjects"
                :key="i"
                class="bg-yellow-400 px-4 py-1 rounded-full text-sm font-medium text-slate-900"
              >
                {{ s.Subject?.subject_name }}
              </span>
              <span v-if="subjects.length === 0" class="text-slate-400 text-sm">
                ไม่มีข้อมูลวิชา
              </span>
            </div>

            <div class="mt-8">
              <NuxtLink to="/Allearn_professor" class="text-blue-600 hover:underline font-medium">
                ← กลับไปหน้ารายชื่อ
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ==========================================
         CASE 2: หน้าแสดงรายชื่ออาจารย์ทั้งหมด
         ========================================== -->
    <div v-else class="min-h-screen bg-white">
      <div class="max-w-6xl mx-auto px-6 pt-32 pb-12">
        <div class="mb-12">
          <h1 class="text-3xl font-black text-slate-900 tracking-tighter">
            คณาจารย์<span class="text-yellow-500">.</span>
          </h1>
          <p class="text-slate-500 text-sm uppercase tracking-widest font-bold">
            Our Professors
          </p>
        </div>

        <div v-if="loading" class="text-center py-20 animate-pulse text-gray-400 font-bold">
          กำลังโหลด...
        </div>

        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          <NuxtLink
            v-for="p in professors"
            :key="p.idprofessor"
            :to="`/Allearn_professor?id=${p.idprofessor}`"
            class="bg-yellow-400 p-6 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 flex flex-col items-center text-center group"
          >
            <img
              :src="p.img_professor || '/images/Exprofile.png'"
              :alt="p.name"
              class="w-20 h-20 rounded-full object-cover border-4 border-white mb-4 group-hover:scale-110 transition-transform"
            />
            <h3 class="text-black font-black text-xs uppercase leading-tight">
              {{ p.name }} <br /> {{ p.surname }}
            </h3>
            <div class="mt-3 w-8 h-1 bg-black/20 rounded-full group-hover:w-12 transition-all" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
