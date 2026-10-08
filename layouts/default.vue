<!-- <template>

  <div class="min-h-screen bg-[#FAFAF9] font-sans text-slate-900 antialiased flex flex-col justify-between">
    <main class="flex-1">
      <slot />
    </main>
    <Footer />
  </div>
</template> -->
<template>

  <div class="min-h-screen flex flex-col bg-slate-50 font-sans">
    <!-- 1. Header ด้านบน -->
    <Header @toggleSidebar="toggleSidebar" />
    <Navbar @toggleSidebar="toggleSidebar"/>

    <div class="flex flex-1 overflow-hidden">
      <!-- 2. Sidebar ด้านซ้าย -->
      <Sidebar :isOpen="isSidebarOpen" />

      <!-- 3. พื้นที่เนื้อหาหลักตรงกลาง (สลับตามหน้าต่างๆ ด้วย <slot />) -->
      <main class="flex-1  overflow-y-auto">
        <slot />
        <Footer />
      </main>
    </div>
  </div>
</template>

<!-- layouts/default.vue -->
<script setup lang="ts">
import { ref } from 'vue'

// State จำสถานะ: true = เปิดอยู่, false = หุบเก็บ
const isSidebarOpen = ref<boolean>(true)

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>



