<script setup lang="ts">
import { computed } from 'vue'
import ProjectPortraitCard from '~/components/ProjectPortraitCard.vue'
import { useLanguage } from '~/composables/useLanguage'
import type { Sheet } from '~/model'

const { currentLang } = useLanguage()

const props = defineProps<{
  projects: Sheet[]
  loading: boolean
}>()

// Sort strictly by favCount (hearts/likes) descending, take Top 10
const topTenProjects = computed<Sheet[]>(() => {
  return [...(props.projects || [])]
    .sort((a, b) => (b.favCount || 0) - (a.favCount || 0))
    .slice(0, 10)
})
</script>

<template>
  <section class="max-w-7xl mx-auto px-6 pt-10 pb-6 sm:pt-12 sm:pb-8">
    <!-- Section Header -->
    <div class="mb-6 sm:mb-8">
      <div class="flex items-center gap-2.5">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-md bg-red-600 text-white font-extrabold text-[11px] tracking-wider uppercase shadow-xs">
          TOP 10
        </span>
        <h2 class="font-heading text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {{ currentLang === 'en' ? 'Top 10 Popular Projects' : '10 อันดับโครงงานยอดนิยม' }}
        </h2>
      </div>
      <p class="text-slate-500 text-xs sm:text-sm mt-1">
        {{
          currentLang === 'en'
            ? 'Ranked by total heart likes from students and visitors.'
            : 'จัดอันดับ 10 โครงงานที่มีผู้กดถูกใจมากที่สุดในคณะวิทยาศาสตร์และเทคโนโลยี'
        }}
      </p>
    </div>

    <!-- Loading Skeleton -->
    <div
      v-if="loading"
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-8"
    >
      <div
        v-for="n in 10"
        :key="`top10-skel-${n}`"
        class="pl-7 sm:pl-9 animate-pulse"
      >
        <div class="aspect-[3/4.2] rounded-2xl sm:rounded-3xl bg-slate-200/80 mb-2.5" />
        <div class="h-3.5 bg-slate-200/80 rounded w-4/5 mb-1.5" />
        <div class="h-3 bg-slate-200/60 rounded w-1/2" />
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="topTenProjects.length === 0"
      class="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500"
    >
      {{ currentLang === 'en' ? 'No ranked projects available yet' : 'ยังไม่มีข้อมูลการจัดอันดับโครงงาน' }}
    </div>

    <!-- Top 10 Ranked Grid -->
    <div
      v-else
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 sm:gap-x-5 gap-y-8"
    >
      <div
        v-for="(project, idx) in topTenProjects"
        :key="project.idsheet"
        class="relative pl-7 sm:pl-9 group"
      >
        <!-- Large Rank Number behind left edge of card -->
        <span
          aria-hidden="true"
          :class="[
            'pointer-events-none select-none font-heading font-black leading-none absolute left-0 top-1/2 -translate-y-[58%] z-0 tracking-tighter transition-transform duration-300 group-hover:scale-105',
            idx + 1 === 10 ? 'text-[54px] sm:text-[64px] -left-1' : 'text-[68px] sm:text-[82px]',
            idx === 0
              ? 'rank-outline-red'
              : 'rank-outline-slate'
          ]"
        >
          {{ idx + 1 }}
        </span>

        <!-- Card Wrapper -->
        <div class="relative z-10">
          <ProjectPortraitCard
            :sheet="project"
            :index="idx"
            :rank="idx + 1"
            :show-likes-badge="true"
            poster-color="amber"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rank-outline-red {
  color: rgba(220, 38, 38, 0.14);
  -webkit-text-stroke: 2px #dc2626;
}

.rank-outline-slate {
  color: rgba(148, 163, 184, 0.14);
  -webkit-text-stroke: 2px #475569;
}
</style>
