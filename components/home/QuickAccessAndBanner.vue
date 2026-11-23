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
    <!-- ================= 4. FUTURISTIC QUICK ACCESS MODULES ================= -->
    <section class="max-w-7xl mx-auto px-6 py-10 sm:py-14">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Card 1: Browse Projects -->
        <NuxtLink
          to="/project"
          class="group relative sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
        >
          <div class="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-300 group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-amber-500 group-hover:text-slate-950 flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                <BookOpen class="w-5 h-5" />
              </div>
              <span class="text-xs font-mono font-bold text-amber-300 bg-purple-950/80 border border-amber-400/30 px-3 py-1 rounded-full">
                {{ projectCount > 0 ? (currentLang === 'en' ? `${projectCount} Projects` : `${projectCount} ผลงานในระบบ`) : 'PDF Archive' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors mb-2">
              {{ t('home.quick.catalogTitle') }}
            </h3>
            <p class="text-purple-200/75 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.catalogDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-4 border-t border-purple-500/20 bg-purple-950/35 group-hover:bg-amber-500/15 flex items-center justify-between transition-colors">
            <span class="text-xs font-extrabold text-amber-300">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-amber-400 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </NuxtLink>

        <!-- Card 2: Advisors Directory -->
        <NuxtLink
          to="/Allearn_professor"
          class="group relative sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
        >
          <div class="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-purple-400 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 text-purple-200 group-hover:bg-gradient-to-br group-hover:from-purple-500 group-hover:to-[#582C83] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(168,85,247,0.25)]">
                <GraduationCap class="w-5 h-5" />
              </div>
              <span class="text-xs font-mono font-bold text-purple-200 bg-purple-950/80 border border-purple-400/35 px-3 py-1 rounded-full">
                {{ professorCount > 0 ? (currentLang === 'en' ? `${professorCount} Advisors` : `อาจารย์ ${professorCount} ท่าน`) : t('sidebar.advisor') }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg sm:text-xl text-white group-hover:text-purple-300 transition-colors mb-2">
              {{ t('home.quick.advisorTitle') }}
            </h3>
            <p class="text-purple-200/75 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.advisorDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-4 border-t border-purple-500/20 bg-purple-950/35 group-hover:bg-purple-500/20 flex items-center justify-between transition-colors">
            <span class="text-xs font-extrabold text-purple-200 group-hover:text-amber-300 transition-colors">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-purple-300 group-hover:text-amber-300 group-hover:translate-x-1.5 transition-all" />
          </div>
        </NuxtLink>

        <!-- Card 3: Upload Student Project -->
        <NuxtLink
          to="/Allearn_uploadui"
          class="group relative sci-card rounded-[26px] hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
        >
          <div class="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3 mb-5">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-900/80 to-amber-500/20 border border-amber-400/40 text-amber-300 group-hover:from-amber-400 group-hover:to-yellow-300 group-hover:text-slate-950 flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                <Upload class="w-5 h-5" />
              </div>
              <span class="text-xs font-mono font-bold text-amber-300 bg-amber-500/15 border border-amber-400/40 px-3 py-1 rounded-full">
                {{ currentLang === 'en' ? 'For Students' : 'สำหรับนักศึกษา' }}
              </span>
            </div>

            <h3 class="font-heading font-extrabold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors mb-2">
              {{ t('home.quick.uploadTitle') }}
            </h3>
            <p class="text-purple-200/75 text-xs sm:text-[13px] leading-relaxed">
              {{ t('home.quick.uploadDesc') }}
            </p>
          </div>

          <div class="px-6 sm:px-7 py-4 border-t border-purple-500/20 bg-purple-950/35 group-hover:bg-amber-500/15 flex items-center justify-between transition-colors">
            <span class="text-xs font-extrabold text-amber-300">
              {{ t('home.quick.btn') }}
            </span>
            <ArrowRight class="w-4 h-4 text-amber-400 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- ================= 5. HOLOGRAPHIC FACULTY SHOWCASE BANNER ================= -->
    <section class="py-10 sm:py-12 px-6 max-w-7xl mx-auto pb-24">
      <div class="relative bg-gradient-to-br from-[#2a1148]/95 via-[#180a2d]/95 to-[#0c0519]/95 text-white rounded-[32px] p-8 sm:p-12 border border-amber-400/35 shadow-[0_25px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(139,92,246,0.25)] flex flex-col md:flex-row gap-10 items-center overflow-hidden">
        <!-- Ambient Neon Glows -->
        <div class="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />
        <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-purple-600/30 blur-3xl pointer-events-none" />
        <div class="absolute inset-0 sci-grid-bg opacity-40 pointer-events-none" />

        <div class="md:w-1/2 space-y-5 relative z-10">
          <div class="inline-flex items-center gap-2 bg-purple-950/80 border border-amber-400/40 text-amber-300 text-xs font-bold px-3.5 py-1.5 rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <Atom class="w-4 h-4 text-amber-400 animate-spin" style="animation-duration: 10s" />
            <span>{{ currentLang === 'en' ? 'Student Project Archive & Quantum Repository' : 'ระบบจัดเก็บโครงงานและคลังความรู้ดิจิทัล' }}</span>
          </div>

          <h2 class="font-heading text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            {{ currentLang === 'en' ? 'Faculty of Science & Technology' : 'คณะวิทยาศาสตร์และเทคโนโลยี' }} <br />
            <span class="sci-gold-gradient">{{ currentLang === 'en' ? 'Rajamangala University of Technology Phra Nakhon' : 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร' }}</span>
          </h2>

          <p class="text-purple-100/85 text-xs sm:text-sm leading-relaxed">
            {{ t('home.banner.desc') }}
          </p>

          <div class="pt-2 flex flex-wrap items-center gap-3.5">
            <NuxtLink
              to="/Allearn_uploadui"
              class="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-slate-950 px-6 py-3 rounded-xl font-extrabold text-xs transition active:scale-95 shadow-[0_0_24px_rgba(245,158,11,0.45)]"
            >
              <Upload class="w-4 h-4" />
              <span>{{ t('sidebar.upload') }}</span>
            </NuxtLink>

            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 bg-purple-950/70 hover:bg-purple-900/90 border border-purple-400/40 hover:border-amber-400/60 text-white px-5 py-3 rounded-xl font-bold text-xs transition active:scale-95"
            >
              <span>{{ t('nav.contact') }}</span>
              <ArrowRight class="w-3.5 h-3.5 text-amber-400" />
            </NuxtLink>

            <a
              href="https://sci.rmutp.ac.th"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 px-2 py-2 transition"
            >
              <span>{{ t('home.banner.btn') }}</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div class="md:w-1/2 w-full relative z-10 group">
          <div class="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-400 via-purple-500 to-amber-400 opacity-50 blur-md group-hover:opacity-80 transition-opacity" />
          <div class="relative rounded-2xl overflow-hidden border border-amber-400/40 shadow-2xl">
            <img
              src="/images/B-Sci-scaled.jpg"
              alt="อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
              class="w-full h-64 sm:h-72 object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#090414]/80 via-transparent to-transparent" />
            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#090414]/80 backdrop-blur-md border border-purple-500/30 text-[11px] font-mono text-amber-300">
              <span class="flex items-center gap-1.5">
                <Sparkles class="w-3.5 h-3.5 text-amber-400" />
                RMUTP.SCI CAMPUS
              </span>
              <span class="text-purple-200">BANGKOK, TH</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
