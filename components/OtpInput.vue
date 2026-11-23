<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string
    email: string
    resendIn?: number
    loading?: boolean
    submitLabel?: string
  }>(),
  {
    resendIn: 60,
    loading: false,
    submitLabel: 'ยืนยันรหัส 6 หลัก'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: []
  resend: []
  changeEmail: []
}>()

const countdown = ref(props.resendIn)
let timer: ReturnType<typeof setInterval> | null = null

const startCountdown = (seconds = 60) => {
  if (timer) clearInterval(timer)
  countdown.value = seconds
  timer = setInterval(() => {
    if (countdown.value <= 1) {
      countdown.value = 0
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    } else {
      countdown.value--
    }
  }, 1000)
}

onMounted(() => startCountdown(props.resendIn))
onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const handleInput = (e: Event) => {
  const raw = (e.target as HTMLInputElement).value
  const digits = raw.replace(/\D/g, '').slice(0, 6)
  emit('update:modelValue', digits)
}

const handleResend = () => {
  if (countdown.value > 0 || props.loading) return
  emit('resend')
  startCountdown(60)
}
</script>

<template>
  <form @submit.prevent="emit('submit')" class="space-y-4">
    <div class="p-3.5 bg-purple-50 border border-purple-200 rounded-2xl text-xs text-slate-700 flex items-center justify-between gap-2">
      <div>
        ส่งรหัสยืนยันไปที่ <strong class="text-[#582C83]">{{ email }}</strong>
      </div>
      <button
        type="button"
        @click="emit('changeEmail')"
        class="text-[#582C83] hover:text-amber-600 font-extrabold shrink-0 hover:underline cursor-pointer"
      >
        เปลี่ยนอีเมล
      </button>
    </div>

    <div>
      <label class="block text-xs font-bold text-slate-700 mb-1.5 ml-1">
        รหัสยืนยัน 6 หลัก (OTP)
      </label>
      <input
        :value="modelValue"
        @input="handleInput"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="6"
        required
        placeholder="000000"
        class="w-full px-4 py-3.5 text-center font-mono text-2xl tracking-[0.5em] font-black bg-purple-50/50 focus:bg-white border border-purple-200 rounded-xl outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 text-[#582C83] placeholder:text-purple-300 transition"
      />
      <p class="text-[11px] text-slate-500 mt-1.5 ml-1">
        รหัสมีอายุ 10 นาที หากไม่พบในกล่องขาเข้า กรุณาตรวจสอบโฟลเดอร์ Spam / จดหมายขยะ
      </p>
    </div>

    <button
      type="submit"
      :disabled="loading || modelValue.length !== 6"
      class="w-full bg-gradient-to-r from-[#582C83] via-purple-700 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white hover:text-slate-950 font-extrabold py-3.5 rounded-xl transition text-sm shadow-[0_8px_22px_rgba(88,44,131,0.3)] active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
    >
      <span v-if="loading" class="animate-spin text-base">⏳</span>
      <span>{{ loading ? 'กำลังตรวจสอบ...' : submitLabel }}</span>
    </button>

    <div class="text-center">
      <button
        type="button"
        :disabled="countdown > 0 || loading"
        @click="handleResend"
        class="text-xs font-bold text-[#582C83] hover:text-amber-600 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
      >
        {{ countdown > 0 ? `ส่งรหัสอีกครั้งได้ใน ${countdown} วินาที` : 'ส่งรหัสยืนยันอีกครั้ง' }}
      </button>
    </div>
  </form>
</template>
