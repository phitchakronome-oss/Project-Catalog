<script setup lang="ts">
const { currentUser, isAuthenticated, isVerified } = useAuth()
</script>

<template>
  <div
    v-if="isAuthenticated && currentUser && !isVerified"
    class="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-900"
  >
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 font-medium">
        <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-400 text-white font-bold text-xs shrink-0">!</span>
        <span>
          บัญชีของคุณยังไม่ได้ยืนยันอีเมล <strong>@rmutp.ac.th</strong> — กรุณายืนยันตัวตนเพื่อเปิดสิทธิ์อัปโหลดผลงานและโต้ตอบในระบบ
        </span>
      </div>
      <NuxtLink
        to="/verify-email"
        class="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition shrink-0"
      >
        ยืนยันอีเมลเลย →
      </NuxtLink>
    </div>
  </div>
</template>
