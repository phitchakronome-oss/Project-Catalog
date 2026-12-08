<script setup lang="ts">
import { ref } from 'vue'
import { HelpCircle, Terminal, AlertTriangle, BookCheck, MonitorCheck } from 'lucide-vue-next'

const activeSection = ref<'run' | 'vscode' | 'fonts' | 'troubleshoot'>('run')
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <!-- Title -->
    <div class="mb-6">
      <h2 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
        <HelpCircle class="w-5 h-5 text-amber-600" />
        <span>คู่มือการติดตั้งและการคอมไพล์ XeLaTeX</span>
      </h2>
      <p class="text-sm text-slate-500 mt-0.5">
        คำแนะนำทีละขั้นตอนสำหรับนักศึกษาในการนำเทมเพลตไปใช้งานและสร้างไฟล์ PDF ที่สมบูรณ์แบบ
      </p>
    </div>

    <!-- Guide Tabs -->
    <div class="flex gap-2 overflow-x-auto pb-3 mb-6 border-b border-slate-200">
      <button
        type="button"
        @click="activeSection = 'run'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border',
          activeSection === 'run'
            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
        ]"
      >
        <Terminal class="w-4 h-4" />
        <span>วิธีรัน (Terminal &amp; run.sh)</span>
      </button>

      <button
        type="button"
        @click="activeSection = 'vscode'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border',
          activeSection === 'vscode'
            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
        ]"
      >
        <MonitorCheck class="w-4 h-4" />
        <span>การใช้ VS Code / Cursor</span>
      </button>

      <button
        type="button"
        @click="activeSection = 'fonts'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border',
          activeSection === 'fonts'
            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
        ]"
      >
        <BookCheck class="w-4 h-4" />
        <span>การติดตั้งฟอนต์ภาษาไทย</span>
      </button>

      <button
        type="button"
        @click="activeSection = 'troubleshoot'"
        :class="[
          'flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border',
          activeSection === 'troubleshoot'
            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
        ]"
      >
        <AlertTriangle class="w-4 h-4" />
        <span>วิธีแก้ปัญหาที่พบบ่อย</span>
      </button>
    </div>

    <!-- Guide Content -->
    <div class="rounded-2xl border border-slate-200 p-6 sm:p-8 bg-white shadow-sm space-y-6">
      <!-- Section 1: Running -->
      <div v-if="activeSection === 'run'" class="space-y-5">
        <h3 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <span class="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <span>การคอมไพล์เอกสารด้วย Terminal &amp; Script</span>
        </h3>

        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <p class="text-sm font-bold text-slate-800">1. การใช้ Script สำเร็จรูป (แนะนำที่สุด ⭐)</p>
          <p class="text-xs text-slate-600 leading-relaxed">
            เปิด Terminal แล้วเข้าไปยังโฟลเดอร์โปรเจกต์ จากนั้นรันคำสั่ง:
          </p>
          <div class="p-3 bg-slate-900 rounded-lg font-mono text-xs text-emerald-400 overflow-x-auto">
            chmod +x run.sh<br />
            ./run.sh
          </div>
        </div>

        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <p class="text-sm font-bold text-slate-800">2. การรันด้วยคำสั่ง XeLaTeX ด้วยตนเอง</p>
          <div class="p-3 bg-slate-900 rounded-lg font-mono text-xs text-slate-100 overflow-x-auto">
            xelatex project.tex<br />
            xelatex project.tex<br />
            open project.pdf
          </div>
          <div class="text-xs text-amber-800 bg-amber-50 p-3 rounded-lg border border-amber-200">
            ⚠️ <strong>ทำไมต้องรัน XeLaTeX 2 ครั้ง?</strong> ครั้งแรกเป็นการสร้างไฟล์ .aux, .toc, .lof, .lot เพื่อเก็บข้อมูลตำแหน่งหน้าและหัวข้อ ส่วนรอบที่สองจะนำข้อมูลเหล่านั้นมาใส่ลงในสารบัญและสารบัญตารางอย่างถูกต้อง
          </div>
        </div>

        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <p class="text-sm font-bold text-slate-800">3. กรณีที่มีการเพิ่มหรือแก้ไขรายการบรรณานุกรม (BibTeX)</p>
          <div class="p-3 bg-slate-900 rounded-lg font-mono text-xs text-slate-100 overflow-x-auto">
            xelatex project.tex<br />
            bibtex project<br />
            xelatex project.tex<br />
            xelatex project.tex
          </div>
        </div>
      </div>

      <!-- Section 2: VS Code -->
      <div v-if="activeSection === 'vscode'" class="space-y-5">
        <h3 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <span class="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <span>การตั้งค่าใช้งานใน Visual Studio Code / Cursor</span>
        </h3>

        <ol class="list-decimal list-inside space-y-3 text-sm text-slate-700 leading-relaxed">
          <li class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <strong class="text-slate-900">ติดตั้งส่วนขยาย LaTeX Workshop</strong>: ค้นหาใน VS Code Marketplace แล้วกด Install
          </li>
          <li class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <strong class="text-slate-900">ตั้งค่า Recipe ให้เป็น XeLaTeX</strong>: เอกสารภาษาไทยต้องใช้ XeLaTeX (ไม่ใช่ pdfLaTeX)
          </li>
          <li class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <strong class="text-slate-900">คีย์ลัดการคอมไพล์</strong>:
            <ul class="list-disc list-inside mt-2 space-y-1 text-xs text-slate-600">
              <li><kbd class="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-800">Cmd + Option + B</kbd> (Mac) หรือ <kbd class="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-800">Ctrl + Alt + B</kbd> (Windows) เพื่อคอมไพล์</li>
              <li><kbd class="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-800">Cmd + Option + V</kbd> (Mac) หรือ <kbd class="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-800">Ctrl + Alt + V</kbd> (Windows) เพื่อเปิด PDF Preview ด้านข้าง</li>
            </ul>
          </li>
        </ol>
      </div>

      <!-- Section 3: Fonts -->
      <div v-if="activeSection === 'fonts'" class="space-y-5">
        <h3 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span>การติดตั้งฟอนต์มาตรฐาน TH Sarabun New</span>
        </h3>

        <p class="text-sm text-slate-600 leading-relaxed">
          เทมเพลตนี้กำหนดให้ใช้ฟอนต์ <strong class="text-slate-900">TH Sarabun New</strong> ขนาด 16pt ตามข้อกำหนดของบัณฑิตศึกษาและสาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 class="font-bold text-slate-900 text-sm">สำหรับ macOS</h4>
            <p class="text-xs text-slate-600">
              เปิดไฟล์ฟอนต์ในโฟลเดอร์ <code class="text-amber-700 bg-amber-50 px-1 rounded">Fonts/</code> ทั้งหมด (THSarabunNew.ttf, Bold, Italic) แล้วกด "Install Font" ในแอพ Font Book
            </p>
          </div>

          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 class="font-bold text-slate-900 text-sm">สำหรับ Windows</h4>
            <p class="text-xs text-slate-600">
              คลิกขวาที่ไฟล์ฟอนต์ในโฟลเดอร์ <code class="text-amber-700 bg-amber-50 px-1 rounded">Fonts/</code> แล้วเลือก "Install for all users"
            </p>
          </div>
        </div>
      </div>

      <!-- Section 4: Troubleshooting -->
      <div v-if="activeSection === 'troubleshoot'" class="space-y-5">
        <h3 class="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <span class="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span>วิธีแก้ปัญหาที่พบบ่อย (Troubleshooting)</span>
        </h3>

        <div class="space-y-4">
          <div class="p-4 rounded-xl bg-red-50/70 border border-red-200 space-y-1.5">
            <h4 class="font-bold text-red-700 text-sm">1. เกิดข้อผิดพลาด Font &quot;TH Sarabun New&quot; cannot be found</h4>
            <p class="text-xs text-slate-700 leading-relaxed">
              สาเหตุ: เครื่องยังไม่ได้ลงทะเบียนฟอนต์ในระบบ ให้ติดตั้งฟอนต์จากโฟลเดอร์ <code class="bg-white px-1 rounded border border-red-200">Fonts/</code> หรือใช้คำสั่งระบุ Path ใน <code class="bg-white px-1 rounded border border-red-200">RmutpThesis.cls</code>
            </p>
          </div>

          <div class="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
            <h4 class="font-bold text-amber-800 text-sm">2. เลขหน้าในสารบัญขึ้น ?? หรือไม่ตรง</h4>
            <p class="text-xs text-slate-700 leading-relaxed">
              สาเหตุ: มีการเปลี่ยนแปลงโครงสร้างหรือเพิ่มหน้าใหม่ ให้ทำการรัน <code class="bg-white px-1 rounded border border-amber-200">xelatex project.tex</code> ซ้ำอีกครั้งหนึ่งเสมอ
            </p>
          </div>

          <div class="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
            <h4 class="font-bold text-blue-800 text-sm">3. มีไฟล์ .aux หรือ .log ค้างจนคอมไพล์ไม่ผ่าน</h4>
            <p class="text-xs text-slate-700 leading-relaxed">
              วิธีแก้: ลบไฟล์ชั่วคราวออกด้วยคำสั่ง:
            </p>
            <div class="p-2.5 bg-slate-900 rounded-lg font-mono text-xs text-slate-100">
              rm -f project.{aux,log,out,toc,lof,lot,lol,fls,fdb_latexmk}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
