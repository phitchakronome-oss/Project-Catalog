<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Move,
  Check,
  X,
  RefreshCw,
  SlidersHorizontal
} from 'lucide-vue-next'

export type ImageAspectPreset = 'free' | 'portrait' | 'landscape' | 'square'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    initialOrientation?: 'portrait' | 'landscape'
  }>(),
  {
    initialOrientation: 'portrait'
  }
)

const emit = defineEmits<{
  (
    e: 'save',
    payload: {
      file: File
      previewUrl: string
      orientation: 'portrait' | 'landscape'
    }
  ): void
  (e: 'cancel'): void
}>()

const aspectPreset = ref<ImageAspectPreset>(
  props.initialOrientation === 'portrait' ? 'portrait' : 'free'
)
const imageLoaded = ref(false)
const naturalWidth = ref(0)
const naturalHeight = ref(0)

// Transform state
const zoom = ref(1)
const rotation = ref(0)
const posX = ref(0)
const posY = ref(0)

// Dragging state
const isDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const initialPosX = ref(0)
const initialPosY = ref(0)

const isRotated90 = computed(() => Math.abs(rotation.value % 180) !== 0)

const effectiveNaturalWidth = computed(() =>
  isRotated90.value ? naturalHeight.value : naturalWidth.value
)
const effectiveNaturalHeight = computed(() =>
  isRotated90.value ? naturalWidth.value : naturalHeight.value
)

// Viewport frame size (fits cleanly inside modal, max 420x340)
const frameSize = computed(() => {
  const maxW = 420
  const maxH = 340

  let ratio = 3 / 4
  if (aspectPreset.value === 'portrait') {
    ratio = 3 / 4
  } else if (aspectPreset.value === 'landscape') {
    ratio = 16 / 9
  } else if (aspectPreset.value === 'square') {
    ratio = 1
  } else if (effectiveNaturalWidth.value && effectiveNaturalHeight.value) {
    ratio = effectiveNaturalWidth.value / effectiveNaturalHeight.value
  }

  let w = maxW
  let h = w / ratio
  if (h > maxH) {
    h = maxH
    w = h * ratio
  }
  return {
    width: Math.round(w),
    height: Math.round(h)
  }
})

const viewWidth = computed(() => frameSize.value.width)
const viewHeight = computed(() => frameSize.value.height)

// Output pixel dimensions based on chosen preset
const outputDimensions = computed(() => {
  if (aspectPreset.value === 'portrait') return { width: 900, height: 1200 }
  if (aspectPreset.value === 'landscape') return { width: 1280, height: 720 }
  if (aspectPreset.value === 'square') return { width: 1080, height: 1080 }

  // 'free': keep natural aspect capped at 1400px longest side
  const nw = effectiveNaturalWidth.value || 900
  const nh = effectiveNaturalHeight.value || 1200
  const maxSide = 1400
  const scale = Math.min(1, maxSide / Math.max(nw, nh))
  return {
    width: Math.max(100, Math.round(nw * scale)),
    height: Math.max(100, Math.round(nh * scale))
  }
})

const baseScale = computed(() => {
  if (!effectiveNaturalWidth.value || !effectiveNaturalHeight.value) return 1
  return Math.max(
    viewWidth.value / effectiveNaturalWidth.value,
    viewHeight.value / effectiveNaturalHeight.value
  )
})

const currentScale = computed(() => baseScale.value * zoom.value)
const renderedWidth = computed(() => naturalWidth.value * currentScale.value)
const renderedHeight = computed(() => naturalHeight.value * currentScale.value)

const visualWidth = computed(() =>
  isRotated90.value ? renderedHeight.value : renderedWidth.value
)
const visualHeight = computed(() =>
  isRotated90.value ? renderedWidth.value : renderedHeight.value
)

const clampPosition = () => {
  const rw = renderedWidth.value
  const rh = renderedHeight.value
  const vw = visualWidth.value
  const vh = visualHeight.value

  let cx = posX.value + rw / 2
  let cy = posY.value + rh / 2

  if (vw >= viewWidth.value) {
    const minCx = viewWidth.value - vw / 2
    const maxCx = vw / 2
    cx = Math.min(Math.max(cx, minCx), maxCx)
  } else {
    cx = viewWidth.value / 2
  }

  if (vh >= viewHeight.value) {
    const minCy = viewHeight.value - vh / 2
    const maxCy = vh / 2
    cy = Math.min(Math.max(cy, minCy), maxCy)
  } else {
    cy = viewHeight.value / 2
  }

  posX.value = cx - rw / 2
  posY.value = cy - rh / 2
}

