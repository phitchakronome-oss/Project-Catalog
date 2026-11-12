<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Sheet } from '~/model'
import { resolveBannerForSheet, DEFAULT_BANNER_PRESETS } from '~/utils/projectBanners'

const props = withDefaults(
  defineProps<{
    sheet?: Sheet | null
    customPreviewUrl?: string | null
    overlay?: 'card' | 'portrait' | 'hero' | 'subtle' | 'none'
    zoomOnHover?: boolean
  }>(),
  {
    sheet: null,
    customPreviewUrl: null,
    overlay: 'card',
    zoomOnHover: true
  }
)

const imgError = ref(false)

watch(
  () => [props.sheet?.sheet_cover, props.customPreviewUrl],
  () => {
    imgError.value = false
  }
)

const resolved = computed(() => {
  if (props.customPreviewUrl) {
    if (props.customPreviewUrl.startsWith('preset:')) {
      const matched =
        DEFAULT_BANNER_PRESETS.find((p) => p.id === props.customPreviewUrl) ||
        DEFAULT_BANNER_PRESETS[0]
      return {
        isCustom: false,
        imageUrl: matched.image,
        preset: matched
      }
    }
    return {
      isCustom: true,
      imageUrl: props.customPreviewUrl,
      preset: DEFAULT_BANNER_PRESETS[0]
    }
  }
  return resolveBannerForSheet(props.sheet)
})

const displaySrc = computed(() => {
  if (imgError.value) {
    return DEFAULT_BANNER_PRESETS[0].image
  }
  return resolved.value.imageUrl
})
</script>

<template>
  <div class="relative w-full h-full overflow-hidden select-none bg-slate-900">
    <!-- Main Banner Image -->
    <img
      :src="displaySrc"
      :alt="sheet?.sheet_name || 'Project Banner'"
      :class="[
        'w-full h-full object-cover object-center transition-transform duration-700 ease-out',
        zoomOnHover ? 'group-hover:scale-105' : ''
      ]"
      @error="imgError = true"
    />

    <!-- Default Preset Color Grading Tint (gives default photos a vibrant modern creative look) -->
    <div
      v-if="!resolved.isCustom"
      :class="[
        'absolute inset-0 bg-gradient-to-br pointer-events-none mix-blend-multiply opacity-75',
        resolved.preset.accentFrom,
        resolved.preset.accentVia,
        resolved.preset.accentTo
      ]"
    />

    <!-- Subtle Modern Dot Grid Texture on Default Banners -->
    <div
      v-if="!resolved.isCustom"
      class="absolute inset-0 opacity-[0.12] pointer-events-none"
      style="background-image: radial-gradient(rgba(255,255,255,0.85) 0.75px, transparent 0.75px); background-size: 16px 16px;"
    />

    <!-- Contrast Scrim Overlays based on usage context -->
    <div
      v-if="overlay === 'card'"
      class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/20 pointer-events-none"
    />
    <div
      v-else-if="overlay === 'portrait'"
      class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-black/15 pointer-events-none"
    />
    <div
      v-else-if="overlay === 'hero'"
      class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/25 pointer-events-none"
    />
    <div
      v-else-if="overlay === 'subtle'"
      class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none"
    />

    <!-- Slot for floating badges / content on top of banner -->
    <slot :isCustom="resolved.isCustom" :preset="resolved.preset" />
  </div>
</template>
