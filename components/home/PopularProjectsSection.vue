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
    :title="currentLang === 'en' ? 'Recommended Projects' : 'โครงงานแนะนำ'"
    :subtitle="currentLang === 'en' ? 'Popular student projects and posters from Faculty of Science and Technology.' : 'ผลงานโครงงานและโปสเตอร์ยอดนิยมจากนักศึกษาคณะวิทยาศาสตร์และเทคโนโลยี'"
    :empty-text="currentLang === 'en' ? 'No recommended projects available yet' : 'ยังไม่มีรายการโครงงานแนะนำ'"
    :projects="projects"
    :loading="loading"
    poster-color="purple"
  />
</template>
