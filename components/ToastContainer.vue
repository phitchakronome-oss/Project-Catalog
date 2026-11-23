<script setup lang="ts">
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-vue-next'

const { toasts, remove } = useToast()
</script>

<template>
  <div class="fixed top-[76px] right-4 z-[200] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-8 opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-8 opacity-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="[
          'pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-xl text-xs font-bold',
          toast.type === 'success'
            ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200 shadow-emerald-500/10'
            : toast.type === 'error'
              ? 'bg-rose-950/90 border-rose-400/50 text-rose-200 shadow-rose-500/10'
              : 'bg-[#120924]/95 border-amber-400/50 text-amber-100 shadow-amber-500/10'
        ]"
      >
        <CheckCircle2 v-if="toast.type === 'success'" class="w-4 h-4 text-emerald-400 shrink-0" />
        <AlertCircle v-else-if="toast.type === 'error'" class="w-4 h-4 text-rose-400 shrink-0" />
        <Info v-else class="w-4 h-4 text-amber-400 shrink-0" />
        <span class="flex-1 leading-snug">{{ toast.message }}</span>
        <button
          type="button"
          @click="remove(toast.id)"
          class="text-slate-400 hover:text-white p-0.5 cursor-pointer"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
