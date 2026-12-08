<script setup lang="ts">
import { ref } from 'vue'
import type { ThesisInfo, ThesisPrelims } from '~/types/thesis'
import { FileText, ZoomIn, ZoomOut, RotateCcw } from 'lucide-vue-next'

defineProps<{
  thesisInfo: ThesisInfo
  thesisPrelims: ThesisPrelims
}>()

type PageId = 'cover' | 'approval' | 'abstract' | 'bio'

const activePage = ref<PageId>('cover')
const zoomLevel = ref<number>(100)

const pages: { id: PageId; label: string }[] = [
  { id: 'cover', label: 'หน้าปกนอก (Cover)' },
  { id: 'approval', label: 'ใบรับรองโครงงาน (Approval)' },
  { id: 'abstract', label: 'บทคัดย่อ (Abstract)' },
  { id: 'bio', label: 'ประวัติผู้จัดทำ (Biography)' },
]
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <!-- Header & Controls -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
      <div>
        <h2 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <FileText class="w-5 h-5 text-amber-600" />
          <span>จำลองการแสดงผลหน้าเอกสารจริง (Document Mockup)</span>
        </h2>
        <p class="text-sm text-slate-500 mt-0.5">
          พรีวิวการจัดวางเลย์เอาต์ตามมาตรฐาน มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (ฟอนต์ TH Sarabun New)
        </p>
      </div>

      <!-- Zoom Controls -->
      <div class="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-xl p-1 self-start shadow-xs">
        <button
          type="button"
          @click="zoomLevel = Math.max(70, zoomLevel - 10)"
          class="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          title="ซูมออก"
        >
          <ZoomOut class="w-4 h-4" />
        </button>
        <span class="text-xs font-mono px-2 text-slate-700 font-semibold">{{ zoomLevel }}%</span>
        <button
          type="button"
          @click="zoomLevel = Math.min(130, zoomLevel + 10)"
          class="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          title="ซูมเข้า"
        >
          <ZoomIn class="w-4 h-4" />
        </button>
        <button
          type="button"
          @click="zoomLevel = 100"
          class="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 ml-1 border-l border-slate-200"
          title="รีเซ็ต"
        >
          <RotateCcw class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- Page Tabs -->
    <div class="flex gap-2 overflow-x-auto pb-3 mb-5 border-b border-slate-200">
      <button
        v-for="p in pages"
        :key="p.id"
        type="button"
        @click="activePage = p.id"
        :class="[
          'px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all',
          activePage === p.id
            ? 'bg-amber-500 text-white shadow-xs'
            : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
        ]"
      >
        {{ p.label }}
      </button>
    </div>

    <!-- Realistic A4 Paper Viewport -->
    <div class="flex justify-center overflow-x-auto p-4 sm:p-8 bg-slate-100/80 rounded-2xl border border-slate-200 min-h-[750px]">
      <div
        :style="{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }"
        class="transition-transform duration-200"
      >
        <!-- A4 Paper Container (Ratio 1:1.414) -->
        <div class="w-[620px] min-h-[877px] bg-white text-slate-900 shadow-lg rounded-sm p-12 relative font-['Sarabun'] leading-normal border border-slate-200 flex flex-col justify-between select-text">
          <div class="absolute top-3 right-4 text-[10px] text-slate-400 uppercase tracking-widest font-sans font-medium">
            RMUTP A4 Formatted (1.5&quot; Left Margin)
          </div>

          <!-- PAGE 1: COVER -->
          <div v-if="activePage === 'cover'" class="flex-1 flex flex-col justify-between text-center pt-8 pb-4">
            <div class="flex justify-center mb-6">
              <img
                src="/images/rmutp-logo.png"
                alt="ตราประจำมหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร"
                class="h-20 w-auto object-contain select-none"
              />
            </div>

            <div class="space-y-4 my-auto">
              <h1 class="text-xl font-bold tracking-tight text-slate-950 leading-snug">
                {{ thesisInfo.titleThai || 'ชื่อโครงงานภาษาไทย' }}
              </h1>
              <h2 class="text-base font-semibold text-slate-800 uppercase tracking-wide">
                {{ thesisInfo.titleEnglish || 'THESIS TITLE IN ENGLISH' }}
              </h2>
            </div>

            <div class="my-10 space-y-1">
              <p
                v-for="author in thesisInfo.authors"
                :key="author.id"
                class="text-base font-bold text-slate-900"
              >
                {{ author.nameThai || 'ชื่อผู้จัดทำ' }}
              </p>
            </div>

            <div class="space-y-1 pt-6 text-sm text-slate-800 leading-relaxed border-t border-slate-100">
              <p class="font-semibold">{{ thesisInfo.typeOfWritingThai }}นี้เป็นส่วนหนึ่งของการศึกษาตามหลักสูตรปริญญา{{ thesisInfo.degreeThai }}</p>
              <p>สาขาวิชา{{ thesisInfo.majorThai }}</p>
              <p>{{ thesisInfo.facultyThai }}</p>
              <p>{{ thesisInfo.universityThai }}</p>
              <p class="font-bold pt-2">ปีการศึกษา {{ thesisInfo.academicYear }}</p>
            </div>
          </div>

          <!-- PAGE 2: APPROVAL -->
          <div v-if="activePage === 'approval'" class="flex-1 flex flex-col text-sm pt-4 pb-4">
            <div class="text-center mb-6">
              <h3 class="font-bold text-base">ใบรับรองโครงงาน</h3>
              <p class="text-xs text-slate-600">{{ thesisInfo.facultyThai }} {{ thesisInfo.universityThai }}</p>
            </div>

            <div class="space-y-2 text-xs leading-relaxed mb-6">
              <p><span class="font-bold">หัวข้อโครงงาน:</span> {{ thesisInfo.titleThai }}</p>
              <p><span class="font-bold">ชื่อนักศึกษา:</span> {{ thesisInfo.authors.map(a => a.nameThai).join(', ') }}</p>
              <p><span class="font-bold">สาขาวิชา:</span> {{ thesisInfo.majorThai }}</p>
              <p><span class="font-bold">ปีการศึกษา:</span> {{ thesisInfo.academicYear }}</p>
            </div>

            <div class="my-auto space-y-6 text-xs">
              <p class="text-center font-semibold">คณะกรรมการสอบโครงงาน ได้พิจารณาเห็นชอบแล้ว</p>

              <div class="space-y-6 pt-2">
                <div class="flex justify-between items-center px-4">
                  <span>ประธานกรรมการ</span>
                  <div class="text-center border-b border-slate-400 w-56 pb-1">
                    ({{ thesisInfo.committee.chairman }})
                  </div>
                </div>

                <div class="flex justify-between items-center px-4">
                  <span>อาจารย์ที่ปรึกษา</span>
                  <div class="text-center border-b border-slate-400 w-56 pb-1">
                    ({{ thesisInfo.committee.advisorThai }})
                  </div>
                </div>

                <div class="flex justify-between items-center px-4">
                  <span>กรรมการ</span>
                  <div class="text-center border-b border-slate-400 w-56 pb-1">
                    ({{ thesisInfo.committee.memberOne }})
                  </div>
                </div>

                <div class="flex justify-between items-center px-4 pt-4">
                  <span>หัวหน้าสาขาวิชา / คณบดี</span>
                  <div class="text-center border-b border-slate-400 w-56 pb-1">
                    ({{ thesisInfo.committee.dean }})
                  </div>
                </div>
              </div>
            </div>

            <div class="text-center text-xs text-slate-500 pt-6">
              อนุมัติเมื่อวันที่ {{ thesisInfo.approvalDate }}
            </div>
          </div>

          <!-- PAGE 3: ABSTRACT -->
          <div v-if="activePage === 'abstract'" class="flex-1 flex flex-col text-xs pt-4 pb-4">
            <div class="text-center font-bold text-sm mb-4">
              บทคัดย่อ
            </div>

            <div class="grid grid-cols-4 gap-1 text-[11px] mb-4 border-b border-slate-200 pb-3">
              <div class="font-bold col-span-1">หัวข้อโครงงาน:</div>
              <div class="col-span-3">{{ thesisInfo.titleThai }}</div>
              <div class="font-bold col-span-1">ผู้จัดทำ:</div>
              <div class="col-span-3">{{ thesisInfo.authors.map(a => a.nameThai).join(', ') }}</div>
              <div class="font-bold col-span-1">อาจารย์ที่ปรึกษา:</div>
              <div class="col-span-3">{{ thesisInfo.committee.advisorThai }}</div>
              <div class="font-bold col-span-1">สาขาวิชา:</div>
              <div class="col-span-3">{{ thesisInfo.majorThai }} ({{ thesisInfo.academicYear }})</div>
            </div>

            <div class="text-justify text-[11px] leading-relaxed indent-8 flex-1 space-y-2">
              <p>{{ thesisPrelims.abstractThai || 'เนื้อหาบทคัดย่อภาษาไทย...' }}</p>
            </div>

            <div class="pt-3 border-t border-slate-200 text-[11px]">
              <span class="font-bold">คำสำคัญ: </span>
              <span>{{ thesisPrelims.keywordsThai.join(', ') }}</span>
            </div>
          </div>

          <!-- PAGE 4: BIOGRAPHY -->
          <div v-if="activePage === 'bio'" class="flex-1 flex flex-col text-xs pt-4 pb-4">
            <div class="text-center font-bold text-sm mb-6">
              ประวัติผู้จัดทำโครงงาน
            </div>

            <div class="space-y-6">
              <div
                v-for="(author, idx) in thesisInfo.authors.slice(0, 2)"
                :key="author.id"
                class="border-b border-slate-200 pb-4 last:border-b-0"
              >
                <div class="flex justify-between items-start mb-2">
                  <span class="font-bold text-[12px] text-amber-700">ผู้จัดทำคนที่ {{ idx + 1 }}</span>
                  <div class="w-16 h-20 border border-slate-300 bg-slate-50 flex items-center justify-center text-[9px] text-slate-400">
                    รูปถ่าย
                  </div>
                </div>

                <div class="grid grid-cols-4 gap-1.5 text-[11px]">
                  <span class="font-semibold">ชื่อ-นามสกุล:</span>
                  <span class="col-span-3">{{ author.nameThai }} ({{ author.nameEnglish }})</span>

                  <span class="font-semibold">รหัสนักศึกษา:</span>
                  <span class="col-span-3">{{ author.studentId }}</span>

                  <span class="font-semibold">วันเกิด:</span>
                  <span class="col-span-3">{{ author.birthDate }}</span>

                  <span class="font-semibold">การศึกษา:</span>
                  <span class="col-span-3">{{ author.education }}</span>

                  <span class="font-semibold">อีเมล/โทร:</span>
                  <span class="col-span-3">{{ author.email }} | {{ author.phone }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Page number footer -->
          <div class="text-center text-[10px] text-slate-400 pt-4 border-t border-slate-100">
            {{ activePage === 'cover' ? '' : 'ง' }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
