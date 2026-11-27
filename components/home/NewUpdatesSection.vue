<script setup lang="ts">
import { useLanguage } from '~/composables/useLanguage'
import type { Sheet } from '~/model'

const { currentLang } = useLanguage()

defineProps<{
  projects: Sheet[]
  loading: boolean
}>()
</script>

<template>
  <HomeProjectCarouselSection
    :title="currentLang === 'en' ? 'New Projects' : 'โครงงานใหม่'"
    :subtitle="currentLang === 'en' ? 'Newly published student projects and research posters.' : 'เล่มโครงงานและโปสเตอร์วิจัยออกใหม่ ลองอ่านกันหรือยัง?'"
    :empty-text="currentLang === 'en' ? 'No new projects available yet' : 'ยังไม่มีรายการโครงงานใหม่'"
    :projects="projects"
    :loading="loading"
    poster-color="amber"
  />
</template>