const centerImage = () => {
  posX.value = (viewWidth.value - renderedWidth.value) / 2
  posY.value = (viewHeight.value - renderedHeight.value) / 2
  clampPosition()
}

const resetTransform = () => {
  zoom.value = 1
  rotation.value = 0
  centerImage()
}

const initImage = () => {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = props.imageSrc
  img.onload = () => {
    naturalWidth.value = img.naturalWidth
    naturalHeight.value = img.naturalHeight
    imageLoaded.value = true
    resetTransform()
  }
}

watch(zoom, () => {
  clampPosition()
})

watch(aspectPreset, () => {
  setTimeout(() => {
    centerImage()
  }, 10)
})

const onPointerDown = (e: MouseEvent | TouchEvent) => {
  isDragging.value = true
  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

  dragStartX.value = clientX
  dragStartY.value = clientY
  initialPosX.value = posX.value
  initialPosY.value = posY.value
}

const onPointerMove = (e: MouseEvent | TouchEvent) => {
  if (!isDragging.value) return
  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

  posX.value = initialPosX.value + (clientX - dragStartX.value)
  posY.value = initialPosY.value + (clientY - dragStartY.value)
  clampPosition()
}

const onPointerUp = () => {
  isDragging.value = false
}

const adjustZoom = (delta: number) => {
  zoom.value = Math.min(Math.max(Number((zoom.value + delta).toFixed(2)), 1), 3)
}

const rotateBy = (deg: number) => {
  rotation.value = (rotation.value + deg + 360) % 360
  setTimeout(() => {
    centerImage()
  }, 10)
}

const confirmEdit = () => {
  if (!imageLoaded.value) return

  const outW = outputDimensions.value.width
  const outH = outputDimensions.value.height
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = props.imageSrc
  img.onload = () => {
    ctx.fillStyle = '#0F172A'
    ctx.fillRect(0, 0, outW, outH)

    const ratioX = outW / viewWidth.value
    const ratioY = outH / viewHeight.value

    const centerX = (posX.value + renderedWidth.value / 2) * ratioX
    const centerY = (posY.value + renderedHeight.value / 2) * ratioY

    ctx.save()
    ctx.translate(centerX, centerY)
    ctx.rotate((rotation.value * Math.PI) / 180)

    const drawW = renderedWidth.value * ratioX
    const drawH = renderedHeight.value * ratioY
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
    ctx.restore()

    const previewUrl = canvas.toDataURL('image/jpeg', 0.88)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const editedFile = new File([blob], `portfolio_${Date.now()}.jpg`, {
          type: 'image/jpeg'
        })
        const orientation: 'portrait' | 'landscape' = outH > outW ? 'portrait' : 'landscape'
        emit('save', {
          file: editedFile,
          previewUrl,
          orientation
        })
      },
      'image/jpeg',
      0.88
    )
  }
}

onMounted(() => {
  initImage()
})

watch(
  () => props.imageSrc,
  () => {
    imageLoaded.value = false
    initImage()
  }
)

const presetOptions: { id: ImageAspectPreset; label: string }[] = [
  { id: 'free', label: 'ขนาดเดิม' },
  { id: 'portrait', label: 'แนวตั้ง 3:4' },
  { id: 'landscape', label: 'แนวนอน 16:9' },
  { id: 'square', label: 'จัตุรัส 1:1' }
]
</script>

