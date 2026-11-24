<script setup lang="ts">
import type { Sheet } from '~/model'

defineProps<{
  projects: Sheet[]
  loading: boolean
}>()
</script>

<template>
  <HomeProjectCarouselSection
    title="โครงงานใหม่"
    subtitle="เล่มโครงงานและโปสเตอร์วิจัยออกใหม่ ลองอ่านกันหรือยัง?"
    empty-text="ยังไม่มีรายการโครงงานใหม่"
    :projects="projects"
    :loading="loading"
    poster-color="amber"
  />
</template>
