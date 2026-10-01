<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Subject, Major } from '~/types'

interface FormProf {
  id: number | string
  name: string
}

const fileInputRef = ref<HTMLInputElement | null>(null)

const subjects = ref<Subject[]>([])
const professors = ref<FormProf[]>([])
const majors = ref<Major[]>([])
const selectedFile = ref<File | null>(null)
const isUploading = ref<boolean>(false)
const uploadStatus = ref<'success' | 'error' | null>(null)
const errorMsg = ref<string>('')

const formData = ref({
  sheet_name: '',
  description: '',
  idsubject: '',
  idprofessor: '',
  idmajor: ''
})

const fetchData = async () => {
  try {
    const [{ data: subData }, { data: majData }] = await Promise.all([
      supabase.from('Subject').select('*').order('subject_name'),
      supabase.from('Major').select('*').order('major_name')
    ])
    subjects.value = (subData as Subject[]) || []
    majors.value = (majData as Major[]) || []
  } catch (err) {
    console.error('Fetch error:', err)
  }
}

onMounted(() => {
  if (import.meta.client) {
    const idacc = sessionStorage.getItem('idacc')
    if (!idacc) {
      navigateTo('/login')
    } else {
      fetchData()
    }
  }
})

watch(
  () => formData.value.idsubject,
  async (newSub) => {
    if (!newSub) {
      professors.value = []
      formData.value.idprofessor = ''
      return
    }

    try {
      const { data, error } = await supabase
        .from('professor_subject')
        .select(`idprofessor, Professor ( name, surname )`)
        .eq('idsubject', newSub)

      if (error) {
        console.error('fetch professors error:', error)
        return
      }

      const formatted =
        data?.map((p: any) => ({
          id: p.idprofessor,
          name: p.Professor
            ? `${p.Professor.name} ${p.Professor.surname}`
            : 'ไม่ระบุชื่อ'
        })) || []
      professors.value = formatted
    } catch (err) {
      console.error(err)
    }
  }
)

const onFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0]
    uploadStatus.value = null
  }
}

