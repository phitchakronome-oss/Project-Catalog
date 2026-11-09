<script setup lang="ts">
import { computed, onMounted } from 'vue'
import {
  ArrowLeft,
  FileText,
  GraduationCap,
  User as UserIcon,
  Calendar,
  FolderKanban,
  ExternalLink,
  BookOpen
} from 'lucide-vue-next'
import { useSheets } from '~/composables/useSheets'

const route = useRoute()
const idsheet = computed(() => route.params.idsheet as string)

const { currentSheet: sheet, loading, fetchSheetDetail } = useSheets()

const cleanText = (str?: string | null): string => {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

const authorName = computed(() => {
  const acc = sheet.value?.Account
  if (acc?.name || acc?.surname) {
    return cleanText(`${acc.name || ''} ${acc.surname || ''}`)
  }
  return 'นักศึกษาคณะวิทยาศาสตร์ฯ'
})

const advisorName = computed(() => {
  const prof = sheet.value?.Professor
  if (prof?.name || prof?.surname) {
    return cleanText(`${prof.name || ''} ${prof.surname || ''}`)
  }
  return 'คณาจารย์ประจำสาขาวิชา'
})

const buddhistYear = computed(() => {
  if (!sheet.value?.created_at) return '2569'
  const d = new Date(sheet.value.created_at)
  if (Number.isNaN(d.getTime())) return '2569'
  const yr = d.getFullYear()
  return yr > 2400 ? String(yr) : String(yr + 543)
})

onMounted(async () => {
  if (idsheet.value) {
    await fetchSheetDetail(idsheet.value)
  }
})

useHead({
  title: computed(() =>
    sheet.value?.sheet_name
      ? `${sheet.value.sheet_name} — RMUTP.SCI`
      : 'รายละเอียดโครงงาน — RMUTP.SCI'
  )
})
</script>

<template>
  <div class="min-h-screen bg-[#FAFAF9] font-sans pb-24 text-slate-900">
    <main class="max-w-5xl mx-auto pt-10 sm:pt-14 px-6">
      <!-- Back Navigation -->
      <div class="mb-6">
        <NuxtLink
          to="/project"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-amber-600 transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>กลับไปหน้าคลังโครงงาน</span>
        </NuxtLink>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="bg-white rounded-[28px] border border-slate-200/80 p-8 sm:p-10 shadow-sm animate-pulse">
        <div class="flex flex-col md:flex-row gap-8">
          <div class="w-48 sm:w-56 aspect-[3/4.15] rounded-2xl bg-slate-200/80 mx-auto md:mx-0 shrink-0" />
          <div class="flex-1 space-y-4 pt-2">
            <div class="h-5 bg-slate-200 rounded-full w-32" />
            <div class="h-8 bg-slate-200 rounded-xl w-3/4" />
            <div class="h-4 bg-slate-100 rounded w-1/2" />
            <div class="h-24 bg-slate-100 rounded-2xl w-full mt-4" />
          </div>
        </div>
      </div>

      <!-- Not Found -->
      <div
        v-else-if="!sheet"
        class="bg-white rounded-[28px] border border-dashed border-slate-200 py-20 px-6 text-center"
      >
        <FileText class="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p class="text-base font-bold text-slate-700">ไม่พบข้อมูลโครงงานที่ต้องการ</p>
        <NuxtLink
          to="/project"
          class="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
        >
          กลับหน้าคลังโครงงาน
        </NuxtLink>
      </div>

      <!-- Project Detail Card -->
      <div
        v-else
        class="bg-white rounded-[28px] border border-slate-200/85 p-6 sm:p-10 shadow-[0_10px_35px_rgba(15,23,42,0.045)]"
      >
        <div class="flex flex-col md:flex-row gap-8 sm:gap-10 items-start">
          <!-- Left: Realistic Bound Thesis Cover -->
          <div class="w-48 sm:w-60 mx-auto md:mx-0 shrink-0">
            <ThesisCover :sheet="sheet" size="lg" />
          </div>

          <!-- Right: Project Metadata & Actions -->
          <div class="flex-1 min-w-0 w-full">
            <!-- Top Badges -->
            <div class="flex flex-wrap items-center gap-2 mb-3">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 text-xs font-bold">
                <BookOpen class="w-3.5 h-3.5 text-amber-500" />
                <span>{{ sheet.Subject?.subject_name || 'โครงงานวิทยาศาสตร์ฯ' }}</span>
              </span>

              <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-bold">
                <Calendar class="w-3.5 h-3.5 text-slate-400" />
                <span>ปีการศึกษา {{ buddhistYear }}</span>
              </span>
            </div>

            <!-- Title -->
            <h1 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug mb-6">
              {{ sheet.sheet_name || 'โครงงานวิทยาศาสตร์และเทคโนโลยี' }}
            </h1>

            <!-- Metadata Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
              <!-- Author -->
              <div class="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-3.5 flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                  <UserIcon class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-[11px] font-bold text-slate-400 uppercase">ผู้จัดทำ</p>
                  <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">{{ authorName }}</p>
                </div>
              </div>

              <!-- Advisor -->
              <div class="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-3.5 flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-purple-100/80 text-[#582C83] flex items-center justify-center shrink-0">
                  <GraduationCap class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-[11px] font-bold text-slate-400 uppercase">อาจารย์ที่ปรึกษา</p>
                  <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">{{ advisorName }}</p>
                </div>
              </div>

              <!-- Major -->
              <div class="sm:col-span-2 bg-slate-50/80 border border-slate-200/70 rounded-2xl p-3.5 flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
                  <FolderKanban class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-[11px] font-bold text-slate-400 uppercase">สาขาวิชา</p>
                  <p class="text-xs sm:text-sm font-bold text-slate-800 truncate">
                    {{ sheet.Major?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Abstract / Description -->
            <div class="mb-8">
              <h2 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                รายละเอียด / บทคัดย่อ
              </h2>
              <div class="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                {{ sheet.description || 'ไม่มีคำอธิบายเพิ่มเติมสำหรับเอกสารโครงงานนี้ สามารถเปิดดูรายละเอียดทั้งหมดได้จากไฟล์เอกสาร PDF ต้นฉบับ' }}
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <a
                :href="sheet.file_url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition shadow-sm hover:shadow-md active:scale-95"
              >
                <FileText class="w-4 h-4" />
                <span>เปิดอ่านไฟล์ PDF ต้นฉบับ</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>

              <NuxtLink
                to="/project"
                class="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition"
              >
                <span>ดูโครงงานอื่น</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
