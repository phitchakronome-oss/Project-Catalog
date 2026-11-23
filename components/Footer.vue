<script setup lang="ts">
import { ExternalLink, Phone, MapPin, Atom, Sparkles } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

const { t, currentLang } = useLanguage()
</script>

<template>
  <footer class="relative bg-gradient-to-br from-[#3B1566] via-[#4C1D95] to-[#2E1052] text-purple-100 text-xs border-t border-amber-400/35 overflow-hidden">
    <!-- Top Gold Laser Accent & Warm Glow -->
    <div class="h-[2px] w-full bg-gradient-to-r from-purple-400 via-amber-400 to-purple-400" />
    <div class="absolute -top-28 left-1/2 -translate-x-1/2 w-[600px] h-48 bg-amber-400/20 blur-[110px] pointer-events-none" />

    <div class="relative z-10 max-w-7xl mx-auto px-6 pt-14 pb-10">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-purple-400/25">
        <!-- Faculty Brand Column -->
        <div class="md:col-span-5 space-y-4">
          <div class="flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-yellow-300 to-purple-400 shadow-[0_0_18px_rgba(245,158,11,0.4)] shrink-0">
              <div class="w-full h-full rounded-full overflow-hidden bg-white">
                <img src="/images/logosci.jpg" alt="Science and Technology Logo" class="w-full h-full object-cover" />
              </div>
            </div>
            <div class="flex flex-col">
              <div class="flex items-center gap-2">
                <span class="font-heading text-lg font-black text-white tracking-tight leading-none">
                  RMUTP<span class="text-amber-300">.SCI</span>
                </span>
                <span class="px-2 py-0.5 rounded-full bg-white/15 border border-amber-300/40 text-amber-300 font-mono text-[9px] font-bold">
                  QUANTUM ARCHIVE
                </span>
              </div>
              <span class="text-[11px] text-purple-200 font-medium mt-1">{{ t('footer.facultyName') }}</span>
            </div>
          </div>

          <p class="text-purple-100/85 text-xs leading-relaxed max-w-sm">
            {{ t('footer.desc') }}
          </p>

          <div class="pt-2 space-y-2 text-purple-100/85 text-xs">
            <div class="flex items-start gap-2.5">
              <MapPin class="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
              <span>{{ t('footer.address') }}</span>
            </div>
            <div class="flex items-center gap-2.5">
              <Phone class="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{{ t('footer.phone') }}</span>
            </div>
          </div>
        </div>

        <!-- Links Column 1: Platform -->
        <div class="md:col-span-3 space-y-3.5">
          <h4 class="font-heading font-bold text-amber-300 text-xs uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles class="w-3.5 h-3.5 text-amber-300" />
            <span>{{ t('footer.servicesTitle') }}</span>
          </h4>
          <ul class="space-y-2.5 text-purple-100/90">
            <li>
              <NuxtLink to="/" class="hover:text-amber-300 transition-colors flex items-center gap-2 group">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400/70 group-hover:bg-amber-300 transition-colors" />
                <span>{{ t('nav.home') }}</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/project" class="hover:text-amber-300 transition-colors flex items-center gap-2 group">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400/70 group-hover:bg-amber-300 transition-colors" />
                <span>{{ t('nav.project') }}</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/Allearn_professor" class="hover:text-amber-300 transition-colors flex items-center gap-2 group">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400/70 group-hover:bg-amber-300 transition-colors" />
                <span>{{ t('nav.advisor') }}</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/Allearn_uploadui" class="hover:text-amber-300 transition-colors flex items-center gap-2 group">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400/70 group-hover:bg-amber-300 transition-colors" />
                <span>{{ t('sidebar.upload') }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Links Column 2: University Official Links -->
        <div class="md:col-span-4 space-y-3.5">
          <h4 class="font-heading font-bold text-amber-300 text-xs uppercase tracking-widest flex items-center gap-1.5">
            <Atom class="w-3.5 h-3.5 text-amber-300" />
            <span>{{ t('footer.externalTitle') }}</span>
          </h4>
          <ul class="space-y-2.5 text-purple-100/90">
            <li>
              <a
                href="https://sci.rmutp.ac.th"
                target="_blank"
                rel="noopener noreferrer"
                class="hover:text-amber-300 transition-colors flex items-center gap-1.5"
              >
                <span>{{ t('footer.officialWeb') }}</span>
                <ExternalLink class="w-3 h-3 text-amber-300" />
              </a>
            </li>
            <li>
              <a
                href="https://www.rmutp.ac.th"
                target="_blank"
                rel="noopener noreferrer"
                class="hover:text-amber-300 transition-colors flex items-center gap-1.5"
              >
                <span>{{ t('footer.universityWeb') }}</span>
                <ExternalLink class="w-3 h-3 text-amber-300" />
              </a>
            </li>
            <li>
              <NuxtLink to="/contact" class="hover:text-amber-300 transition-colors">
                {{ t('footer.contactSupport') }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <!-- Copyright row -->
      <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-purple-200/80">
        <p>{{ currentLang === 'en' ? '© 2026 RMUTP.SCI — Faculty of Science and Technology, RMUTP. All rights reserved.' : '© 2026 RMUTP.SCI — คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร สงวนลิขสิทธิ์' }}</p>
        <p class="flex items-center gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping" />
          <span>{{ currentLang === 'en' ? 'Developed by Faculty of Science and Technology Student Council' : 'พัฒนาโดยสโมสรนักศึกษา คณะวิทยาศาสตร์และเทคโนโลยี' }}</span>
        </p>
      </div>
    </div>
  </footer>
</template>
