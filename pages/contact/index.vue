<script setup lang="ts">
import { ref } from 'vue'

const isSubmitting = ref(false)
const submitted = ref(false)

const contactForm = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
})

const handleSubmit = () => {
  if (!contactForm.value.name || !contactForm.value.email || !contactForm.value.message) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน')
    return
  }

  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    submitted.value = true
    contactForm.value = {
      name: '',
      email: '',
      subject: '',
      message: ''
    }
  }, 1000)
}

useHead({
  title: 'ติดต่อเรา — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-slate-50 min-h-screen font-sans flex flex-col">
    <Navbar />

    <main class="flex-1 max-w-6xl mx-auto w-full pt-28 pb-20 px-6">
      <!-- Section Header -->
      <div class="text-center max-w-2xl mx-auto mb-14">
        <span class="text-xs font-bold font-mono tracking-widest text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full uppercase">
          Contact Us
        </span>
        <h1 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 mb-3">
          ติดต่อเรา คณะวิทยาศาสตร์และเทคโนโลยี
        </h1>
        <p class="text-slate-500 text-sm">
          หากมีข้อสงสัยเกี่ยวกับบทเรียน ชีทสรุป หรือข้อมูลคณาจารย์ สามารถติดต่อเราได้ผ่านช่องทางด้านล่างนี้
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
        <!-- Contact Information Cards (2 cols) -->
        <div class="lg:col-span-2 space-y-5">
          <!-- Card 1: Address -->
          <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
            <div class="w-10 h-10 rounded-2xl bg-yellow-100 text-yellow-700 flex items-center justify-center text-lg mb-4">
              📍
            </div>
            <h3 class="font-heading font-bold text-base text-slate-900 mb-1">
              ที่ตั้งคณะ
            </h3>
            <p class="text-slate-600 text-xs leading-relaxed">
              คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร<br />
              ศูนย์พระนครเหนือ 1381 ถนนพิบูลสงคราม แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพมหานคร 10800
            </p>
          </div>

          <!-- Card 2: Contact Info -->
          <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
            <div class="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center text-lg mb-4">
              📞
            </div>
            <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
              ช่องทางการติดต่อ
            </h3>
            <div class="space-y-2 text-xs text-slate-600">
              <p class="flex items-center gap-2">
                <span class="font-semibold text-slate-800">โทรศัพท์:</span> 02-836-3000
              </p>
              <p class="flex items-center gap-2">
                <span class="font-semibold text-slate-800">อีเมล:</span> sci@rmutp.ac.th
              </p>
              <p class="flex items-center gap-2">
                <span class="font-semibold text-slate-800">เว็บไซต์คณะ:</span> https://sci.rmutp.ac.th
              </p>
            </div>
          </div>

          <!-- Card 3: Hours -->
          <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
            <div class="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg mb-4">
              ⏰
            </div>
            <h3 class="font-heading font-bold text-base text-slate-900 mb-1">
              เวลาทำการ
            </h3>
            <p class="text-slate-600 text-xs">
              วันจันทร์ – วันศุกร์: 08:30 – 16:30 น.<br />
              (หยุดวันเสาร์ - อาทิตย์ และวันหยุดนักขัตฤกษ์)
            </p>
          </div>
        </div>

        <!-- Contact Form (3 cols) -->
        <div class="lg:col-span-3 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
          <h2 class="font-heading text-xl font-bold text-slate-900 mb-2">
            ส่งข้อความถึงเรา
          </h2>
          <p class="text-slate-500 text-xs mb-6">
            กรอกข้อมูลในแบบฟอร์มด้านล่างเพื่อส่งข้อความหรือสอบถามข้อมูลเพิ่มเติม
          </p>

          <div v-if="submitted" class="p-6 bg-green-50 border border-green-200 rounded-2xl text-center">
            <div class="text-3xl mb-2">✅</div>
            <h3 class="font-heading font-bold text-green-800 text-base">ส่งข้อความเรียบร้อยแล้ว!</h3>
            <p class="text-green-600 text-xs mt-1">ขอบคุณสำหรับข้อความ เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุดครับ</p>
            <button
              type="button"
              @click="submitted = false"
              class="mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold transition"
            >
              ส่งข้อความอื่นเพิ่มเติม
            </button>
          </div>

          <form v-else @submit.prevent="handleSubmit" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5">ชื่อ-นามสกุล</label>
                <input
                  v-model="contactForm.name"
                  type="text"
                  required
                  placeholder="เช่น สมชาย ใจดี"
                  class="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-yellow-400 focus:bg-white transition"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5">อีเมลติดต่อกลับ</label>
                <input
                  v-model="contactForm.email"
                  type="email"
                  required
                  placeholder="email@example.com"
                  class="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-yellow-400 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">หัวข้อข้อความ</label>
              <input
                v-model="contactForm.subject"
                type="text"
                placeholder="เช่น สอบถามเรื่องการอัปโหลดชีทสรุป"
                class="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-yellow-400 focus:bg-white transition"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">ข้อความ / รายละเอียด</label>
              <textarea
                v-model="contactForm.message"
                required
                rows="4"
                placeholder="พิมพ์ข้อความที่ต้องการสอบถามที่นี่..."
                class="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-yellow-400 focus:bg-white transition resize-none"
              />
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3 rounded-xl transition text-xs shadow-md active:scale-95 disabled:opacity-50"
            >
              {{ isSubmitting ? 'กำลังส่งข้อความ...' : 'ส่งข้อความติดต่อ' }}
            </button>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>
