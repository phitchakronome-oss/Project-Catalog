<script setup lang="ts">
import { watch } from 'vue'
import { useLanguage } from '~/composables/useLanguage'

const route = useRoute()
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const { t, currentLang } = useLanguage()
const { role, roleMeta, groups } = useRole()

const closeSidebarOnMobile = () => {
  if (import.meta.client && window.innerWidth < 768) {
    isSidebarOpen.value = false
  }
}

const isActive = (item: { to: string; match?: 'exact' | 'prefix' }) =>
  item.match === 'exact' ? route.path === item.to : route.path.startsWith(item.to)

const NuxtLinkComp = resolveComponent('NuxtLink')
const roleDot: Record<string, string> = {
  guest: 'bg-stone-500',
  student: 'bg-sky-400',
  professor: 'bg-emerald-400',
  admin: 'bg-amber-400'
}

watch(() => route.fullPath, closeSidebarOnMobile)
</script>

<template>
  <div>
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isSidebarOpen"
        @click="isSidebarOpen = false"
        class="fixed inset-0 top-[57px] bg-black/50 z-40 md:hidden"
        aria-hidden="true"
      />
    </Transition>

    <aside
      :class="[
        'bg-[#17140f] text-stone-300 transition-all duration-300 ease-in-out select-none flex flex-col overflow-y-auto overflow-x-hidden',
        'fixed top-[57px] bottom-0 left-0 z-50 md:shadow-none',
        'md:sticky md:top-[57px] md:h-[calc(100vh-57px)] md:self-start md:z-30 md:translate-x-0',
        isSidebarOpen
          ? 'w-64 translate-x-0'
          : 'w-0 -translate-x-full md:translate-x-0 md:w-0 pointer-events-none md:pointer-events-auto'
      ]"
    >
      <div class="w-64 whitespace-nowrap flex flex-col h-full">
        <!-- Role identity: tells the user which workspace they are in -->
        <div class="px-5 pt-5 pb-4 border-b border-white/10">
          <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">Workspace</p>
          <div class="mt-1.5 flex items-center gap-2">
            <span :class="['w-2 h-2 rounded-full', roleDot[role]]" />
            <span class="font-heading text-[15px] font-semibold text-stone-50">
              {{ currentLang === 'th' ? roleMeta.th : roleMeta.en }}
            </span>
          </div>
        </div>

        <nav class="flex-1 py-3">
          <div v-for="group in groups" :key="group.labelEn" :class="['mb-4', group.items.every(i => i.inNavbar) ? 'md:hidden' : '']">
            <p class="px-5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">
              {{ currentLang === 'th' ? group.label : group.labelEn }}
            </p>
            <template v-for="item in group.items" :key="item.to + item.key">
              <component
                :is="item.external ? 'a' : NuxtLinkComp"
                v-bind="item.external ? { href: item.to } : { to: item.to }"
                @click="closeSidebarOnMobile"
                :class="[
                  'relative items-center gap-3 pl-5 pr-4 py-2 text-[13.5px] transition-colors',
                  item.inNavbar ? 'flex md:hidden' : 'flex',
                  isActive(item)
                    ? 'text-white bg-white/[0.06] font-medium before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:bg-amber-400'
                    : 'text-stone-400 hover:text-stone-100 hover:bg-white/[0.04]'
                ]"
              >
                <component :is="item.icon" class="w-4 h-4 shrink-0" />
                <span>{{ t(item.key) }}</span>
              </component>
            </template>
          </div>
        </nav>

        <p class="px-5 py-3 border-t border-white/10 font-mono text-[10px] text-stone-600">RMUTP · Faculty of Science</p>
      </div>
    </aside>
  </div>
</template>
