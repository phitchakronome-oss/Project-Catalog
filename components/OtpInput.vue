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
    <div class="p-3.5 bg-purple-950/60 border border-purple-500/35 rounded-2xl text-xs text-purple-200 flex items-center justify-between gap-2">
      <div>
        ส่งรหัสยืนยันไปที่ <strong class="text-amber-300">{{ email }}</strong>
      </div>
      <button
        type="button"
        @click="emit('changeEmail')"
        class="text-amber-400 hover:text-amber-300 font-extrabold shrink-0 hover:underline cursor-pointer"
      >
        เปลี่ยนอีเมล
      </button>
    </div>

    <div>
      <label class="block text-xs font-bold text-purple-200 mb-1.5 ml-1">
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
        class="w-full px-4 py-3.5 text-center font-mono text-2xl tracking-[0.5em] font-black bg-[#090414]/90 border border-purple-500/40 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 text-amber-300 placeholder:text-purple-400/30 transition"
      />
      <p class="text-[11px] text-purple-300/70 mt-1.5 ml-1">
        รหัสมีอายุ 10 นาที หากไม่พบในกล่องขาเข้า กรุณาตรวจสอบโฟลเดอร์ Spam / จดหมายขยะ
      </p>
    </div>

    <button
      type="submit"
      :disabled="loading || modelValue.length !== 6"
      class="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-slate-950 font-extrabold py-3.5 rounded-xl transition text-sm shadow-[0_0_24px_rgba(245,158,11,0.4)] active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
    >
      <span v-if="loading" class="animate-spin text-base">⏳</span>
      <span>{{ loading ? 'กำลังตรวจสอบ...' : submitLabel }}</span>
    </button>

    <div class="text-center">
      <button
        type="button"
        :disabled="countdown > 0 || loading"
        @click="handleResend"
        class="text-xs font-bold text-amber-400 hover:text-amber-300 disabled:text-purple-300/50 disabled:cursor-not-allowed cursor-pointer"
      >
        {{ countdown > 0 ? `ส่งรหัสอีกครั้งได้ใน ${countdown} วินาที` : 'ส่งรหัสยืนยันอีกครั้ง' }}
      </button>
    </div>
  </form>
</template>
