<script setup lang="ts">
import type { Sheet } from '~/model'

defineProps<{
  projects: Sheet[]
  loading: boolean
}>()
</script>

<template>
  <HomeProjectCarouselSection
    title="โครงงานแนะนำ"
    subtitle="ผลงานโครงงานและโปสเตอร์ยอดนิยมจากนักศึกษาคณะวิทยาศาสตร์และเทคโนโลยี"
    empty-text="ยังไม่มีรายการโครงงานแนะนำ"
    :projects="projects"
    :loading="loading"
    poster-color="purple"
  />
</template>
