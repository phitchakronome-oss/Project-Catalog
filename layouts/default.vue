<template>
  <!-- 1. หน้าจอหลักต้องหุ้มด้วย h-screen และ overflow-hidden เพื่อไม่ให้ทั้งเพจเลื่อนพร้อมกัน -->
  <div class="h-screen w-screen flex flex-col overflow-hidden bg-slate-50">
    
    <!-- Navbar ด้านบน (อยู่นิ่งๆ) -->
    <Navbar @toggleSidebar="isSidebarOpen = !isSidebarOpen" />

    <!-- พื้นที่ด้านล่าง Navbar -->
    <div class="flex flex-1 overflow-hidden relative">
      
      <!-- 2. Sidebar ฝั่งซ้าย (มี overflow-y-auto ในตัว เลื่อนแยกอิสระ) -->
      <Sidebar :isOpen="isSidebarOpen" />

      <!-- 3. พื้นที่เนื้อหาหลักฝั่งขวา (ใส่ overflow-y-auto ให้เลื่อนเฉพาะส่วนนี้) -->
      <main class="flex-1 overflow-y-auto p-6">
        <slot />
      </main>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isSidebarOpen = ref(false)
</script>