<script setup lang="ts">
import { useLanguage } from '~/composables/useLanguage'

const { currentLang, toggleLanguage, t } = useLanguage()
</script>

<template>
  <button
    type="button"
    @click="toggleLanguage"
    class="px-3.5 py-1.5 rounded-full text-xs font-black uppercase bg-amber-500 hover:bg-amber-600 text-white transition-all shadow-md active:scale-95 cursor-pointer"
    :title="t('nav.switchLang')"
  >
    {{ currentLang === 'th' ? 'EN 🇬🇧' : 'TH 🇹🇭' }}
  </button>
</template>
