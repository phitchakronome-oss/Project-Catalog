<script setup lang="ts">
import { BookOpen, GraduationCap, Upload, ArrowRight, ExternalLink, Atom, Sparkles } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

defineProps<{
  projectCount: number
  professorCount: number
}>()

const { t, currentLang } = useLanguage()
</script>

<template>
  <div>
    <!-- ================= 4. BRIGHT HOLOGRAPHIC QUICK ACCESS MODULES ================= -->
    <section class="max-w-7xl mx-auto px-6 py-10 sm:py-14">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Card 1: Browse Projects -->
        <NuxtLink
          to="/project"
          class="group relative sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
        >
          <div class="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#582C83] via-amber-400 to-purple-500" />

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-12 h-12 rounded-2xl bg-amber-100/80 border border-amber-300 text-amber-700 group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-amber-500 group-hover:text-slate-950 flex items-center justify-center transition-all duration-300 shadow-xs">
                <BookOpen class="w-5 h-5" />
              </div>
              <span class="text-xs font-mono font-bold text-[#582C83] bg-purple-50 border border-purple-200 px-3 py-1 rounded-full">
                {{ projectCount > 0 ? (currentLang === 'en' ? `${projectCount} Projects` : `${projectCount} ผลงานในระบบ`) : 'PDF Archive' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg sm:text-xl text-slate-900 group-hover:text-[#582C83] transition-colors mb-2">
              {{ t('home.quick.catalogTitle') }}
            </h3>
            <p class="text-slate-600 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.catalogDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-4 border-t border-purple-100 bg-purple-50/40 group-hover:bg-amber-50/70 flex items-center justify-between transition-colors">
            <span class="text-xs font-extrabold text-[#582C83] group-hover:text-amber-700">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-amber-500 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </NuxtLink>

        <!-- Card 2: Advisors Directory -->
        <NuxtLink
          to="/Allearn_professor"
          class="group relative sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
        >
          <div class="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-purple-500 via-[#582C83] to-amber-400" />

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-12 h-12 rounded-2xl bg-purple-100/80 border border-purple-300 text-[#582C83] group-hover:bg-gradient-to-br group-hover:from-[#582C83] group-hover:to-purple-700 group-hover:text-amber-300 flex items-center justify-center transition-all duration-300 shadow-xs">
                <GraduationCap class="w-5 h-5" />
              </div>
              <span class="text-xs font-mono font-bold text-[#582C83] bg-purple-50 border border-purple-200 px-3 py-1 rounded-full">
                {{ professorCount > 0 ? (currentLang === 'en' ? `${professorCount} Advisors` : `อาจารย์ ${professorCount} ท่าน`) : t('sidebar.advisor') }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg sm:text-xl text-slate-900 group-hover:text-[#582C83] transition-colors mb-2">
              {{ t('home.quick.advisorTitle') }}
            </h3>
            <p class="text-slate-600 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.advisorDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-4 border-t border-purple-100 bg-purple-50/40 group-hover:bg-purple-100/50 flex items-center justify-between transition-colors">
            <span class="text-xs font-extrabold text-[#582C83]">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-[#582C83] group-hover:translate-x-1.5 transition-all" />
          </div>
        </NuxtLink>

        <!-- Card 3: Upload Student Project -->
        <NuxtLink
          to="/Allearn_uploadui"
          class="group relative sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
        >
          <div class="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-amber-400 via-[#582C83] to-amber-500" />

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-100 to-amber-100 border border-amber-300 text-[#582C83] group-hover:from-amber-400 group-hover:to-yellow-300 group-hover:text-slate-950 flex items-center justify-center transition-all duration-300 shadow-xs">
                <Upload class="w-5 h-5" />
              </div>
              <span class="text-xs font-mono font-bold text-amber-800 bg-amber-100/80 border border-amber-300 px-3 py-1 rounded-full">
                {{ currentLang === 'en' ? 'For Students' : 'สำหรับนักศึกษา' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg sm:text-xl text-slate-900 group-hover:text-[#582C83] transition-colors mb-2">
              {{ t('home.quick.uploadTitle') }}
            </h3>
            <p class="text-slate-600 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.uploadDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-4 border-t border-purple-100 bg-purple-50/40 group-hover:bg-amber-50/70 flex items-center justify-between transition-colors">
            <span class="text-xs font-extrabold text-[#582C83] group-hover:text-amber-700">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-amber-500 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- ================= 5. VIBRANT ROYAL PURPLE & GOLD FACULTY SHOWCASE BANNER ================= -->
    <section class="py-10 sm:py-12 px-6 max-w-7xl mx-auto pb-24">
      <div class="relative bg-gradient-to-br from-[#582C83] via-[#6D28D9] to-[#4C1D95] text-white rounded-[32px] p-8 sm:p-12 border-2 border-amber-300/60 shadow-[0_24px_60px_rgba(88,44,131,0.28)] flex flex-col md:flex-row gap-10 items-center overflow-hidden">
        <!-- Radiant Gold & Lavender Sunflares -->
        <div class="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-300/30 blur-3xl pointer-events-none" />
        <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-purple-300/25 blur-3xl pointer-events-none" />

        <div class="md:w-1/2 space-y-5 relative z-10">
          <div class="inline-flex items-center gap-2 bg-white/15 border border-amber-300/60 text-amber-200 text-xs font-bold px-3.5 py-1.5 rounded-full backdrop-blur-md">
            <Atom class="w-4 h-4 text-amber-300 animate-spin" style="animation-duration: 10s" />
            <span>{{ currentLang === 'en' ? 'Student Project Archive & Quantum Repository' : 'ระบบจัดเก็บโครงงานและคลังความรู้ดิจิทัล' }}</span>
          </div>

          <h2 class="font-heading text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            {{ currentLang === 'en' ? 'Faculty of Science & Technology' : 'คณะวิทยาศาสตร์และเทคโนโลยี' }} <br />
            <span class="text-amber-300">{{ currentLang === 'en' ? 'Rajamangala University of Technology Phra Nakhon' : 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร' }}</span>
          </h2>

          <p class="text-purple-100 text-xs sm:text-sm leading-relaxed">
            {{ t('home.banner.desc') }}
          </p>

          <div class="pt-2 flex flex-wrap items-center gap-3.5">
            <NuxtLink
              to="/Allearn_uploadui"
              class="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 px-6 py-3 rounded-xl font-extrabold text-xs transition active:scale-95 shadow-[0_6px_20px_rgba(245,158,11,0.45)]"
            >
              <Upload class="w-4 h-4" />
              <span>{{ t('sidebar.upload') }}</span>
            </NuxtLink>

            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/35 text-white px-5 py-3 rounded-xl font-bold text-xs transition active:scale-95 backdrop-blur-md"
            >
              <span>{{ t('nav.contact') }}</span>
              <ArrowRight class="w-3.5 h-3.5 text-amber-300" />
            </NuxtLink>

            <a
              href="https://sci.rmutp.ac.th"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 hover:text-white px-2 py-2 transition"
            >
              <span>{{ t('home.banner.btn') }}</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div class="md:w-1/2 w-full relative z-10 group">
          <div class="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-300 via-purple-300 to-amber-300 opacity-60 blur-md group-hover:opacity-90 transition-opacity" />
          <div class="relative rounded-2xl overflow-hidden border-2 border-white/60 shadow-2xl">
            <img
              src="/images/B-Sci-scaled.jpg"
              alt="อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
              class="w-full h-64 sm:h-72 object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-purple-200 text-[11px] font-mono font-bold text-[#582C83] shadow-md">
              <span class="flex items-center gap-1.5">
                <Sparkles class="w-3.5 h-3.5 text-amber-500" />
                RMUTP.SCI CAMPUS
              </span>
              <span class="text-amber-600">BANGKOK, TH</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
