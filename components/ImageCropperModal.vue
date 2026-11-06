<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { ZoomIn, ZoomOut, RotateCw, Move, Check, X, RefreshCw } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    outputSize?: number
  }>(),
  {
    outputSize: 512
  }
)

const emit = defineEmits<{
  (e: 'crop', file: File, previewUrl: string): void
  (e: 'cancel'): void
}>()

const containerSize = 320 // 320x320 px crop viewport
const imageElement = ref<HTMLImageElement | null>(null)
const imageLoaded = ref(false)

const naturalWidth = ref(0)
const naturalHeight = ref(0)

// Transform states
const zoom = ref(1) // 1x to 3x multiplier
const rotation = ref(0) // 0, 90, 180, 270
const posX = ref(0)
const posY = ref(0)

// Dragging state
const isDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const initialPosX = ref(0)
const initialPosY = ref(0)

// Base scale so that image always covers the container
const baseScale = computed(() => {
  if (!naturalWidth.value || !naturalHeight.value) return 1
  // If rotated 90 or 270, dimensions are swapped
  const isRotated = rotation.value % 180 !== 0
  const w = isRotated ? naturalHeight.value : naturalWidth.value
  const h = isRotated ? naturalWidth.value : naturalHeight.value
  return Math.max(containerSize / w, containerSize / h)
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
  // Center image inside containerSize x containerSize
  posX.value = (containerSize - renderedWidth.value) / 2
  posY.value = (containerSize - renderedHeight.value) / 2
}

watch(zoom, () => {
  clampPosition()
})

const clampPosition = () => {
  // Allow slight freedom but keep avatar circle well-framed
  const w = renderedWidth.value
  const h = renderedHeight.value
  const minX = containerSize - w
  const maxX = 0
  const minY = containerSize - h
  const maxY = 0

  if (w >= containerSize) {
    posX.value = Math.min(Math.max(posX.value, minX), maxX)
  } else {
    posX.value = (containerSize - w) / 2
  }

  if (h >= containerSize) {
    posY.value = Math.min(Math.max(posY.value, minY), maxY)
  } else {
    posY.value = (containerSize - h) / 2
  }
}

// Drag & Touch Events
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

  const deltaX = clientX - dragStartX.value
  const deltaY = clientY - dragStartY.value

  posX.value = initialPosX.value + deltaX
  posY.value = initialPosY.value + deltaY
}

const onPointerUp = () => {
  if (isDragging.value) {
    isDragging.value = false
    clampPosition()
  }
}

const onWheel = (e: WheelEvent) => {
  e.preventDefault()
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  zoom.value = Math.min(Math.max(1, +(zoom.value + delta).toFixed(2)), 3)
}

const rotateClockwise = () => {
  rotation.value = (rotation.value + 90) % 360
  centerImage()
}

// Generate the cropped image via Offscreen Canvas
const handleConfirmCrop = async () => {
  if (!imageLoaded.value) return

  const canvas = document.createElement('canvas')
  canvas.width = props.outputSize
  canvas.height = props.outputSize
  const ctx = canvas.getContext('2d')

  if (!ctx) return

  const scaleRatio = props.outputSize / containerSize

  // Translate & rotate canvas
  ctx.save()

  // High quality image smoothing
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Center of canvas
  const canvasCenter = props.outputSize / 2
  ctx.translate(canvasCenter, canvasCenter)
  ctx.rotate((rotation.value * Math.PI) / 180)
  ctx.translate(-canvasCenter, -canvasCenter)

  // Calculate draw coordinates on canvas
  const drawX = posX.value * scaleRatio
  const drawY = posY.value * scaleRatio
  const drawW = renderedWidth.value * scaleRatio
  const drawH = renderedHeight.value * scaleRatio

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = props.imageSrc
  await new Promise(resolve => {
    img.onload = resolve
  })

  ctx.drawImage(img, drawX, drawY, drawW, drawH)
  ctx.restore()

  canvas.toBlob(blob => {
    if (!blob) return
    const file = new File([blob], `avatar_${Date.now()}.jpg`, { type: 'image/jpeg' })
    const previewUrl = URL.createObjectURL(blob)
    emit('crop', file, previewUrl)
  }, 'image/jpeg', 0.92)
}

onMounted(() => {
  initImage()
})
</script>

