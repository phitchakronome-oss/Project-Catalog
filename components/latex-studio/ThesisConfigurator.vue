<script setup lang="ts">
import { ref } from 'vue'
import type { ThesisInfo, ThesisPrelims, Author } from '~/types/thesis'
import { Plus, Trash2, User, Users, GraduationCap, BookOpen, Sparkles, FileText, CheckCircle2, Download } from 'lucide-vue-next'

const props = defineProps<{
  thesisInfo: ThesisInfo
  thesisPrelims: ThesisPrelims
  isExporting?: boolean
}>()

const emit = defineEmits<{
  (e: 'goToPreview'): void
  (e: 'goToCode'): void
  (e: 'exportZip'): void
}>()

const activeSubTab = ref<'info' | 'authors' | 'committee' | 'abstract' | 'acknowledgements'>('info')

const handleAddAuthor = () => {
  const newAuthor: Author = {
    id: Date.now().toString(),
    nameThai: '',
    nameEnglish: '',
    studentId: '',
    birthDate: '',
    education: 'ศึกษาต่อระดับปริญญาตรี สาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
    address: '',
    phone: '',
    email: '',
  }
  props.thesisInfo.authors.push(newAuthor)
}

const handleRemoveAuthor = (id: string) => {
  if (props.thesisInfo.authors.length <= 1) {
    alert('โครงงานต้องมีผู้จัดทำอย่างน้อย 1 คน')
    return
  }
  const idx = props.thesisInfo.authors.findIndex(a => a.id === id)
  if (idx !== -1) {
    props.thesisInfo.authors.splice(idx, 1)
  }
}

const updateKeywordsThai = (value: string) => {
  props.thesisPrelims.keywordsThai = value.split(',').map(s => s.trim()).filter(Boolean)
}

