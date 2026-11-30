<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { ZoomIn, ZoomOut, RotateCw, Move, Check, X, RefreshCw, Sparkles } from 'lucide-vue-next'
import { BANNER_RECOMMENDED_WIDTH, BANNER_RECOMMENDED_HEIGHT } from '~/utils/projectBanners'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    outputWidth?: number
    outputHeight?: number
  }>(),
  {
    outputWidth: BANNER_RECOMMENDED_WIDTH,
    outputHeight: BANNER_RECOMMENDED_HEIGHT
  }
)

const emit = defineEmits<{
  (e: 'crop', file: File, previewUrl: string): void
  (e: 'cancel'): void
}>()

const isPortrait = computed(() => props.outputHeight > props.outputWidth)

// Viewport dimensions (480x252 for 16:9 banner, or 240x320 for 3:4 portrait poster)
const viewWidth = computed(() => (isPortrait.value ? 240 : 480))
const viewHeight = computed(() => {
  if (!isPortrait.value) return 252
  const w = props.outputWidth || 900
  const h = props.outputHeight || 1200
  return Math.round(240 * (h / w))
})

const imageLoaded = ref(false)
const naturalWidth = ref(0)
const naturalHeight = ref(0)

// Transform states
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

// Base scale so image always covers the cropper frame
const baseScale = computed(() => {
  if (!naturalWidth.value || !naturalHeight.value) return 1
  const isRotated = rotation.value % 180 !== 0
  const w = isRotated ? naturalHeight.value : naturalWidth.value
  const h = isRotated ? naturalWidth.value : naturalHeight.value
  return Math.max(viewWidth.value / w, viewHeight.value / h)
})

const currentScale = computed(() => baseScale.value * zoom.value)
const renderedWidth = computed(() => naturalWidth.value * currentScale.value)
const renderedHeight = computed(() => naturalHeight.value * currentScale.value)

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

const resetTransform = () => {
  zoom.value = 1
  rotation.value = 0
  centerImage()
}

const centerImage = () => {
  posX.value = (viewWidth.value - renderedWidth.value) / 2
  posY.value = (viewHeight.value - renderedHeight.value) / 2
}

watch(zoom, () => {
  clampPosition()
})

const clampPosition = () => {
  const w = renderedWidth.value
  const h = renderedHeight.value
  const vw = viewWidth.value
  const vh = viewHeight.value
  const minX = vw - w
  const maxX = 0
  const minY = vh - h
  const maxY = 0

  if (w >= vw) {
    posX.value = Math.min(Math.max(posX.value, minX), maxX)
  } else {
    posX.value = (vw - w) / 2
  }

  if (h >= vh) {
    posY.value = Math.min(Math.max(posY.value, minY), maxY)
  } else {
    posY.value = (vh - h) / 2
  }
}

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

const rotateRight = () => {
  rotation.value = (rotation.value + 90) % 360
  setTimeout(() => {
    centerImage()
    clampPosition()
  }, 10)
}

const confirmCrop = () => {
  if (!imageLoaded.value) return

  const canvas = document.createElement('canvas')
  const outW = props.outputWidth
  const outH = props.outputHeight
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

    const previewDataUrl = canvas.toDataURL('image/jpeg', 0.86)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const croppedFile = new File([blob], `project_banner_${Date.now()}.jpg`, {
          type: 'image/jpeg'
        })
        emit('crop', croppedFile, previewDataUrl)
      },
      'image/jpeg',
      0.86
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
</script>