<template>
  <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
    <div
      class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 flex flex-col items-center select-none"
      @click.stop
    >
      <!-- Title Bar -->
      <div class="w-full flex justify-between items-center pb-3 mb-4 border-b border-slate-100">
        <div>
          <h3 class="text-base font-extrabold text-slate-800">กำหนดขนาดและตำแหน่งรูปโปรไฟล์</h3>
          <p class="text-[11px] text-slate-500">ปรับซูม ย่อ-ขยาย และจัดตำแหน่งให้อยู่ในวงกลม</p>
        </div>
        <button
          type="button"
          @click="emit('cancel')"
          class="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Viewport / Crop Area -->
      <div
        class="relative w-[320px] h-[320px] rounded-2xl overflow-hidden bg-slate-900 shadow-inner flex items-center justify-center cursor-grab active:cursor-grabbing border-2 border-slate-800"
        @mousedown="onPointerDown"
        @mousemove="onPointerMove"
        @mouseup="onPointerUp"
        @mouseleave="onPointerUp"
        @touchstart.passive="onPointerDown"
        @touchmove.passive="onPointerMove"
        @touchend="onPointerUp"
        @wheel.prevent="onWheel"
      >
        <!-- The Moving/Zooming Image -->
        <div
          v-if="imageLoaded"
          class="absolute origin-top-left pointer-events-none transition-transform duration-75 ease-out"
          :style="{
            width: `${renderedWidth}px`,
            height: `${renderedHeight}px`,
            transform: `translate(${posX}px, ${posY}px) rotate(${rotation}deg)`,
            transformOrigin: 'center center'
          }"
        >
          <img
            :src="imageSrc"
            alt="cropper source"
            class="w-full h-full object-fill pointer-events-none"
          />
        </div>

        <!-- Vignette & Circular Crop Guide Mask -->
        <div class="absolute inset-0 pointer-events-none flex items-center justify-center">
          <!-- Circular Cutout Guide with Outer Shadow Mask -->
          <div
            class="w-[280px] h-[280px] rounded-full border-2 border-yellow-400 shadow-[0_0_0_9999px_rgba(15,23,42,0.65)] ring-2 ring-white/40"
          ></div>
        </div>

        <!-- Help overlay on hover -->
        <div class="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm text-white/90 text-[10px] px-3 py-1 rounded-full font-medium flex items-center gap-1.5 pointer-events-none">
          <Move class="w-3 h-3 text-yellow-400" />
          <span>คลิกลากเพื่อเลื่อนตำแหน่งรูป</span>
        </div>
      </div>

      <!-- Crop & Size Controls -->
      <div class="w-full mt-4 space-y-3.5 px-2">
        <!-- Zoom Slider -->
        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="zoom = Math.max(1, +(zoom - 0.1).toFixed(2))"
            class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition shrink-0"
            title="ซูมออก"
          >
            <ZoomOut class="w-3.5 h-3.5" />
          </button>

          <input
            v-model.number="zoom"
            type="range"
            min="1"
            max="3"
            step="0.05"
            class="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
          />

          <button
            type="button"
            @click="zoom = Math.min(3, +(zoom + 0.1).toFixed(2))"
            class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition shrink-0"
            title="ซูมเข้า"
          >
            <ZoomIn class="w-3.5 h-3.5" />
          </button>

          <span class="text-[11px] font-mono text-slate-500 w-10 text-right">
            {{ Math.round(zoom * 100) }}%
          </span>
        </div>

        <!-- Size Info & Quick Actions -->
        <div class="flex items-center justify-between text-xs pt-1">
          <div class="text-[11px] text-slate-500 flex items-center gap-1.5">
            <span class="px-2 py-0.5 bg-slate-100 rounded-md font-mono text-slate-700 font-bold">
              {{ outputSize }} × {{ outputSize }} px
            </span>
            <span>(อัตราส่วน 1:1)</span>
          </div>

          <div class="flex gap-2">
            <button
              type="button"
              @click="rotateClockwise"
              class="px-2.5 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
              title="หมุนรูป 90 องศา"
            >
              <RotateCw class="w-3 h-3 text-slate-600" />
              <span>หมุนรูป</span>
            </button>
            <button
              type="button"
              @click="resetTransform"
              class="px-2.5 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
              title="รีเซ็ตตำแหน่งเริ่มต้น"
            >
              <RefreshCw class="w-3 h-3 text-slate-600" />
              <span>รีเซ็ต</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="w-full mt-6 pt-3 border-t border-slate-100 flex gap-2.5">
        <button
          type="button"
          @click="emit('cancel')"
          class="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition active:scale-95 cursor-pointer"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          @click="handleConfirmCrop"
          class="flex-1 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-extrabold text-xs transition shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Check class="w-4 h-4" />
          <span>ใช้ขนาดรูปนี้</span>
        </button>
      </div>
    </div>
  </div>
</template>
