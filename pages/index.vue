<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '~/composables/useSupabase'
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
    const [sheetsRes, profRes, accRes] = await Promise.all([
      supabase.from('Sheet').select('*', { count: 'exact', head: true }),
      supabase.from('Professor').select('*', { count: 'exact', head: true }),
      supabase.from('Account').select('*', { count: 'exact', head: true })
    ])

    animateCounter(projectCount, sheetsRes.count ?? 0)
    animateCounter(professorCount, profRes.count ?? 0)
    animateCounter(studentCount, accRes.count ?? 0)
  } catch (err) {
    console.error('Error fetching hero stats:', err)
  }
}

const fetchHomeProjects = async () => {
  loadingProjects.value = true
  try {
    const [sheetsRes, favRes, commentRes] = await Promise.all([
      supabase
        .from('Sheet')
        .select('*, Account(name, surname), Subject(subject_name), Professor(name, surname), Major(major_name)')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('favsheet').select('idsheet'),
      supabase.from('comment').select('idsheet')
    ])

    const rawSheets = (sheetsRes.data as unknown as Sheet[]) || []

    const favMap = new Map<string, number>()
    ;(favRes.data || []).forEach((row: any) => {
      const key = String(row.idsheet || '')
      if (key) favMap.set(key, (favMap.get(key) || 0) + 1)
    })

    const commentMap = new Map<string, number>()
    ;(commentRes.data || []).forEach((row: any) => {
      const key = String(row.idsheet || '')
      if (key) commentMap.set(key, (commentMap.get(key) || 0) + 1)
    })

    const enriched = rawSheets.map((s) => {
      const id = String(s.idsheet || '')
      const favs = favMap.get(id) || 0
      const comments = commentMap.get(id) || 0
      return {
        ...s,
        favCount: favs,
        _commentCount: comments
      }
    })

    // New Updates: chronological newest projects first (top 12)
    newUpdates.value = enriched.slice(0, 12).map(({ _commentCount, ...rest }) => rest)

    // Most Popular: ranked primarily by like/heart count descending, then comments
    popularProjects.value = [...enriched]
      .sort((a, b) => {
        if ((b.favCount || 0) !== (a.favCount || 0)) {
          return (b.favCount || 0) - (a.favCount || 0)
        }
        return (b._commentCount || 0) - (a._commentCount || 0)
      })
      .slice(0, 12)
      .map(({ _commentCount, ...rest }) => rest)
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

    <!-- 2. Most Popular Carousel -->
    <HomePopularProjectsSection
      :projects="popularProjects"
      :loading="loadingProjects"
    />

    <!-- 3. New Updates Carousel -->
    <HomeNewUpdatesSection
      :projects="newUpdates"
      :loading="loadingProjects"
    />

    <!-- 4 & 5. Quick Access Cards + About Faculty Banner -->
    <HomeQuickAccessAndBanner
      :project-count="projectCount"
      :professor-count="professorCount"
    />
  </div>
</template>