const handleUpload = async () => {
  uploadStatus.value = null
  errorMsg.value = ''

  if (!import.meta.client) return
  const idacc = sessionStorage.getItem('idacc')

  if (!idacc) {
    errorMsg.value = 'Session หมดอายุ กรุณาล็อกอินใหม่'
    uploadStatus.value = 'error'
    return
  }

  if (!selectedFile.value) {
    errorMsg.value = 'กรุณาเลือกไฟล์ PDF'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.sheet_name.trim()) {
    errorMsg.value = 'กรุณากรอกชื่อชีทสรุป'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.idmajor) {
    errorMsg.value = 'กรุณาเลือกคณะ/สาขา'
    uploadStatus.value = 'error'
    return
  }
  if (!formData.value.idsubject) {
    errorMsg.value = 'กรุณาเลือกวิชา'
    uploadStatus.value = 'error'
    return
  }

  isUploading.value = true

  try {
    // 1. Upload ไฟล์ขึ้น Storage
    const fileExt = selectedFile.value.name.split('.').pop()
    const safeFileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`

    const { error: storageError } = await supabase.storage
      .from('sheets')
      .upload(safeFileName, selectedFile.value, { upsert: false })

    if (storageError) {
      throw new Error(`อัปโหลดไฟล์ไม่สำเร็จ: ${storageError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('sheets')
      .getPublicUrl(safeFileName)

    // 2. Insert ข้อมูลลง DB
    const insertPayload = {
      sheet_name: formData.value.sheet_name.trim(),
      description: formData.value.description.trim() || null,
      file_path: safeFileName,
      file_url: urlData.publicUrl,
      idsubject: formData.value.idsubject,
      idprofessor: formData.value.idprofessor || null,
      idmajor: formData.value.idmajor,
      idacc: idacc
    }

    const { error: dbError } = await supabase
      .from('Sheet')
      .insert([insertPayload])

    if (dbError) {
      // Rollback file upload
      await supabase.storage.from('sheets').remove([safeFileName])
      throw new Error(`บันทึกข้อมูลไม่สำเร็จ: ${dbError.message}`)
    }

    uploadStatus.value = 'success'

    setTimeout(() => {
      navigateTo('/Allearn_profile')
    }, 1500)
  } catch (err: any) {
    console.error('Upload error:', err)
    errorMsg.value = err.message || 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
    uploadStatus.value = 'error'
  } finally {
    isUploading.value = false
  }
}

useHead({
  title: 'อัปโหลดชีทสรุป — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen bg-white text-black font-sans">
    <Navbar />
    <main class="max-w-5xl mx-auto pt-32 px-6 pb-20">
      <h1 class="text-4xl font-black mb-10 italic uppercase tracking-tighter">
        อัปโหลดชีทสรุป<span class="text-yellow-500">.</span>
      </h1>

      <!-- Status Messages -->
      <div
        v-if="uploadStatus === 'success'"
        class="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3"
      >
        <span class="text-2xl">✅</span>
        <div>
          <p class="font-bold text-green-700">อัปโหลดสำเร็จ!</p>
          <p class="text-sm text-green-600">กำลังพาไปยังหน้าโปรไฟล์ของคุณ...</p>
        </div>
      </div>

      <div
        v-if="uploadStatus === 'error'"
        class="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3"
      >
        <span class="text-2xl">❌</span>
        <div>
          <p class="font-bold text-red-700">เกิดข้อผิดพลาด</p>
          <p class="text-sm text-red-600">{{ errorMsg }}</p>
        </div>
      </div>

      <div class="bg-[#FFF9E5] rounded-[3rem] shadow-2xl p-10 flex flex-col md:flex-row gap-10 border-8 border-white">
        <!-- File Upload Area -->
        <div class="md:w-1/3">
          <div
            @click="!isUploading && fileInputRef?.click()"
            :class="[
              'w-full aspect-[3/4] bg-white border-4 border-dashed rounded-[2rem] flex flex-col items-center justify-center transition-all',
              isUploading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400',
              selectedFile ? 'border-green-400' : 'border-slate-300'
            ]"
          >
            <input
              ref="fileInputRef"
              type="file"
              class="hidden"
              accept=".pdf"
              @change="onFileSelected"
            />
            <div class="text-6xl mb-4">
              {{ selectedFile ? '✅' : '📄' }}
            </div>
            <p class="text-[10px] text-slate-500 font-bold text-center px-4 break-all">
              {{ selectedFile ? selectedFile.name : 'คลิกเลือกไฟล์ PDF' }}
            </p>
            <p v-if="selectedFile" class="text-[9px] text-slate-400 mt-1">
              {{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB
            </p>
          </div>
        </div>

        <!-- Form -->
        <div class="flex-1 space-y-4">
          <input
            v-model="formData.sheet_name"
            type="text"
            placeholder="ชื่อชีทสรุป..."
            class="w-full bg-blue-600 text-white p-5 rounded-2xl font-bold outline-none shadow-lg placeholder-blue-300"
            :disabled="isUploading"
          />

          <div class="grid grid-cols-1 gap-4">
            <!-- คณะ/สาขา -->
            <select
              v-model="formData.idmajor"
              class="p-4 rounded-xl bg-green-500 text-white font-bold outline-none"
              :disabled="isUploading"
            >
              <option value="">เลือกคณะ/สาขา (จำเป็น)</option>
              <option
                v-for="m in majors"
                :key="m.idmajor"
                :value="m.idmajor"
                class="text-black"
              >
                {{ m.major_name }}
              </option>
            </select>

            <div class="flex gap-4">
              <!-- วิชา -->
              <select
                v-model="formData.idsubject"
                class="flex-1 p-4 rounded-xl bg-blue-400 text-white font-bold outline-none"
                :disabled="isUploading"
              >
                <option value="">เลือกวิชา</option>
                <option
                  v-for="s in subjects"
                  :key="s.idsubject"
                  :value="s.idsubject"
                  class="text-black"
                >
                  {{ s.subject_name }}
                </option>
              </select>

              <!-- อาจารย์ -->
              <select
                v-model="formData.idprofessor"
                class="flex-1 p-4 rounded-xl bg-red-400 text-white font-bold outline-none disabled:opacity-60"
                :disabled="!professors.length || isUploading"
              >
                <option value="">เลือกอาจารย์</option>
                <option
                  v-for="p in professors"
                  :key="p.id"
                  :value="p.id"
                  class="text-black"
                >
                  {{ p.name }}
                </option>
              </select>
            </div>
          </div>

          <textarea
            v-model="formData.description"
            placeholder="รายละเอียด..."
            class="w-full p-5 rounded-2xl bg-white border-2 border-slate-200 h-24 outline-none text-black resize-none"
            :disabled="isUploading"
          />

          <button
            type="button"
            @click="handleUpload"
            :disabled="isUploading || uploadStatus === 'success'"
            :class="[
              'w-full py-4 text-white font-black rounded-2xl shadow-xl transition-all',
              isUploading ? 'bg-slate-400 cursor-not-allowed' : '',
              uploadStatus === 'success' ? 'bg-green-500 cursor-not-allowed' : '',
              !isUploading && uploadStatus !== 'success' ? 'bg-yellow-400 hover:bg-black' : ''
            ]"
          >
            <span v-if="isUploading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              กำลังอัปโหลด...
            </span>
            <span v-else-if="uploadStatus === 'success'">
              ✅ สำเร็จแล้ว!
            </span>
            <span v-else>
              UPLOAD NOW
            </span>
          </button>
        </div>
      </div>
    </main>
  </div>
</template>
