<script setup lang="ts">
import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BookOpen, GraduationCap, Upload, ArrowRight, ExternalLink } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

defineProps<{
  projectCount: number
  professorCount: number
}>()

const { t, currentLang } = useLanguage()
const quickGridRef = ref<HTMLElement | null>(null)
const bannerRef = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!import.meta.client) return
  gsap.registerPlugin(ScrollTrigger)

  if (quickGridRef.value) {
    gsap.fromTo(
      quickGridRef.value.children,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: quickGridRef.value,
          start: 'top 86%',
          once: true
        }
      }
    )
  }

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
    <!-- ================= 4. QUICK ACCESS & DIRECTORY ================= -->
    <section class="max-w-7xl mx-auto px-6 py-8 sm:py-12">
      <div ref="quickGridRef" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Card 1: Browse Projects -->
        <NuxtLink
          to="/project"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 text-amber-600 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500 flex items-center justify-center transition-colors duration-300 shadow-sm">
                <BookOpen class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-slate-500 bg-slate-100/80 px-3 py-1 rounded-full">
                {{ projectCount > 0 ? (currentLang === 'en' ? `${projectCount} Projects Available` : `${projectCount} ผลงานในระบบ`) : 'PDF Archive' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg text-slate-900 group-hover:text-amber-600 transition-colors mb-2">
              {{ t('home.quick.catalogTitle') }}
            </h3>
            <p class="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.catalogDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-3.5 border-t border-slate-100 bg-slate-50/50 group-hover:bg-amber-50/40 flex items-center justify-between transition-colors">
            <span class="text-xs font-bold text-slate-700 group-hover:text-amber-700 transition-colors">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
          </div>
        </NuxtLink>

        <!-- Card 2: Advisors Directory -->
        <NuxtLink
          to="/Allearn_professor"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-purple-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200/60 text-[#582C83] group-hover:bg-[#582C83] group-hover:text-white group-hover:border-[#582C83] flex items-center justify-center transition-colors duration-300 shadow-sm">
                <GraduationCap class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-slate-500 bg-slate-100/80 px-3 py-1 rounded-full">
                {{ professorCount > 0 ? (currentLang === 'en' ? `${professorCount} Faculty Members` : `อาจารย์ ${professorCount} ท่าน`) : t('sidebar.advisor') }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg text-slate-900 group-hover:text-[#582C83] transition-colors mb-2">
              {{ t('home.quick.advisorTitle') }}
            </h3>
            <p class="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.advisorDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-3.5 border-t border-slate-100 bg-slate-50/50 group-hover:bg-purple-50/40 flex items-center justify-between transition-colors">
            <span class="text-xs font-bold text-slate-700 group-hover:text-[#582C83] transition-colors">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-[#582C83] group-hover:translate-x-1 transition-all" />
          </div>
        </NuxtLink>

        <!-- Card 3: Upload Student Project -->
        <NuxtLink
          to="/Allearn_uploadui"
          class="group bg-white rounded-[24px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.085)] hover:border-amber-300/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/80 text-slate-700 group-hover:bg-slate-900 group-hover:text-amber-400 group-hover:border-slate-900 flex items-center justify-center transition-colors duration-300 shadow-sm">
                <Upload class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/60 px-3 py-1 rounded-full">
                {{ currentLang === 'en' ? 'For Students' : 'สำหรับนักศึกษา' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg text-slate-900 group-hover:text-amber-600 transition-colors mb-2">
              {{ t('home.quick.uploadTitle') }}
            </h3>
            <p class="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.uploadDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-3.5 border-t border-slate-100 bg-slate-50/50 group-hover:bg-amber-50/40 flex items-center justify-between transition-colors">
            <span class="text-xs font-bold text-slate-700 group-hover:text-amber-700 transition-colors">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
          </div>
        </NuxtLink>
      </div>
    </section>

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

