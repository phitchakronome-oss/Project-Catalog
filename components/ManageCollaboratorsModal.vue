<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { X, Plus, Loader2 } from 'lucide-vue-next'
import type { Sheet } from '~/model'

interface OwnerInfo {
  idacc: string
  name: string
  email: string
  profile_img?: string | null
  isCurrentUser: boolean
}

interface CollaboratorItem {
  id: string
  email: string
  idacc: string | null
  name: string
  profile_img?: string | null
  role: 'editor' | 'viewer'
  registered: boolean
  created_at?: string
}

const props = defineProps<{
  isOpen: boolean
  sheet: Sheet | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'updated'): void
}>()

const loading = ref(false)
const submitting = ref(false)
const updatingId = ref<string | null>(null)
const errorMessage = ref('')
const successMessage = ref('')

const inviteEmail = ref('')
const inviteRole = ref<'editor' | 'viewer'>('editor')

const owner = ref<OwnerInfo | null>(null)
const collaborators = ref<CollaboratorItem[]>([])

const totalMembersCount = computed(() => (owner.value ? 1 : 0) + collaborators.value.length)

const projectCode = computed(() => {
  const raw = String(props.sheet?.idsheet || 'CS01').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return `SCI-${raw.slice(0, 6)}`
})

const getInitials = (name?: string) => {
  const cleaned = String(name || '').trim()
  if (!cleaned) return 'US'
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return cleaned.slice(0, 2).toUpperCase()
}

const avatarPalette = [
  'bg-sky-50 text-sky-700 border border-sky-200/70',
  'bg-amber-50 text-amber-700 border border-amber-200/70',
  'bg-purple-50 text-purple-700 border border-purple-200/70',
  'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
]

const fetchCollaborators = async () => {
  if (!props.sheet?.idsheet) return
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await $fetch<{
      owner: OwnerInfo | null
      collaborators: CollaboratorItem[]
    }>(`/api/sheets/${props.sheet.idsheet}/collaborators`)
    owner.value = res.owner
    collaborators.value = res.collaborators || []
  } catch (err: any) {
    errorMessage.value = err?.data?.statusMessage || err?.message || 'ไม่สามารถโหลดรายชื่อผู้ร่วมโครงงานได้'
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.isOpen, props.sheet?.idsheet],
  ([open]) => {
    if (open && props.sheet?.idsheet) {
      inviteEmail.value = ''
      inviteRole.value = 'editor'
      errorMessage.value = ''
      successMessage.value = ''
      fetchCollaborators()
    }
  },
  { immediate: true }
)

const handleInvite = async () => {
  if (!props.sheet?.idsheet || submitting.value) return
  const email = inviteEmail.value.trim().toLowerCase()
  if (!email) {
    errorMessage.value = 'กรุณากรอกอีเมลผู้ร่วมงาน'
    return
  }

  submitting.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    const res = await $fetch<{ ok: boolean; emailSent: boolean }>(
      `/api/sheets/${props.sheet.idsheet}/collaborators`,
      {
        method: 'POST',
        body: { email, role: inviteRole.value }
      }
    )
    inviteEmail.value = ''
    successMessage.value = res.emailSent
      ? `ส่งคำเชิญไปยัง ${email} และแจ้งเตือนทางอีเมลเรียบร้อยแล้ว`
      : `เพิ่มสิทธิ์ให้ ${email} เรียบร้อยแล้ว`
    await fetchCollaborators()
    emit('updated')
  } catch (err: any) {
    errorMessage.value = err?.data?.statusMessage || err?.message || 'ส่งคำเชิญไม่สำเร็จ'
  } finally {
    submitting.value = false
  }
}

