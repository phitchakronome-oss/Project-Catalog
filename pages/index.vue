<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowRight, BookOpen, GraduationCap, Users, ExternalLink } from 'lucide-vue-next'

interface SlideItem {
  image: string
  caption: string
  tag: string
}

const heroSlides: SlideItem[] = [
  {
    image: '/images/samo.jpg',
    tag: 'กิจกรรมนักศึกษา',
    caption: 'สโมสรนักศึกษา คณะวิทยาศาสตร์และเทคโนโลยี ประจำปีการศึกษา 2568'
  },
  {
    image: '/images/B-Sci-scaled.jpg',
    tag: 'คณะของเรา',
    caption: 'อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร ศูนย์พระนครเหนือ'
  },
  {
    image: '/images/mark.jpg',
    tag: 'ชีวิตในรั้วมหาวิทยาลัย',
    caption: 'บรรยากาศการเรียนรู้และการทำกิจกรรมร่วมกัน'
  }
]

const currentIndex = ref<number>(0)
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % heroSlides.length
  }, 6000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

useHead({
  title: 'RMUTP.SCI — คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร'
})
</script>

<template>
  <div class="bg-[#FAFAF9] min-h-screen font-sans text-slate-900 pt-16">
    <!-- <Navbar /> -->

    <!-- ================= HERO (SPLIT LAYOUT) ================= -->
    <section class="max-w-7xl mx-auto px-6 pt-10 sm:pt-14 pb-12 sm:pb-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <!-- Left: Editorial Content -->
        <div class="lg:col-span-6 flex flex-col justify-center">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 border border-purple-100 text-rmutp-violet text-xs font-semibold tracking-wide w-fit mb-6">
            <span class="w-1.5 h-1.5 rounded-full bg-rmutp-violet" />
            คณะวิทยาศาสตร์และเทคโนโลยี • มทร.พระนคร
          </div>

          <h1 class="font-heading font-black text-3xl sm:text-4xl lg:text-5xl text-slate-900 tracking-tight leading-[1.2] mb-5">
            พื้นที่แบ่งปันชีทสรุป <br class="hidden sm:inline" />
            <span class="text-rmutp-violet">และคลังความรู้</span> นักศึกษา
          </h1>

          <p class="font-sans text-slate-600 text-sm sm:text-base leading-relaxed mb-8 max-w-lg">
            รวบรวมเอกสารประกอบการเรียน สรุปบทเรียนทุกชั้นปี และข้อมูลคณาจารย์ประจำสาขาวิชา โดยนักศึกษาเพื่อนักศึกษา คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
          </p>

          <div class="flex flex-wrap items-center gap-3">
            <NuxtLink
              to="/project"
              class="bg-rmutp-violet hover:bg-[#47226c] text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow flex items-center gap-2 group active:scale-95"
            >
              <span>สำรวจชีทสรุปทั้งหมด</span>
              <ArrowRight class="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </NuxtLink>

            <NuxtLink
              to="/Allearn_professor"
              class="bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all active:scale-95"
            >
              ทำเนียบคณาจารย์
            </NuxtLink>
          </div>

          <!-- Quick Stats / Editorial Subnotes -->
          <div class="pt-8 mt-8 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-xs text-slate-500">
            <div>
              <span class="block font-heading font-bold text-base sm:text-lg text-slate-900">4 สาขาวิชา</span>
              <span class="text-[11px] leading-tight">วิทยาศาสตร์ประยุกต์</span>
            </div>
            <div>
              <span class="block font-heading font-bold text-base sm:text-lg text-slate-900">PDF สรุปบทเรียน</span>
              <span class="text-[11px] leading-tight">เปิดอ่านฟรีเพื่อการศึกษา</span>
            </div>
            <div>
              <span class="block font-heading font-bold text-base sm:text-lg text-slate-900">ข้อมูลอาจารย์</span>
              <span class="text-[11px] leading-tight">ช่องทางติดต่อทางวิชาการ</span>
            </div>
          </div>
        </div>

        <!-- Right: Framed University Showcase Card -->
        <div class="lg:col-span-6">
          <div class="relative bg-white p-3 rounded-3xl border border-slate-200/80 shadow-md">
            <!-- Image Frame -->
            <div class="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-slate-100">
              <Transition name="fade" mode="out-in">
                <img
                  :key="currentIndex"
                  :src="heroSlides[currentIndex].image"
                  :alt="heroSlides[currentIndex].caption"
                  class="w-full h-full object-cover"
                />
              </Transition>

              <!-- Subtle bottom gradient tag overlay -->
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 sm:p-5 flex flex-col justify-end text-white">
                <span class="text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md px-2 py-0.5 rounded w-fit mb-1">
                  {{ heroSlides[currentIndex].tag }}
                </span>
                <p class="text-xs sm:text-sm font-medium opacity-90 line-clamp-1">
                  {{ heroSlides[currentIndex].caption }}
                </p>
              </div>
            </div>

            <!-- Slide Thumbnails / Indicators -->
            <div class="flex items-center justify-between pt-3 px-2">
              <div class="flex items-center gap-1.5">
                <button
                  v-for="(slide, idx) in heroSlides"
                  :key="idx"
                  @click="currentIndex = idx"
                  class="transition-all duration-300"
                  :class="[
                    currentIndex === idx
                      ? 'w-6 h-1.5 bg-rmutp-violet rounded-full'
                      : 'w-1.5 h-1.5 bg-slate-300 hover:bg-slate-400 rounded-full'
                  ]"
                  :aria-label="`Slide ${idx + 1}`"
                />
              </div>
              <span class="text-[11px] font-mono text-slate-400">
                0{{ currentIndex + 1 }} / 0{{ heroSlides.length }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= FEATURE HIGHLIGHTS (NUMBERED EDITORIAL) ================= -->
    <section class="max-w-7xl mx-auto px-6 py-6 sm:py-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Feature 1 -->
        <div class="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-sm hover:border-rmutp-violet/40 transition-all hover:shadow-md group">
          <div class="flex items-center justify-between mb-4">
            <span class="font-mono text-xs font-bold text-rmutp-violet bg-purple-50 px-2.5 py-1 rounded-md">01</span>
            <div class="w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-purple-50 text-slate-500 group-hover:text-rmutp-violet flex items-center justify-center transition-colors">
              <BookOpen class="w-4 h-4" />
            </div>
          </div>
          <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
            คลังชีทสรุปบทเรียน
          </h3>
          <p class="text-slate-500 text-xs leading-relaxed">
            รวบรวมเอกสารการเรียนและสรุปเนื้อหาจากนักศึกษาทุกชั้นปี เข้าถึงไฟล์ PDF เพื่อทบทวนบทเรียนได้สะดวกทุกที่ทุกเวลา
          </p>
        </div>

        <!-- Feature 2 -->
        <div class="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-sm hover:border-rmutp-violet/40 transition-all hover:shadow-md group">
          <div class="flex items-center justify-between mb-4">
            <span class="font-mono text-xs font-bold text-rmutp-violet bg-purple-50 px-2.5 py-1 rounded-md">02</span>
            <div class="w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-purple-50 text-slate-500 group-hover:text-rmutp-violet flex items-center justify-center transition-colors">
              <GraduationCap class="w-4 h-4" />
            </div>
          </div>
          <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
            ข้อมูลคณาจารย์ประจำสาขา
          </h3>
          <p class="text-slate-500 text-xs leading-relaxed">
            ค้นหาอาจารย์ผู้สอน รายวิชาที่รับผิดชอบ และช่องทางการติดต่อ เพื่ออำนวยความสะดวกในการปรึกษาเชิงวิชาการ
          </p>
        </div>

        <!-- Feature 3 -->
        <div class="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-sm hover:border-rmutp-violet/40 transition-all hover:shadow-md group">
          <div class="flex items-center justify-between mb-4">
            <span class="font-mono text-xs font-bold text-rmutp-violet bg-purple-50 px-2.5 py-1 rounded-md">03</span>
            <div class="w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-purple-50 text-slate-500 group-hover:text-rmutp-violet flex items-center justify-center transition-colors">
              <Users class="w-4 h-4" />
            </div>
          </div>
          <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
            แบ่งปันความรู้ร่วมกัน
          </h3>
          <p class="text-slate-500 text-xs leading-relaxed">
            นักศึกษาสามารถเข้าสู่ระบบเพื่ออัปโหลดชีทสรุปของตนเอง และส่งต่อความรู้ให้แก่เพื่อนๆ ในคณะได้อย่างเสรี
          </p>
        </div>
      </div>
    </section>

    <!-- ================= RECOMMENDED SHEETS SECTION ================= -->
    <section class="py-12 sm:py-16 px-6 max-w-7xl mx-auto">
      <div class="flex justify-between items-end mb-8 flex-wrap gap-4 border-b border-slate-200 pb-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="w-2 h-2 rounded-full bg-rmutp-amber" />
            <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
              Study Materials
            </span>
          </div>
          <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
            ชีทสรุปแนะนำล่าสุด
          </h2>
        </div>
        <NuxtLink
          to="/project"
          class="text-xs font-bold text-rmutp-violet hover:text-rmutp-purple flex items-center gap-1.5 group"
        >
          <span>ดูคลังชีททั้งหมดในระบบ</span>
          <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </NuxtLink>
      </div>

      <!-- Live SheetGrid Component -->
      <SheetGrid />
    </section>

    <!-- ================= PROFESSORS SECTION ================= -->
    <section class="py-6 sm:py-10 px-6 max-w-7xl mx-auto">
      <div class="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm">
        <div class="flex justify-between items-end mb-8 flex-wrap gap-4 border-b border-slate-100 pb-4">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="w-2 h-2 rounded-full bg-rmutp-violet" />
              <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
                Faculty Members
              </span>
            </div>
            <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
              คณาจารย์ประจำคณะ
            </h2>
          </div>
          <NuxtLink
            to="/Allearn_professor"
            class="text-xs font-bold text-rmutp-violet hover:text-rmutp-purple flex items-center gap-1.5 group"
          >
            <span>ดูรายชื่ออาจารย์ทั้งหมด</span>
            <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </NuxtLink>
        </div>

        <!-- Live ProfessorList Component -->
        <ProfessorList />
      </div>
    </section>

    <!-- ================= ABOUT FACULTY ================= -->
    <section class="py-12 px-6 max-w-7xl mx-auto pb-20">
      <div class="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-sm flex flex-col md:flex-row gap-10 items-center overflow-hidden">
        <div class="md:w-1/2 space-y-4">
          <div class="inline-flex items-center gap-2 bg-white/10 text-white/90 text-xs font-medium px-3 py-1 rounded-md">
            <span>🏛️</span> ข้อมูลทั่วไป
          </div>
          <h2 class="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
            คณะวิทยาศาสตร์และเทคโนโลยี <br />
            <span class="text-rmutp-amber">มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร</span>
          </h2>
          <p class="text-slate-300 text-xs sm:text-sm leading-relaxed">
            คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร มุ่งเน้นการจัดการศึกษาเพื่อผลิตบัณฑิตนักปฏิบัติที่มีคุณธรรม เชี่ยวชาญด้านวิทยาศาสตร์ประยุกต์และเทคโนโลยี สามารถสร้างสรรค์นวัตกรรมและตอบสนองความต้องการของสังคมและภาคอุตสาหกรรม
          </p>
          <div class="pt-2 flex flex-wrap items-center gap-3">
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 px-5 py-2.5 rounded-xl font-semibold text-xs transition"
            >
              <span>ติดต่อคณะ</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
            <a
              href="https://sci.rmutp.ac.th"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-2 transition"
            >
              <span>เว็บไซต์ทางการคณะ</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>

        <div class="md:w-1/2 w-full">
          <img
            src="/images/B-Sci-scaled.jpg"
            alt="อาคารคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
            class="rounded-2xl w-full h-64 sm:h-72 object-cover border border-white/10 shadow-lg"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

