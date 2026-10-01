<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Professor, ProfessorSubject } from '~/types'

const route = useRoute()
const id = computed(() => (route.params.id as string) || '')

const prof = ref<Professor | null>(null)
const subjects = ref<ProfessorSubject[]>([])
const otherProfs = ref<Professor[]>([])
const loading = ref<boolean>(true)

onMounted(async () => {
  if (!id.value) return

  loading.value = true
  try {
    // 1. ดึงข้อมูลอาจารย์ และ สาขา (Major)
    const { data: profData, error: profError } = await supabase
      .from('Professor')
      .select(`
        idprofessor, name, surname, Eng_name, professor_email, img_professor,
        Major ( major_name )
      `)
      .eq('idprofessor', id.value)
      .single()

    if (profError) throw profError

    // 2. ดึงวิชาที่สอน
    const { data: subData } = await supabase
      .from('professor_subject')
      .select('Subject ( idsubject, subject_name, idyear )')
      .eq('idprofessor', id.value)

    // 3. ดึงอาจารย์ท่านอื่น (จำกัด 10 ท่าน)
    const { data: others } = await supabase
      .from('Professor')
      .select('idprofessor, name, surname, img_professor')
      .neq('idprofessor', id.value)
      .limit(10)

    prof.value = profData as Professor | null
    subjects.value = (subData as ProfessorSubject[]) || []
    otherProfs.value = (others as Professor[]) || []
  } catch (err) {
    console.error('Error loading professor detail:', err)
  } finally {
    loading.value = false
  }
})

useHead({
  title: computed(() => prof.value ? `${prof.value.name} ${prof.value.surname} — รายละเอียดอาจารย์` : 'อาจารย์ — RMUTP.SCI')
})
</script>

<template>
  <div class="min-h-screen bg-[#f5f7fa] py-10 font-sans">
    <div v-if="loading" class="text-center py-24 text-xl text-slate-500 font-bold">
      กำลังโหลด...
    </div>
    <div v-else-if="!prof" class="text-center py-24 text-xl text-slate-500 font-bold">
      ไม่พบข้อมูลอาจารย์
    </div>
    <div v-else class="max-w-5xl mx-auto px-6">
      <!-- Back Link -->
      <div class="mb-6">
        <NuxtLink to="/Allearn_professor" class="text-blue-600 hover:underline font-bold text-sm">
          ← กลับไปหน้ารวมอาจารย์
        </NuxtLink>
      </div>

      <!-- ส่วนข้อมูลอาจารย์หลัก -->
      <div class="bg-white rounded-[40px] p-10 shadow-lg flex flex-col md:flex-row gap-10 items-center">
        <img
          :src="prof.img_professor || '/images/Exprofile.png'"
          :alt="prof.name"
          class="w-64 h-80 object-cover rounded-3xl border-4 border-yellow-400 shadow-md"
        />

        <div class="flex-1">
          <h1 class="text-4xl font-bold text-[#1f3c88] mb-1">
            {{ prof.name }} {{ prof.surname }}
          </h1>
          <p v-if="prof.Eng_name" class="text-gray-500 text-lg mb-4">
            {{ prof.Eng_name }}
          </p>

          <div class="flex items-center gap-2 text-gray-600 mb-6 text-sm">
            <span>📧</span> {{ prof.professor_email || 'ไม่ระบุอีเมล' }}
          </div>

          <h4 class="font-bold text-[#1f3c88] mb-2 text-sm uppercase">อาจารย์ประจำสาขา</h4>
          <span class="bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-semibold inline-block">
            {{ prof.Major?.major_name || 'ทั่วไป' }}
          </span>

          <h4 class="font-bold text-[#1f3c88] mt-6 mb-2 text-sm uppercase">วิชาที่สอน</h4>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="(item, index) in subjects"
              :key="index"
              class="bg-yellow-400 text-slate-900 px-4 py-1 rounded-full text-xs font-medium"
            >
              {{ item.Subject?.subject_name }}
            </span>
            <p v-if="subjects.length === 0" class="text-gray-400 text-xs">
              ไม่มีข้อมูลวิชา
            </p>
          </div>
        </div>
      </div>

      <!-- ส่วนอาจารย์ท่านอื่น -->
      <section class="mt-14">
        <h2 class="text-center text-[#1f3c88] text-2xl font-bold mb-6">
          อาจารย์ท่านอื่น
        </h2>
        <div class="flex gap-5 overflow-x-auto py-4">
          <NuxtLink
            v-for="p in otherProfs"
            :key="p.idprofessor"
            :to="`/Allearn_professor/${p.idprofessor}`"
            class="w-44 bg-white p-5 rounded-[25px] text-center shadow hover:shadow-lg transition-all shrink-0 border border-slate-100"
          >
            <img
              :src="p.img_professor || '/images/Exprofile.png'"
              :alt="p.name"
              class="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-yellow-400"
            />
            <h3 class="text-sm text-[#1f3c88] font-bold">
              {{ p.name }} <br /> {{ p.surname }}
            </h3>
          </NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>
