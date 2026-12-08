<script setup lang="ts">
import { BookOpen, Heart } from 'lucide-vue-next'
</script>

<template>
  <footer class="border-t border-slate-800 bg-slate-950 pt-12 pb-8 text-slate-400 text-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <!-- Brand -->
        <div class="md:col-span-2 space-y-3">
          <div class="flex items-center space-x-2">
            <div class="w-7 h-7 rounded-lg bg-rmutp-600 flex items-center justify-center text-white">
              <BookOpen class="w-4 h-4" />
            </div>
            <span class="font-bold text-white text-base">RMUTP LaTeX Thesis Studio</span>
          </div>
          <p class="text-slate-400 leading-relaxed max-w-sm">
            ระบบเครื่องมือและเทมเพลตมาตรฐานสำหรับการจัดทำเล่มโครงงานวิจัย
            สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์และเทคโนโลยี
            มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร
          </p>
        </div>

        <!-- Members -->
        <div class="space-y-2">
          <h4 class="font-semibold text-white uppercase tracking-wider text-[11px]">คณะผู้จัดทำ</h4>
          <ul class="space-y-1.5 text-slate-400">
            <li>นายรอซมี เรืองปราชญ์</li>
            <li>นายเอกธนิก รุ่งสว่าง</li>
            <li>นายอนุตร โสรัตยาทร</li>
          </ul>
        </div>

        <!-- Advisors -->
        <div class="space-y-2">
          <h4 class="font-semibold text-white uppercase tracking-wider text-[11px]">อาจารย์ที่ปรึกษา</h4>
          <ul class="space-y-1.5 text-slate-400">
            <li>อาจารย์ ดร.วรภัคย์ นิธิอารยภาคย์</li>
            <li class="pt-2 text-slate-500">ปีการศึกษา 2568</li>
          </ul>
        </div>
      </div>

      <div class="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© 2568 RMUTP Computer Science LaTeX Thesis Template. All rights reserved.</p>
        <div class="flex items-center space-x-1 text-slate-500">
          <span>Built with TypeScript &amp; Vue 3</span>
          <Heart class="w-3.5 h-3.5 text-red-500 fill-red-500 inline ml-1" />
        </div>
      </div>
    </div>
  </footer>
</template>