<template>
  <div
    class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[1300] flex items-center justify-center p-4"
    @mouseup="onPointerUp"
    @touchend="onPointerUp"
  >
    <div class="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-100 max-h-[92vh] overflow-y-auto">
      <!-- Header -->
      <div class="flex items-start justify-between gap-4 mb-4">
        <div>
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold mb-1.5">
            <SlidersHorizontal class="w-3 h-3 text-amber-500" />
            <span>ขนาดเอาต์พุต: {{ outputDimensions.width }} × {{ outputDimensions.height }} px</span>
          </div>
          <h3 class="text-lg font-black text-slate-900">
            หมุนและปรับขนาดรูปภาพ
          </h3>
          <p class="text-xs text-slate-500 mt-0.5">
            หมุนภาพ เลือกสัดส่วน และลากหรือซูมเพื่อจัดกรอบภาพที่ต้องการ
          </p>
        </div>

        <button
          type="button"
          @click="emit('cancel')"
          class="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer shrink-0"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Aspect Ratio Presets -->
      <div class="flex flex-wrap items-center justify-center gap-1.5 mb-4">
        <button
          v-for="opt in presetOptions"
          :key="opt.id"
          type="button"
          @click="aspectPreset = opt.id"
          :class="[
            'px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer',
            aspectPreset === opt.id
              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
              : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400 hover:text-slate-900'
          ]"
        >
          {{ opt.label }}
        </button>
      </div>

      <!-- Stage -->
      <div class="flex flex-col items-center">
        <div class="w-full flex justify-center">
          <div
            class="relative overflow-hidden rounded-2xl bg-slate-900 select-none cursor-grab active:cursor-grabbing shadow-inner border-2 border-slate-200 shrink-0 transition-all duration-200"
            :style="{ width: `${viewWidth}px`, height: `${viewHeight}px` }"
            @mousedown.prevent="onPointerDown"
            @mousemove.prevent="onPointerMove"
            @touchstart.passive="onPointerDown"
            @touchmove.passive="onPointerMove"
          >
            <img
              v-if="imageLoaded"
              :src="imageSrc"
              alt="Image Edit Preview"
              draggable="false"
              class="absolute top-0 left-0 max-w-none pointer-events-none select-none"
              :style="{
                width: `${renderedWidth}px`,
                height: `${renderedHeight}px`,
                transform: `translate3d(${posX}px, ${posY}px, 0) rotate(${rotation}deg)`,
                transformOrigin: 'center center'
              }"
            />

            <!-- Rule of Thirds Grid -->
            <div class="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
              <div v-for="i in 9" :key="i" class="border border-white/15" />
            </div>

            <div class="absolute top-2.5 left-3 bg-black/55 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 pointer-events-none">
              <Move class="w-3 h-3 text-amber-400" />
              <span>ลากเพื่อจัดตำแหน่ง</span>
            </div>
          </div>
        </div>

        <!-- Controls Toolbar -->
        <div class="w-full mt-4 space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
          <!-- Zoom Slider -->
          <div class="flex items-center gap-3">
            <button
              type="button"
              @click="adjustZoom(-0.1)"
              class="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              title="ซูมออก"
            >
              <ZoomOut class="w-4 h-4" />
            </button>

            <input
              v-model.number="zoom"
              type="range"
              min="1"
              max="3"
              step="0.02"
              class="flex-1 accent-amber-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />

            <button
              type="button"
              @click="adjustZoom(0.1)"
              class="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              title="ซูมเข้า"
            >
              <ZoomIn class="w-4 h-4" />
            </button>

            <span class="text-xs font-mono font-bold text-slate-600 w-12 text-right">
              {{ Math.round(zoom * 100) }}%
            </span>
          </div>

          <!-- Rotate & Reset -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="rotateBy(-90)"
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <RotateCcw class="w-3.5 h-3.5" />
                <span>หมุนซ้าย 90°</span>
              </button>

              <button
                type="button"
                @click="rotateBy(90)"
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <RotateCw class="w-3.5 h-3.5" />
                <span>หมุนขวา 90°</span>
              </button>

              <button
                type="button"
                @click="resetTransform"
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
              >
                <RefreshCw class="w-3.5 h-3.5" />
                <span>รีเซ็ต</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-end gap-3 mt-5 pt-4 border-t border-slate-100">
        <button
          type="button"
          @click="emit('cancel')"
          class="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          ยกเลิก
        </button>

        <button
          type="button"
          @click="confirmEdit"
          :disabled="!imageLoaded"
          class="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition cursor-pointer disabled:opacity-50"
        >
          <Check class="w-4 h-4 text-amber-400" />
          <span>ใช้รูปภาพนี้</span>
        </button>
      </div>
    </div>
  </div>
</template>
