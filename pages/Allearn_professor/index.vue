<script setup lang="ts">
import { computed, watch, onMounted } from 'vue'
import { useProfessors } from '~/composables/useProfessors'

const route = useRoute()
const currentId = computed(() => (route.query.id as string) || '')

const {
  professors,
  currentProfessor: prof,
  currentSubjects: subjects,
  loading,
  fetchAllProfessors,
  fetchProfessorDetail
} = useProfessors()

const loadData = async () => {
  const id = currentId.value
  if (id) {
    await fetchProfessorDetail(id)
  } else {
    await fetchAllProfessors()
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
  <div class="bg-[#FAFAF9] min-h-screen text-slate-900 font-sans">
    <Navbar />

    <!-- ==========================================
         CASE 1: หน้าแสดงรายละเอียดอาจารย์ (เมื่อมี id ใน URL)
         ========================================== -->
    <div v-if="currentId" class="pt-24 pb-20 px-6 max-w-5xl mx-auto">
      <div v-if="loading" class="py-20 text-center text-slate-400 animate-pulse font-medium text-sm">
        กำลังโหลดข้อมูล...
      </div>
      <div v-else-if="!prof" class="py-20 text-center text-slate-500 font-medium">
        ไม่พบข้อมูลอาจารย์
      </div>
      <div v-else class="space-y-6">
        <NuxtLink
          to="/Allearn_professor"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rmutp-violet transition-colors"
        >
          <span>←</span> กลับไปหน้ารายชื่ออาจารย์ทั้งหมด
        </NuxtLink>

        <div class="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-8 sm:gap-10 items-center md:items-start">
          <div class="relative w-48 sm:w-56 h-60 sm:h-72 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm shrink-0">
            <img
              :src="prof.img_professor || '/images/Exprofile.png'"
              :alt="prof.name"
              class="w-full h-full object-cover"
            />
          </div>
          <div class="flex-1 w-full space-y-5">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-purple-50 text-rmutp-violet text-xs font-semibold mb-3">
                {{ prof.Major?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี' }}
              </div>
              <h1 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {{ prof.name }} {{ prof.surname }}
              </h1>
              <p v-if="prof.Eng_name" class="text-slate-400 text-sm font-medium mt-0.5">
                {{ prof.Eng_name }}
              </p>
            </div>

            <div class="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div class="flex items-center gap-2">
                <span class="font-semibold text-slate-800">อีเมลติดต่อ:</span>
                <span>{{ prof.professor_email || 'ไม่ระบุอีเมล' }}</span>
              </div>
            </div>

            <div class="pt-2">
              <h4 class="font-heading font-bold text-xs uppercase tracking-wider text-slate-500 mb-2.5">
                รายวิชาที่รับผิดชอบ
              </h4>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="(s, i) in subjects"
                  :key="i"
                  class="bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:border-rmutp-violet/40 transition-colors"
                >
                  {{ s.Subject?.subject_name }}
                </span>
                <span v-if="subjects.length === 0" class="text-slate-400 text-xs">
                  ยังไม่มีข้อมูลรายวิชาในระบบ
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ==========================================
         CASE 2: หน้าแสดงรายชื่ออาจารย์ทั้งหมด
         ========================================== -->
    <div v-else class="pt-24 pb-20 px-6 max-w-7xl mx-auto">
      <div class="mb-8 border-b border-slate-200 pb-6">
        <div class="flex items-center gap-2 mb-1.5">
          <span class="w-2 h-2 rounded-full bg-rmutp-violet" />
          <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
            Faculty Directory
          </span>
        </div>
        <h1 class="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          ทำเนียบคณาจารย์
        </h1>
        <p class="text-slate-500 text-xs sm:text-sm mt-1">
          รายชื่อคณาจารย์ประจำสาขาวิชา คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
        </p>
      </div>

      <div v-if="loading" class="text-center py-20 animate-pulse text-slate-400 text-sm">
        กำลังโหลดข้อมูลอาจารย์...
      </div>

      <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        <NuxtLink
          v-for="p in professors"
          :key="p.idprofessor"
          :to="`/Allearn_professor?id=${p.idprofessor}`"
          class="bg-white hover:bg-slate-50/70 p-5 rounded-2xl border border-slate-200/80 hover:border-rmutp-violet/40 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 flex flex-col items-center text-center group"
        >
          <div class="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white ring-1 ring-slate-200 group-hover:ring-rmutp-violet/30 mb-3.5 shadow-sm transition-all">
            <img
              :src="p.img_professor || '/images/Exprofile.png'"
              :alt="p.name"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <h3 class="font-heading font-bold text-xs sm:text-sm text-slate-800 group-hover:text-rmutp-violet transition-colors leading-tight">
            {{ p.name }}
          </h3>
          <p class="text-xs text-slate-400 font-normal mt-0.5">
            {{ p.surname }}
          </p>
          <span class="mt-3 text-[11px] font-medium text-slate-400 group-hover:text-rmutp-violet transition-colors">
            ดูข้อมูล →
          </span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
