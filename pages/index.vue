<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { sheetService } from '~/services'
import type { Sheet } from '~/model'

// ================= HERO STATS & SHOWCASE STATE =================
const projectCount = ref<number>(0)
const professorCount = ref<number>(0)
const studentCount = ref<number>(0)

const popularProjects = ref<Sheet[]>([])
const newUpdates = ref<Sheet[]>([])
const loadingProjects = ref<boolean>(true)

const animateCounter = (refVal: { value: number }, target: number, duration = 800) => {
  if (target <= 0) {
    refVal.value = 0
    return
  }
  const startTime = performance.now()
  const step = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)
    refVal.value = Math.floor(ease * target)
    if (progress < 1) {
      requestAnimationFrame(step)
    } else {
      refVal.value = target
    }
  }
  requestAnimationFrame(step)
}

const fetchHeroStats = async () => {
  try {
    const stats = await $fetch<{ projectCount: number; professorCount: number; studentCount: number }>('/api/stats')
    animateCounter(projectCount, stats.projectCount ?? 0)
    animateCounter(professorCount, stats.professorCount ?? 0)
    animateCounter(studentCount, stats.studentCount ?? 0)
  } catch (err) {
    console.error('Error fetching hero stats:', err)
  }
}

const fetchHomeProjects = async () => {
  loadingProjects.value = true
  try {
    const rawSheets = await sheetService.getRecommended(100)

    // New Updates: chronological newest projects first
    newUpdates.value = rawSheets

    // Most Popular: ranked primarily by like/heart count descending, then recency
    popularProjects.value = [...rawSheets]
      .sort((a, b) => (b.favCount || 0) - (a.favCount || 0))
  } catch (err) {
    console.error('Error fetching home showcase projects:', err)
  } finally {
    loadingProjects.value = false
  }
}

onMounted(() => {
  fetchHeroStats()
  fetchHomeProjects()
})

useHead({
  title: 'Science and Technology — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-[#FAFAF9] min-h-screen font-sans text-slate-900">
    <!-- 1. Hero Section (Video, Search, Autocomplete, Quick Tags, Stats) -->
    <HomeHeroSection
      :project-count="projectCount"
      :professor-count="professorCount"
      :student-count="studentCount"
    />

    <!-- 2. Top 10 Popular Projects (จัดอันดับตามจำนวนกดหัวใจ) -->
    <HomeTopTenRankingSection
      :projects="popularProjects"
      :loading="loadingProjects"
    />

    <!-- 3. New Updates (โครงงานใหม่) -->
    <HomeNewUpdatesSection
      :projects="newUpdates"
      :loading="loadingProjects"
    />

    <!-- 3. Most Popular (โครงงานแนะนำ) -->
    <HomePopularProjectsSection
      :projects="popularProjects"
      :loading="loadingProjects"
    />

    <!-- 4 & 5. Quick Access Cards + About Faculty Banner -->
    <HomeQuickAccessAndBanner
      :project-count="projectCount"
      :professor-count="professorCount"
    />
  </div>
</template>