const updateKeywordsEnglish = (value: string) => {
  props.thesisPrelims.keywordsEnglish = value.split(',').map(s => s.trim()).filter(Boolean)
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <!-- Subtab Navigator -->
    <div class="flex flex-wrap gap-1.5 mb-6 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
      <button
        type="button"
        @click="activeSubTab = 'info'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
          activeSubTab === 'info'
            ? 'bg-amber-500 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        ]"
      >
        <BookOpen class="w-4 h-4" />
        <span>ข้อมูลโครงงาน &amp; รูปแบบ</span>
      </button>

      <button
        type="button"
        @click="activeSubTab = 'authors'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
          activeSubTab === 'authors'
            ? 'bg-amber-500 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        ]"
      >
        <User class="w-4 h-4" />
        <span>ผู้จัดทำ ({{ thesisInfo.authors.length }} คน)</span>
      </button>

      <button
        type="button"
        @click="activeSubTab = 'committee'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
          activeSubTab === 'committee'
            ? 'bg-amber-500 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        ]"
      >
        <Users class="w-4 h-4" />
        <span>อาจารย์ที่ปรึกษา &amp; กรรมการ</span>
      </button>

      <button
        type="button"
        @click="activeSubTab = 'abstract'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
          activeSubTab === 'abstract'
            ? 'bg-amber-500 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        ]"
      >
        <FileText class="w-4 h-4" />
        <span>บทคัดย่อ (ไทย &amp; Eng)</span>
      </button>

      <button
        type="button"
        @click="activeSubTab = 'acknowledgements'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
          activeSubTab === 'acknowledgements'
            ? 'bg-amber-500 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        ]"
      >
        <GraduationCap class="w-4 h-4" />
        <span>กิตติกรรมประกาศ &amp; ผลงาน</span>
      </button>
    </div>

    <!-- Main Form Content -->
    <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
      <!-- SUBTAB 1: Project Information -->
      <div v-if="activeSubTab === 'info'" class="space-y-6">
        <div class="border-b border-slate-100 pb-4">
          <h2 class="text-lg font-bold text-slate-900">ชื่อโครงงานและข้อมูลสถาบัน</h2>
          <p class="text-sm text-slate-500 mt-1">
            กำหนดหัวข้อโครงงานทั้งภาษาไทยและอังกฤษ เพื่อนำไปจัดวางหน้าปก ใบรับรอง และบทคัดย่อ
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="space-y-1.5 md:col-span-2">
            <label class="block text-sm font-semibold text-slate-700">
              ชื่อโครงงาน (ภาษาไทย) <span class="text-red-500">*</span>
            </label>
            <input
              v-model="thesisInfo.titleThai"
              type="text"
              placeholder="เช่น การพัฒนาเทมเพลต LaTeX สำหรับการจัดทำเล่มโครงงาน..."
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 placeholder-slate-400 outline-none transition-all text-sm"
            />
          </div>

          <div class="space-y-1.5 md:col-span-2">
            <label class="block text-sm font-semibold text-slate-700">
              ชื่อโครงงาน (English) <span class="text-red-500">*</span>
            </label>
            <input
              v-model="thesisInfo.titleEnglish"
              type="text"
              placeholder="e.g. LaTeX Template Development for Computer Science..."
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 placeholder-slate-400 outline-none transition-all text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">ชื่อปริญญา (ภาษาไทย)</label>
            <input
              v-model="thesisInfo.degreeThai"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">ชื่อปริญญา (English)</label>
            <input
              v-model="thesisInfo.degreeEnglish"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">สาขาวิชา (ภาษาไทย)</label>
            <input
              v-model="thesisInfo.majorThai"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">สาขาวิชา (English)</label>
            <input
              v-model="thesisInfo.majorEnglish"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">คณะ</label>
            <input
              v-model="thesisInfo.facultyThai"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">ปีการศึกษาที่ส่งเล่ม</label>
            <input
              v-model="thesisInfo.academicYear"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 text-slate-900 outline-none text-sm"
            />
          </div>
        </div>

        <!-- LaTeX Document Configuration -->
        <div class="mt-8 pt-6 border-t border-slate-100">
          <h3 class="text-base font-bold text-slate-900 mb-4">การตั้งค่าตัวเลือกเอกสาร LaTeX</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-slate-700">รูปแบบการอ้างอิง (Citation)</label>
              <select
                v-model="thesisInfo.citationStyle"
                class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
              >
                <option value="APA">APA Style (ผู้แต่ง, ปี)</option>
                <option value="vancouver">Vancouver Style (หมายเลข [1])</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-slate-700">ระบบหน้าเอกสาร</label>
              <select
                v-model="thesisInfo.paperOption"
                class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
              >
                <option value="oneside">หน้าเดียว (oneside - ค่าเริ่มต้น)</option>
                <option value="twoside">สองหน้า (twoside - เหมาะสำหรับพิมพ์สองหน้า)</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-sm font-semibold text-slate-700">ขนาดตัวอักษรหลัก</label>
              <select
                v-model="thesisInfo.fontSize"
                class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
              >
                <option value="16pt">16pt (มาตรฐาน มทร.พระนคร)</option>
                <option value="14pt">14pt</option>
                <option value="12pt">12pt</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- SUBTAB 2: Authors -->
      <div v-if="activeSubTab === 'authors'" class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 class="text-lg font-bold text-slate-900">รายชื่อผู้จัดทำโครงงาน</h2>
            <p class="text-sm text-slate-500 mt-1">
              ระบุข้อมูลของผู้จัดทำโครงงาน เพื่อสร้างหน้าปก ใบรับรอง และหน้าประวัติผู้จัดทำ (8_Biography.tex)
            </p>
          </div>
          <button
            type="button"
            @click="handleAddAuthor"
            class="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition-colors"
          >
            <Plus class="w-4 h-4" />
            <span>เพิ่มผู้จัดทำ</span>
          </button>
        </div>

        <div class="space-y-5">
          <div
            v-for="(author, index) in thesisInfo.authors"
            :key="author.id"
            class="p-5 rounded-xl bg-slate-50/70 border border-slate-200 transition-all"
          >
            <div class="flex items-center justify-between mb-4">
              <span class="inline-flex items-center space-x-2 text-sm font-bold text-amber-700">
                <span class="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs">
                  {{ index + 1 }}
                </span>
                <span>ผู้จัดทำคนที่ {{ index + 1 }}</span>
              </span>

              <button
                v-if="thesisInfo.authors.length > 1"
                type="button"
                @click="handleRemoveAuthor(author.id)"
                class="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                title="ลบผู้จัดทำ"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-600">ชื่อ-นามสกุล (ไทย)</label>
                <input
                  v-model="author.nameThai"
                  type="text"
                  placeholder="เช่น นายเอกธนิก รุ่งสว่าง"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-600">ชื่อ-นามสกุล (English)</label>
                <input
                  v-model="author.nameEnglish"
                  type="text"
                  placeholder="e.g. Akethanick Rungsawang"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-600">รหัสนักศึกษา</label>
                <input
                  v-model="author.studentId"
                  type="text"
                  placeholder="เช่น 056550201215-8"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-600">วันเดือนปีเกิด</label>
                <input
                  v-model="author.birthDate"
                  type="text"
                  placeholder="เช่น วันที่ 16 เดือน สิงหาคม ปี พ.ศ. 2546"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-600">เบอร์โทรศัพท์</label>
                <input
                  v-model="author.phone"
                  type="text"
                  placeholder="093-607-7303"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold text-slate-600">อีเมล (RMUTP)</label>
                <input
                  v-model="author.email"
                  type="email"
                  placeholder="student@rmutp.ac.th"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1 sm:col-span-2 md:col-span-3">
                <label class="text-xs font-semibold text-slate-600">ที่อยู่ที่ติดต่อได้</label>
                <input
                  v-model="author.address"
                  type="text"
                  placeholder="ที่อยู่สำหรับลงในประวัติผู้จัดทำ"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>

              <div class="space-y-1 sm:col-span-2 md:col-span-3">
                <label class="text-xs font-semibold text-slate-600">ประวัติการศึกษา</label>
                <textarea
                  v-model="author.education"
                  rows="2"
                  class="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SUBTAB 3: Committee -->
      <div v-if="activeSubTab === 'committee'" class="space-y-6">
        <div class="border-b border-slate-100 pb-4">
          <h2 class="text-lg font-bold text-slate-900">คณะกรรมการสอบและอาจารย์ที่ปรึกษา</h2>
          <p class="text-sm text-slate-500 mt-1">
            กำหนดชื่อตำแหน่งและวุฒิการศึกษา สำหรับจัดพิมพ์ลงในใบรับรองโครงงาน (Approval Sheet)
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">อาจารย์ที่ปรึกษาหลัก (ภาษาไทย)</label>
            <input
              v-model="thesisInfo.committee.advisorThai"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">อาจารย์ที่ปรึกษาหลัก (English)</label>
            <input
              v-model="thesisInfo.committee.advisorEnglish"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">ประธานกรรมการสอบ (ภาษาไทย)</label>
            <input
              v-model="thesisInfo.committee.chairman"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">ประธานกรรมการสอบ (English)</label>
            <input
              v-model="thesisInfo.committee.chairmandegree"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">กรรมการสอบคนที่ 1</label>
            <input
              v-model="thesisInfo.committee.memberOne"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">วุฒิการศึกษากรรมการสอบคนที่ 1</label>
            <input
              v-model="thesisInfo.committee.memberOneDegree"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5 md:col-span-2">
            <label class="block text-sm font-semibold text-slate-700">หัวหน้าสาขาวิชา / คณบดี</label>
            <input
              v-model="thesisInfo.committee.dean"
              type="text"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>
        </div>
      </div>

      <!-- SUBTAB 4: Abstract -->
      <div v-if="activeSubTab === 'abstract'" class="space-y-6">
        <div class="border-b border-slate-100 pb-4">
          <h2 class="text-lg font-bold text-slate-900">บทคัดย่อและคำสำคัญ (Abstract &amp; Keywords)</h2>
          <p class="text-sm text-slate-500 mt-1">
            กรอกเนื้อหาบทคัดย่อภาษาไทยและภาษาอังกฤษ พร้อมรายการคำสำคัญ
          </p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">บทคัดย่อภาษาไทย</label>
            <textarea
              v-model="thesisPrelims.abstractThai"
              rows="6"
              class="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm leading-relaxed"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">คำสำคัญภาษาไทย (คั่นด้วยจุลภาค ,)</label>
            <input
              type="text"
              :value="thesisPrelims.keywordsThai.join(', ')"
              @input="updateKeywordsThai(($event.target as HTMLInputElement).value)"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>

          <div class="space-y-1.5 pt-4 border-t border-slate-100">
            <label class="block text-sm font-semibold text-slate-700">Abstract (English)</label>
            <textarea
              v-model="thesisPrelims.abstractEnglish"
              rows="6"
              class="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm leading-relaxed"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">Keywords (English comma-separated)</label>
            <input
              type="text"
              :value="thesisPrelims.keywordsEnglish.join(', ')"
              @input="updateKeywordsEnglish(($event.target as HTMLInputElement).value)"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>
        </div>
      </div>

      <!-- SUBTAB 5: Acknowledgements -->
      <div v-if="activeSubTab === 'acknowledgements'" class="space-y-6">
        <div class="border-b border-slate-100 pb-4">
          <h2 class="text-lg font-bold text-slate-900">กิตติกรรมประกาศและผลงานตีพิมพ์</h2>
          <p class="text-sm text-slate-500 mt-1">
            ระบุข้อความแสดงความขอบคุณผู้มีส่วนเกี่ยวข้องและรายการผลงานที่ได้รับการเผยแพร่
          </p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">กิตติกรรมประกาศ (Acknowledgements)</label>
            <textarea
              v-model="thesisPrelims.acknowledgements"
              rows="6"
              class="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm leading-relaxed"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-semibold text-slate-700">ผลงานทางวิชาการที่ได้รับการเผยแพร่ (Publications)</label>
            <textarea
              v-model="thesisPrelims.publications"
              rows="4"
              class="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-amber-500 text-slate-900 outline-none text-sm"
            />
          </div>
        </div>
      </div>

      <!-- Bottom Actions -->
      <div class="mt-8 pt-6 border-t border-slate-100 flex flex-wrap justify-between items-center gap-4">
        <div class="flex items-center space-x-2 text-xs font-medium text-emerald-600">
          <CheckCircle2 class="w-4 h-4" />
          <span>ข้อมูลได้รับการบันทึกและซิงค์กับโค้ด LaTeX อัตโนมัติ</span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            @click="emit('goToPreview')"
            class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
          >
            ดูพรีวิวหน้าเอกสาร
          </button>

          <button
            type="button"
            @click="emit('goToCode')"
            class="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
          >
            <Sparkles class="w-4 h-4 text-amber-600" />
            <span>ดูโค้ด LaTeX</span>
          </button>

          <button
            type="button"
            @click="emit('exportZip')"
            :disabled="isExporting"
            class="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
          >
            <Download :class="['w-4 h-4', isExporting ? 'animate-bounce' : '']" />
            <span>{{ isExporting ? 'กำลังเตรียมไฟล์...' : 'Export ZIP' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