const handleRoleSelect = async (collab: CollaboratorItem, value: string) => {
  if (!props.sheet?.idsheet || updatingId.value) return
  errorMessage.value = ''
  successMessage.value = ''
  updatingId.value = collab.id

  try {
    if (value === 'remove') {
      await $fetch(`/api/sheets/${props.sheet.idsheet}/collaborators/${collab.id}`, {
        method: 'DELETE'
      })
      successMessage.value = `นำสิทธิ์ของ ${collab.email} ออกแล้ว`
    } else if (value === 'editor' || value === 'viewer') {
      await $fetch(`/api/sheets/${props.sheet.idsheet}/collaborators/${collab.id}`, {
        method: 'PATCH',
        body: { role: value }
      })
      successMessage.value = `อัปเดตสิทธิ์ของ ${collab.email} เรียบร้อยแล้ว`
    }
    await fetchCollaborators()
    emit('updated')
  } catch (err: any) {
    errorMessage.value = err?.data?.statusMessage || err?.message || 'อัปเดตสิทธิ์ไม่สำเร็จ'
  } finally {
    updatingId.value = null
  }
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen && sheet"
      @click="emit('close')"
      class="fixed inset-0 z-[130] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        @click.stop
        class="w-full max-w-xl bg-white rounded-[28px] shadow-2xl border border-slate-100 p-6 sm:p-7 space-y-5 max-h-[92vh] flex flex-col"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="font-heading text-lg sm:text-xl font-extrabold text-slate-900">
              จัดการสิทธิ์แก้ไขโครงงานผ่านอีเมล
            </h2>
            <p class="text-xs sm:text-[13px] text-slate-500 mt-1">
              เชิญผู้ร่วมโครงงานหรืออาจารย์ที่ปรึกษาผ่านอีเมล เพื่ออนุญาตให้แก้ไขข้อมูล
            </p>
          </div>
          <button
            type="button"
            @click="emit('close')"
            class="w-8 h-8 rounded-full border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 flex items-center justify-center transition shrink-0 cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Project Summary Card -->
        <div class="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="font-bold text-sm text-slate-900 truncate">
              {{ sheet.sheet_name }}
            </p>
            <p class="text-xs text-slate-500 mt-0.5 truncate">
              รหัสโครงงาน: {{ projectCode }} • {{ sheet.Major?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี' }}
            </p>
          </div>
          <span class="shrink-0 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold">
            เผยแพร่แล้ว
          </span>
        </div>

        <!-- Invite Form Row -->
        <form @submit.prevent="handleInvite" class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            v-model="inviteEmail"
            type="email"
            required
            placeholder="กรอกอีเมลผู้ร่วมงาน เช่น somchai@rmutp.ac.th"
            class="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-slate-900 text-slate-900 placeholder:text-slate-400 transition"
          />
          <div class="flex items-center gap-2">
            <select
              v-model="inviteRole"
              class="px-3 py-2.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 outline-none focus:border-slate-900 cursor-pointer"
            >
              <option value="editor">แก้ไขได้</option>
              <option value="viewer">ดูได้อย่างเดียว</option>
            </select>
            <button
              type="submit"
              :disabled="submitting"
              class="px-4 py-2.5 rounded-xl bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Loader2 v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
              <Plus v-else class="w-3.5 h-3.5" />
              <span>ส่งคำเชิญ</span>
            </button>
          </div>
        </form>

        <!-- Feedback Banners -->
        <p v-if="errorMessage" class="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
          {{ errorMessage }}
        </p>
        <p v-else-if="successMessage" class="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2">
          {{ successMessage }}
        </p>

        <!-- Collaborators List -->
        <div class="space-y-2.5 overflow-y-auto pr-1 flex-1 min-h-0">
          <p class="text-xs font-semibold text-slate-500">
            ผู้ที่มีสิทธิ์แก้ไขโครงงาน ({{ totalMembersCount }} คน)
          </p>

          <div v-if="loading" class="py-8 flex items-center justify-center text-slate-400 text-xs gap-2">
            <Loader2 class="w-4 h-4 animate-spin" />
            <span>กำลังโหลดรายชื่อ...</span>
          </div>

          <div v-else class="space-y-2.5">
            <!-- Owner Row -->
            <div
              v-if="owner"
              class="rounded-2xl border border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3 bg-white"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-full bg-[#0B1220] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {{ getInitials(owner.name) }}
                </div>
                <div class="min-w-0">
                  <p class="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {{ owner.name }}
                    <span v-if="owner.isCurrentUser" class="text-slate-500 font-semibold">(คุณ)</span>
                  </p>
                  <p class="text-[11px] text-slate-500 truncate">{{ owner.email || 'ไม่ระบุอีเมล' }}</p>
                </div>
              </div>
              <span class="shrink-0 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                เจ้าของโครงงาน
              </span>
            </div>

            <!-- Invited Collaborators -->
            <div
              v-for="(collab, idx) in collaborators"
              :key="collab.id"
              class="rounded-2xl border border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3 bg-white"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div
                  :class="[
                    'w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0',
                    avatarPalette[idx % avatarPalette.length]
                  ]"
                >
                  {{ getInitials(collab.name) }}
                </div>
                <div class="min-w-0">
                  <p class="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {{ collab.name }}
                    <span
                      v-if="!collab.registered"
                      class="ml-1 text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded"
                    >
                      รอสมัครใช้งาน
                    </span>
                  </p>
                  <p class="text-[11px] text-slate-500 truncate">{{ collab.email }}</p>
                </div>
              </div>

              <select
                :value="collab.role"
                :disabled="updatingId === collab.id"
                @change="handleRoleSelect(collab, ($event.target as HTMLSelectElement).value)"
                class="shrink-0 px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold outline-none cursor-pointer disabled:opacity-50"
              >
                <option value="editor">แก้ไขได้</option>
                <option value="viewer">ดูได้อย่างเดียว</option>
                <option value="remove">นำสิทธิ์ออก</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <span class="text-[11px] text-slate-400">
            ผู้ที่ได้รับเชิญจะได้รับอีเมลแจ้งเตือน
          </span>
          <button
            type="button"
            @click="emit('close')"
            class="px-5 py-2.5 rounded-xl bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
