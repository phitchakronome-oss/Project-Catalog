<script setup lang="ts">
import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Upload, ArrowRight, ExternalLink } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

defineProps<{
  projectCount?: number
  professorCount?: number
}>()

const { t, currentLang } = useLanguage()
const bannerRef = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!import.meta.client) return
  gsap.registerPlugin(ScrollTrigger)

  if (bannerRef.value) {
    gsap.fromTo(
      bannerRef.value,
      { opacity: 0, y: 32, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: bannerRef.value,
          start: 'top 86%',
          once: true
        }
      }
    )
  }
})
</script>

<template>
  <div>
    <!-- ================= 5. ABOUT FACULTY BANNER ================= -->
    <section class="py-10 sm:py-12 px-6 max-w-7xl mx-auto pb-20">
      <div ref="bannerRef" class="relative bg-gradient-to-br from-[#582C83] via-[#4B2373] to-[#361757] text-white rounded-3xl p-8 sm:p-12 shadow-lg flex flex-col md:flex-row gap-10 items-center overflow-hidden">
        <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />

        <div class="md:w-1/2 space-y-4 relative z-10">
          <div class="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white/90 text-xs font-medium px-3 py-1 rounded-full backdrop-blur-sm">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>{{ currentLang === 'en' ? 'Student Project Archive & Repository' : 'ระบบจัดเก็บโครงงานและผลงานนักศึกษา' }}</span>
          </div>
          <h2 class="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
            {{ currentLang === 'en' ? 'Faculty of Science & Technology' : 'คณะวิทยาศาสตร์และเทคโนโลยี' }} <br />
            <span class="text-amber-400">{{ currentLang === 'en' ? 'Rajamangala University of Technology Phra Nakhon' : 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร' }}</span>
          </h2>
          <p class="text-purple-100/90 text-xs sm:text-sm leading-relaxed">
            {{ t('home.banner.desc') }}
          </p>
          <div class="pt-2 flex flex-wrap items-center gap-3">
            <NuxtLink
              to="/Allearn_uploadui"
              class="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 px-5 py-2.5 rounded-xl font-bold text-xs transition active:scale-95 shadow-sm"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>{{ t('sidebar.upload') }}</span>
            </NuxtLink>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 rounded-xl font-bold text-xs transition active:scale-95"
            >
              <span>{{ t('nav.contact') }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
            <a
              href="https://sci.rmutp.ac.th"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-xs text-purple-200 hover:text-white px-2 py-2 transition"
            >
              <span>{{ t('home.banner.btn') }}</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>

        <div class="md:w-1/2 w-full relative z-10">
          <img
            src="/images/B-Sci-scaled.jpg"
            alt="อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
            class="rounded-2xl w-full h-64 sm:h-72 object-cover border border-white/15 shadow-2xl"
          />
        </div>
      </div>
    </section>
  </div>
</template>

