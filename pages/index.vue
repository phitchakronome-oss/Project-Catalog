<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const heroImages: string[] = [
  '/images/B-Sci-scaled.jpg',
  '/images/mark.jpg',
  '/images/samo.jpg'
]

const currentIndex = ref<number>(0)
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % heroImages.length
  }, 5000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="bg-slate-50 min-h-screen font-sans text-slate-900">
    <Navbar />

    <!-- ================= HERO ================= -->
    <section class="relative h-screen flex items-center justify-center text-white overflow-hidden">
      <!-- Background Slider with Transition -->
      <Transition name="fade" mode="out-in">
        <div
          :key="currentIndex"
          class="absolute inset-0 bg-cover bg-center transition-all duration-1000"
          :style="{ backgroundImage: `url(${heroImages[currentIndex]})` }"
        />
      </Transition>

      <!-- Overlay -->
      <div class="absolute inset-0 bg-black/40 z-10" />

      <!-- Hero Content -->
      <div class="relative z-20 text-center px-6">
        <h1 class="text-yellow-400 text-6xl md:text-9xl font-black mb-6 drop-shadow-md">
          ยินดีต้อนรับ
        </h1>

        <p class="text-yellow-300 text-2xl md:text-3xl mb-14 opacity-90 drop-shadow">
          ดูโปรเจคต์ที่คุณสนใจได้เลย!
        </p>

        <NuxtLink
          to="/project"
          class="inline-block bg-yellow-500 text-slate-900 px-12 py-5 rounded-full font-black hover:bg-yellow-400 transition-all shadow-xl hover:shadow-yellow-200/50 active:scale-95"
        >
          โปรเจคต์
        </NuxtLink>
      </div>
    </section>

    <!-- ================= CONTENT ================= -->
    <section class="py-24 px-6 max-w-6xl mx-auto space-y-16">
      <!-- -------- อาคารศูนย์ฯ -------- -->
      <div class="bg-white rounded-3xl shadow-lg p-10 md:p-14 border border-slate-100">
        <h2 class="text-3xl md:text-4xl font-black text-yellow-700 text-center mb-10">
          อาคารศูนย์ส่งเสริมและพัฒนาอาชีพเสริมนอกภาคการเกษตร
        </h2>

        <!-- ตารางรูป 2x2 -->
        <table class="w-full border-collapse mb-10">
          <tbody>
            <tr>
              <td class="p-2 border border-slate-200">
                <img src="/images/P01.jpg" alt="Building 1" class="rounded-xl w-full h-60 object-cover" />
              </td>
              <td class="p-2 border border-slate-200">
                <img src="/images/P02.jpg" alt="Building 2" class="rounded-xl w-full h-60 object-cover" />
              </td>
            </tr>
            <tr>
              <td class="p-2 border border-slate-200">
                <img src="/images/P03.jpg" alt="Building 3" class="rounded-xl w-full h-60 object-cover" />
              </td>
              <td class="p-2 border border-slate-200">
                <img src="/images/P04.jpg" alt="Building 4" class="rounded-xl w-full h-60 object-cover" />
              </td>
            </tr>
          </tbody>
        </table>

        <p class="text-slate-800 text-lg leading-relaxed indent-10">
          <span class="font-bold">ศูนย์ศิลปาชีพ บางไทรฯ</span>
          ตั้งอยู่ที่ตำบลช้างใหญ่ อำเภอบางไทร จังหวัดพระนครศรีอยุธยา
          ดำเนินการโดยมูลนิธิส่งเสริมศิลปาชีพฯ
          เปิดให้เข้าชมฟรีทุกวัน เวลา 8.30 – 16.30 น.
        </p>
      </div>

      <!-- -------- รถไฟเล็ก -------- -->
      <div class="bg-white rounded-3xl shadow-lg p-10 md:p-14 border border-slate-100">
        <img
          src="/images/P05.jpg"
          alt="รถไฟเล็ก"
          class="rounded-xl w-full max-h-[500px] object-cover mb-8"
        />

        <p class="text-slate-800 text-lg leading-relaxed indent-10">
          <span class="font-bold">รถไฟเล็ก</span>
          ใช้รับส่งนักท่องเที่ยวภายในศูนย์ศิลปาชีพบางไทร
          เพื่ออำนวยความสะดวกในการเดินทางภายในพื้นที่กว้าง
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 1.2s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
