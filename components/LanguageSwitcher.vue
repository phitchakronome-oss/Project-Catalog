<script setup lang="ts">
import { ref } from 'vue'

const currentLocale = ref<'th' | 'en'>('th')

const switchLanguage = () => {
  currentLocale.value = currentLocale.value === 'th' ? 'en' : 'th'
}
</script>

<template>
  <button
    type="button"
    @click="switchLanguage"
    class="px-4 py-2 rounded-full text-xs font-black uppercase bg-yellow-400 text-slate-900 hover:bg-yellow-300 transition-all shadow-md active:scale-95"
  >
    {{ currentLocale === 'th' ? 'TH 🇹🇭' : 'EN 🇬🇧' }}
  </button>
</template>
