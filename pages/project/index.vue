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
        <div class="mb-10 flex items-end justify-between">
          <div>
            <h2 class="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-normal">
              ชีทแนะนำ<span class="text-yellow-500">ล่าสุด</span>
            </h2>
            <p class="text-slate-500 font-medium text-sm mt-2">
              เอกสารและสรุปบทเรียนยอดนิยมสำหรับนักศึกษา
            </p>
          </div>
        </div>

        <!-- เรียกใช้ SheetGrid component -->
        <SheetGrid />
      </section>
    </main>
  </div>
</template>
