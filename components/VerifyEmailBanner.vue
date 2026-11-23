<script setup lang="ts">
const { currentUser, isAuthenticated, isVerified } = useAuth()
</script>

<template>
  <div
    v-if="isAuthenticated && currentUser && !isVerified"
    class="bg-gradient-to-r from-amber-50 via-purple-50 to-amber-50 border-b border-amber-300/80 backdrop-blur-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800"
  >
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 font-medium">
        <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-white font-extrabold text-xs shrink-0 shadow-xs">!</span>
        <span>
          บัญชีของคุณยังไม่ได้ยืนยันอีเมล <strong class="text-[#582C83]">@rmutp.ac.th</strong> — กรุณายืนยันตัวตนเพื่อเปิดสิทธิ์อัปโหลดผลงานและโต้ตอบในระบบ
        </span>
      </div>
      <NuxtLink
        to="/verify-email"
        class="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#582C83] to-purple-700 hover:from-purple-700 hover:to-[#582C83] text-amber-300 font-extrabold text-xs transition shadow-xs shrink-0"
      >
        ยืนยันอีเมลเลย →
      </NuxtLink>
    </div>
  </div>
</template>