<template>
  <div
    class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[1200] flex items-center justify-center p-4"
    @mouseup="onPointerUp"
    @touchend="onPointerUp"
  >
    <div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-100">
      <!-- Header -->
      <div class="flex items-start justify-between gap-4 mb-4">
        <div>
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold mb-1.5">
            <Sparkles class="w-3 h-3 text-amber-500" />
            <span>
              ขนาดที่กำหนด: {{ outputWidth }} × {{ outputHeight }} px ({{ isPortrait ? 'แนวตั้ง 3:4' : '16:9' }})
            </span>
          </div>
          <h3 class="text-lg sm:text-xl font-black text-slate-900">
            {{ isPortrait ? 'จัดกรอบภาพโปสเตอร์โครงงาน (แนวตั้ง)' : 'จัดกรอบภาพแบนเนอร์พื้นหลังโปรเจกต์' }}
          </h3>
          <p class="text-xs text-slate-500 mt-0.5">
            {{ isPortrait ? 'ลากเพื่อจัดตำแหน่ง ซูม และหมุนภาพโปสเตอร์ที่จะใช้แสดงบนการ์ด' : 'ลากเพื่อจัดตำแหน่งและซูมภาพแบนเนอร์ที่จะใช้เป็นพื้นหลังของการ์ดและหน้าโปรเจกต์' }}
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

      <!-- 16:9 Cropper Stage -->
      <div class="flex flex-col items-center">
        <div class="w-full overflow-x-auto flex justify-center">
          <div
            class="relative overflow-hidden rounded-2xl bg-slate-900 select-none cursor-grab active:cursor-grabbing shadow-inner border-2 border-slate-200 shrink-0"
            :style="{ width: `${viewWidth}px`, height: `${viewHeight}px` }"
            @mousedown.prevent="onPointerDown"
            @mousemove.prevent="onPointerMove"
            @touchstart.passive="onPointerDown"
            @touchmove.passive="onPointerMove"
          >
            <img
              v-if="imageLoaded"
              :src="imageSrc"
              alt="Banner Crop Preview"
              draggable="false"
              class="absolute top-0 left-0 max-w-none pointer-events-none select-none"
              :style="{
                width: `${renderedWidth}px`,
                height: `${renderedHeight}px`,
                transform: `translate3d(${posX}px, ${posY}px, 0) rotate(${rotation}deg)`,
                transformOrigin: 'center center'
              }"
            />

            <!-- Rule of Thirds Alignment Grid + Card Safe Area Preview -->
            <div class="absolute inset-0 pointer-events-none">
              <div class="w-full h-full grid grid-cols-3 grid-rows-3">
                <div v-for="i in 9" :key="i" class="border border-white/15" />
              </div>
              <!-- Simulated Bottom Gradient Preview -->
              <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/70 to-transparent flex items-end justify-between px-4 pb-2.5">
                <span class="text-[10px] font-bold text-white/80">
                  {{ isPortrait ? 'ภาพโปสเตอร์แสดงบนการ์ด' : 'ตำแหน่งแสดงชื่อโปรเจกต์และป้ายกำกับบนแบนเนอร์' }}
                </span>
                <span class="text-[10px] font-mono text-amber-300 font-bold">
                  {{ isPortrait ? '3:4 Poster' : '16:9 Banner' }}
                </span>
              </div>
            </div>

            <div class="absolute top-2.5 left-3 bg-black/55 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 pointer-events-none">
              <Move class="w-3 h-3 text-amber-400" />
              <span>ลากเพื่อเลื่อนตำแหน่งภาพ</span>
            </div>
          </div>
        </div>

        <!-- Controls Toolbar -->
        <div class="w-full mt-5 space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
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

          <div class="flex items-center justify-between pt-2 border-t border-slate-200/60">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="rotateRight"
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <RotateCw class="w-3.5 h-3.5 text-amber-600" />
                <span>หมุนภาพ 90°</span>
              </button>

              <button
                type="button"
                @click="resetTransform"
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <RefreshCw class="w-3.5 h-3.5" />
                <span>รีเซ็ต</span>
              </button>
            </div>

            <span class="text-[11px] font-semibold text-slate-400">
              ส่งออก: {{ outputWidth }}×{{ outputHeight }} px
            </span>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 mt-5">
        <button
          type="button"
          @click="emit('cancel')"
          class="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition text-xs sm:text-sm cursor-pointer"
        >
          ยกเลิก
        </button>

        <button
          type="button"
          @click="confirmCrop"
          class="flex-1 py-3 rounded-xl font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Check class="w-4 h-4" />
          <span>{{ isPortrait ? 'ใช้ภาพโปสเตอร์นี้' : 'ใช้ภาพแบนเนอร์นี้' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
