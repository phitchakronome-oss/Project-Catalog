<script setup lang="ts">
// Page meta / title
useHead({
  title: 'โปรเจคต์ — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-slate-50 min-h-screen text-black font-sans">
    <Navbar />
    <main class="pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <!-- ส่วนหัวข้อแนะนำ -->
      <section>
        <div class="mb-12 flex items-end justify-between">
          <div>
            <h2 class="text-5xl font-black italic uppercase tracking-tighter">
              ชีทแนะนำ<span class="text-yellow-500">ล่าสุด.</span>
            </h2>
            <p class="text-slate-400 font-bold text-sm mt-2 uppercase tracking-widest">
              Recommended for your success
            </p>
          </div>
        </div>

        <!-- เรียกใช้ SheetGrid component -->
        <SheetGrid />
      </section>
    </main>
  </div>
</template>
