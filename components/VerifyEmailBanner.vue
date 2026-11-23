<script setup lang="ts">
const { currentUser, isAuthenticated, isVerified } = useAuth()
</script>

<template>
  <div
    v-if="isAuthenticated && currentUser && !isVerified"
    class="bg-gradient-to-r from-purple-950/90 via-amber-950/60 to-purple-950/90 border-b border-amber-400/35 backdrop-blur-xl px-4 py-2.5 text-xs sm:text-sm text-amber-100"
  >
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 font-medium">
        <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.6)]">!</span>
        <span>
          บัญชีของคุณยังไม่ได้ยืนยันอีเมล <strong class="text-amber-300">@rmutp.ac.th</strong> — กรุณายืนยันตัวตนเพื่อเปิดสิทธิ์อัปโหลดผลงานและโต้ตอบในระบบ
        </span>
      </div>
      <NuxtLink
        to="/verify-email"
        class="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-extrabold text-xs transition shadow-[0_0_15px_rgba(245,158,11,0.4)] shrink-0"
      >
        ยืนยันอีเมลเลย →
      </NuxtLink>
    </div>
  </div>
</template>
