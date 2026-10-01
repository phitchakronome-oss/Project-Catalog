<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Account } from '~/types'

const props = defineProps<{
  user: Account | null
  idAcc: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save'): void
}>()

const name = ref(props.user?.name || '')
const surname = ref(props.user?.surname || '')
const selectedFile = ref<File | null>(null)
const previewUrl = ref<string | null>(props.user?.profile_img || null)
const saving = ref(false)
const errorMsg = ref('')

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    selectedFile.value = file
    previewUrl.value = URL.createObjectURL(file)
  }
}

const handleSave = async () => {
  if (!name.value.trim() || !surname.value.trim()) {
    errorMsg.value = 'กรุณากรอกชื่อและนามสกุล'
    return
  }

  saving.value = true
  errorMsg.value = ''

  try {
    let imageUrl = props.user?.profile_img || null

    if (selectedFile.value) {
      const fileExt = selectedFile.value.name.split('.').pop()
      const fileName = `${props.idAcc}_${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('profile')
        .upload(fileName, selectedFile.value, { upsert: true })

      if (uploadError) {
        throw new Error(`อัปโหลดรูปไม่สำเร็จ: ${uploadError.message}`)
      }

      const { data: urlData } = supabase.storage
        .from('profile')
        .getPublicUrl(fileName)

      imageUrl = urlData.publicUrl
      sessionStorage.setItem('profile_img', imageUrl)
    }

    const { error: updateError } = await supabase
      .from('Account')
      .update({
        name: name.value.trim(),
        surname: surname.value.trim(),
        profile_img: imageUrl
      })
      .eq('idacc', props.idAcc)

    if (updateError) {
      throw updateError
    }

    emit('save')
    emit('close')
  } catch (err: any) {
    console.error(err)
    errorMsg.value = err.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <div class="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-xl font-black text-slate-800">แก้ไขข้อมูลส่วนตัว</h3>
        <button
          type="button"
          @click="emit('close')"
          class="text-slate-400 hover:text-slate-600 font-bold text-lg"
        >
          ✕
        </button>
      </div>

      <div v-if="errorMsg" class="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
        {{ errorMsg }}
      </div>

      <div class="space-y-4">
        <!-- Avatar Preview & Input -->
        <div class="flex flex-col items-center gap-3">
          <div class="w-24 h-24 rounded-full overflow-hidden border-4 border-yellow-400 shadow-md">
            <img
              :src="previewUrl || '/images/Exprofile.png'"
              alt="avatar"
              class="w-full h-full object-cover"
            />
          </div>
          <label class="cursor-pointer text-xs font-bold text-blue-600 hover:underline">
            <span>เปลี่ยนรูปโปรไฟล์</span>
            <input type="file" accept="image/*" class="hidden" @change="handleFileChange" />
          </label>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-500 mb-1">ชื่อ</label>
          <input
            v-model="name"
            type="text"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 text-sm font-medium"
            placeholder="ชื่อ"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-500 mb-1">นามสกุล</label>
          <input
            v-model="surname"
            type="text"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-yellow-400 text-sm font-medium"
            placeholder="นามสกุล"
          />
        </div>
      </div>

      <div class="mt-8 flex gap-3">
        <button
          type="button"
          @click="emit('close')"
          class="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          :disabled="saving"
          @click="handleSave"
          class="flex-1 py-2.5 rounded-xl bg-yellow-400 text-slate-900 font-black text-sm hover:bg-yellow-500 disabled:opacity-50"
        >
          {{ saving ? 'กำลังบันทึก...' : 'บันทึก' }}
        </button>
      </div>
    </div>
  </div>
</template>
