<script setup lang="ts">
import { ExternalLink, Mail, Phone, MapPin } from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

const { t, currentLang } = useLanguage()
</script>

<template>
  <footer class="bg-slate-900 text-slate-300 text-xs border-t border-slate-800">
    <div class="max-w-7xl mx-auto px-6 pt-14 pb-10">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
        <!-- Faculty Brand Column -->
        <div class="md:col-span-5 space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm shrink-0 bg-white">
              <img src="/images/logosci.jpg" alt="Science and Technology Logo" class="w-full h-full object-cover" />
            </div>
            <div class="flex flex-col">
              <span class="font-heading text-lg font-black text-white tracking-tight leading-none">
                RMUTP<span class="text-amber-400">.SCI</span>
              </span>
              <span class="text-[11px] text-slate-400 font-medium mt-0.5">{{ t('footer.facultyName') }}</span>
            </div>
          </div>
          <p class="text-slate-400 text-xs leading-relaxed max-w-sm">
            {{ t('footer.desc') }}
          </p>
          <div class="pt-2 space-y-2 text-slate-400 text-xs">
            <div class="flex items-start gap-2">
              <MapPin class="w-3.5 h-3.5 text-rmutp-amber shrink-0 mt-0.5" />
              <span>{{ t('footer.address') }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Phone class="w-3.5 h-3.5 text-rmutp-amber shrink-0" />
              <span>{{ t('footer.phone') }}</span>
            </div>
          </div>
        </div>

        <!-- Links Column 1: Platform -->
        <div class="md:col-span-3 space-y-3">
          <h4 class="font-heading font-bold text-white text-xs uppercase tracking-wider text-slate-200">
            {{ t('footer.servicesTitle') }}
          </h4>
          <ul class="space-y-2 text-slate-400">
            <li>
              <NuxtLink to="/" class="hover:text-white transition-colors">
                {{ t('nav.home') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/project" class="hover:text-white transition-colors">
                {{ t('nav.project') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/Allearn_professor" class="hover:text-white transition-colors">
                {{ t('nav.advisor') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/Allearn_uploadui" class="hover:text-white transition-colors">
                {{ t('sidebar.upload') }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Links Column 2: University Official Links -->
        <div class="md:col-span-4 space-y-3">
          <h4 class="font-heading font-bold text-white text-xs uppercase tracking-wider text-slate-200">
            {{ t('footer.externalTitle') }}
          </h4>
          <ul class="space-y-2 text-slate-400">
            <li>
              <a
                href="https://sci.rmutp.ac.th"
                target="_blank"
                rel="noopener noreferrer"
                class="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>{{ t('footer.officialWeb') }}</span>
                <ExternalLink class="w-3 h-3 text-slate-500" />
              </a>
            </li>
            <li>
              <a
                href="https://www.rmutp.ac.th"
                target="_blank"
                rel="noopener noreferrer"
                class="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>{{ t('footer.universityWeb') }}</span>
                <ExternalLink class="w-3 h-3 text-slate-500" />
              </a>
            </li>
            <li>
              <NuxtLink to="/contact" class="hover:text-white transition-colors">
                {{ t('footer.contactSupport') }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <!-- Copyright row -->
      <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
        <p>{{ currentLang === 'en' ? '© 2026 RMUTP.SCI — Faculty of Science and Technology, RMUTP. All rights reserved.' : '© 2026 RMUTP.SCI — คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร สงวนลิขสิทธิ์' }}</p>
        <p class="text-slate-500">
          {{ currentLang === 'en' ? 'Developed by Faculty of Science and Technology Student Council' : 'พัฒนาโดยสโมสรนักศึกษา คณะวิทยาศาสตร์และเทคโนโลยี' }}
        </p>
      </div>
    </div>
  </footer>
</template>
