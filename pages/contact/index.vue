<script setup lang="ts">
import { ref } from 'vue'
import {
  MapPin,
  Phone,
  PhoneCall,
  Mail,
  Clock,
  Globe,
  Building2,
  ExternalLink,
  Copy,
  Check,
  Navigation,
  Bus,
  Train,
  Car,
  Ship,
  ChevronDown,
  HelpCircle,
  ArrowUpRight,
  Sparkles
} from 'lucide-vue-next'
import { useLanguage } from '~/composables/useLanguage'

const { t, currentLang } = useLanguage()

// State for copy feedback
const copiedKey = ref<string | null>(null)

const copyToClipboard = async (text: string, key: string) => {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) {
        copiedKey.value = null
      }
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

// State for FAQs accordion
const openFaq = ref<number | null>(0)
const toggleFaq = (index: number) => {
  openFaq.value = openFaq.value === index ? null : index
}

// Travel options
const travelOptions = [
  {
    title: 'รถไฟฟ้า MRT',
    subtitle: 'สายสีม่วง และสายสีน้ำเงิน',
    icon: Train,
    badge: 'MRT Station',
    badgeColor: 'bg-purple-50 text-purple-700 border border-purple-200',
    details: 'MRT สายสีม่วง ลงสถานีวงศ์สว่าง (ทางออก 1) ต่อรถประจำทาง 5 นาที หรือ MRT สายสีน้ำเงิน ลงสถานีบางโพ / สถานีเตาปูน ต่อรถประจำทาง'
  },
  {
    title: 'รถโดยสารประจำทาง ขสมก.',
    subtitle: 'ผ่านหน้ามหาวิทยาลัย',
    icon: Bus,
    badge: 'Bus Routes',
    badgeColor: 'bg-blue-50 text-blue-700 border border-blue-200',
    details: 'สาย 32, 33, 64, 90, 117, 203 ลงป้ายหน้ามหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร ศูนย์พระนครเหนือ หรือสะพานพระราม 7'
  },
  {
    title: 'เรือด่วนเจ้าพระยา',
    subtitle: 'ท่าเรือพระราม 7 / วัดสร้อยทอง',
    icon: Ship,
    badge: 'Boat Pier',
    badgeColor: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
    details: 'เรือด่วนเจ้าพระยา (ธงส้ม / ธงเหลือง) ขึ้นที่ท่าเรือสะพานพระราม 7 แล้วเดินหรือต่อรถมายังมหาวิทยาลัยประมาณ 500 เมตร'
  },
  {
    title: 'รถยนต์ส่วนบุคคล',
    subtitle: 'มีที่จอดรถรองรับผู้มาติดต่อ',
    icon: Car,
    badge: 'Parking Available',
    badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200',
    details: 'เดินทางผ่านถนนพิบูลสงครามหรือถนนประชาราษฎร์ 1 มุ่งหน้าสะพานพระราม 7 มีอาคารจอดรถภายในมหาวิทยาลัยสำหรับผู้มาติดต่อราชการ'
  }
]

// FAQs
const faqs = [
  {
    question: 'หากต้องการขอใบรับรองผลการเรียน (Transcript) หรือเอกสารการศึกษา ต้องติดต่อแผนกไหน?',
    answer: 'สามารถติดต่อได้ที่ งานบริการการศึกษาและพัฒนาหลักสูตร อาคารคณะวิทยาศาสตร์และเทคโนโลยี ชั้น 2 (โทร. 0 2836 3000 ต่อ 4117-4118) หรือยื่นคำร้องผ่านระบบบริการการศึกษาออนไลน์ของมหาวิทยาลัยได้ในวันและเวลาราชการ'
  },
  {
    question: 'ผู้มาติดต่อจากภายนอกสามารถนำรถยนต์เข้ามาจอดภายในมหาวิทยาลัยได้หรือไม่?',
    answer: 'มหาวิทยาลัยมีพื้นที่และอาคารจอดรถรองรับผู้มาติดต่อราชการ โดยติดต่อเจ้าหน้าที่รักษาความปลอดภัยบริเวณป้อมทางเข้ามหาวิทยาลัยเพื่อแลกบัตรและรับคำแนะนำจุดจอดรถ'
  },
  {
    question: 'ต้องการติดต่อสอบถามเรื่องทุนการศึกษา หรือกองทุน กยศ. / กรอ. ได้ที่ฝ่ายใด?',
    answer: 'สามารถติดต่อได้ที่ ฝ่ายกิจการนักศึกษาและแนะแนว ชั้น 2 อาคารคณะวิทยาศาสตร์ฯ หรือโทร 0 2836 3000 ต่อ 4119 และสามารถติดตามประกาศทุนการศึกษาใหม่ๆ ได้ทางเพจสโมสรนักศึกษา'
  },
  {
    question: 'หากพบปัญหาในการเข้าใช้งานระบบคลังชีทสรุป หรือต้องการแนะนำข้อมูล ทำอย่างไร?',
    answer: 'สามารถติดต่อทีมงานผู้ดูแลระบบผ่านศูนย์เทคโนโลยีสารสนเทศและการเรียนรู้ โทร 0 2836 3000 ต่อ 4120 หรือส่งอีเมลมาที่ itsupport.sci@rmutp.ac.th'
  }
]

// Online channels
const socialChannels = [
  {
    name: 'คณะวิทยาศาสตร์และเทคโนโลยี',
    platform: 'Facebook Page',
    handle: '@sci.rmutp',
    url: 'https://www.facebook.com/sci.rmutp',
    icon: Globe,
    color: 'hover:border-blue-400 hover:bg-blue-50/50'
  },
  {
    name: 'สโมสรนักศึกษา คณะวิทยาศาสตร์ฯ',
    platform: 'Facebook Page',
    handle: 'สโมสรนักศึกษา วท. มทร.พระนคร',
    url: 'https://www.facebook.com/SMOSCIRMUTP',
    icon: Sparkles,
    color: 'hover:border-purple-400 hover:bg-purple-50/50'
  },
  {
    name: 'เว็บไซต์ทางการของคณะ',
    platform: 'Official Faculty Website',
    handle: 'sci.rmutp.ac.th',
    url: 'https://sci.rmutp.ac.th',
    icon: ExternalLink,
    color: 'hover:border-amber-400 hover:bg-amber-50/50'
  },
  {
    name: 'เว็บไซต์มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
    platform: 'RMUTP Portal',
    handle: 'rmutp.ac.th',
    url: 'https://www.rmutp.ac.th',
    icon: Building2,
    color: 'hover:border-slate-400 hover:bg-slate-50'
  }
]

useHead({
  title: 'ติดต่อเรา — คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร'
})
</script>

<template>
  <div class="bg-[#FAFAF9] min-h-screen font-sans text-slate-900 flex flex-col selection:bg-purple-200 selection:text-rmutp-violet">
    <!-- Toast Notification for Copy -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 translate-y-3"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-3"
    >
      <div
        v-if="copiedKey"
        class="fixed bottom-6 right-6 z-[120] bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700"
      >
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <Check class="w-4 h-4 text-emerald-400" />
        <span>คัดลอกข้อมูลลงคลิปบอร์ดแล้ว!</span>
      </div>
    </Transition>

    <main class="flex-1 w-full pt-10 sm:pt-14 pb-20">
      <!-- ================= HERO SECTION ================= -->
      <section class="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-purple-50/20 to-transparent pb-16 pt-4">
        <!-- Background Glow Accent -->
        <div class="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-gradient-to-r from-purple-200/40 via-amber-200/30 to-purple-200/40 blur-3xl pointer-events-none rounded-full" />

        <div class="max-w-6xl mx-auto px-6 relative z-10">
          <div class="text-center max-w-3xl mx-auto">
            <!-- Badge -->
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-xs mb-5">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span class="text-[11px] font-bold font-mono tracking-widest text-slate-700 uppercase">
                Contact & Information
              </span>
              <span class="text-slate-300">|</span>
              <span class="text-[11px] font-semibold text-rmutp-violet">
                RMUTP.SCI
              </span>
            </div>

            <!-- Title -->
            <h1 class="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-4">
              <span v-if="currentLang === 'en'">Contact Us <span class="text-transparent bg-clip-text bg-gradient-to-r from-rmutp-violet via-purple-700 to-rmutp-amber">Faculty of Science and Technology</span></span>
              <span v-else>ติดต่อเรา <span class="text-transparent bg-clip-text bg-gradient-to-r from-rmutp-violet via-purple-700 to-rmutp-amber">คณะวิทยาศาสตร์และเทคโนโลยี</span></span>
            </h1>

            <!-- Subtitle -->
            <p class="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-8">
              {{ t('contact.subtitle') }}
            </p>

            <!-- Quick Action Pills -->
            <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs">
              <a
                href="#map-section"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 text-white font-medium hover:bg-slate-800 transition active:scale-95 shadow-xs"
              >
                <Navigation class="w-3.5 h-3.5 text-amber-400" />
                <span>{{ t('contact.btnDirections') }}</span>
              </a>

              <a
                href="tel:028363000"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-700 font-medium hover:border-slate-300 hover:bg-slate-50 transition active:scale-95 shadow-xs"
              >
                <PhoneCall class="w-3.5 h-3.5 text-rmutp-violet" />
                <span>{{ t('contact.btnCall') }}</span>
              </a>

              <div class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 font-medium">
                <Clock class="w-3.5 h-3.5 text-emerald-600" />
                <span>{{ t('contact.hoursPill') }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="max-w-6xl mx-auto px-6 pt-12 space-y-16">
        <!-- ================= 4 PRIMARY CONTACT CARDS ================= -->
        <section>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <!-- Card 1: Address -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 text-rmutp-violet flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  <MapPin class="w-6 h-6 text-rmutp-violet" />
                </div>
                <div class="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-600 mb-1">
                  Location
                </div>
                <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
                  {{ t('contact.cardLocation') }}
                </h3>
                <p class="text-slate-600 text-xs leading-relaxed mb-4">
                  {{ t('contact.locationDetail') }}
                </p>
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  @click="copyToClipboard('1381 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพมหานคร 10800', 'addr')"
                  class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium transition"
                >
                  <component :is="copiedKey === 'addr' ? Check : Copy" class="w-3.5 h-3.5" :class="copiedKey === 'addr' ? 'text-emerald-600' : 'text-slate-500'" />
                  <span>{{ copiedKey === 'addr' ? (currentLang === 'en' ? 'Copied' : 'คัดลอกแล้ว') : (currentLang === 'en' ? 'Copy Address' : 'คัดลอกที่อยู่') }}</span>
                </button>
                <a
                  href="#map-section"
                  class="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-rmutp-violet transition"
                  :title="currentLang === 'en' ? 'View Map' : 'ดูแผนที่'"
                >
                  <Navigation class="w-4 h-4" />
                </a>
              </div>
            </div>

            <!-- Card 2: Phone -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  <PhoneCall class="w-6 h-6 text-amber-600" />
                </div>
                <div class="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-600 mb-1">
                  Telephone
                </div>
                <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
                  {{ t('contact.cardPhone') }}
                </h3>
                <div class="space-y-1 text-xs text-slate-600 mb-4">
                  <p class="font-semibold text-slate-900 text-sm">0 2836 3000</p>
                  <p class="text-[11px] text-slate-500">• {{ t('contact.phoneDetail1') }}</p>
                  <p class="text-[11px] text-slate-500">• {{ t('contact.phoneDetail2') }}</p>
                </div>
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center gap-2">
                <a
                  href="tel:028363000"
                  class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold transition shadow-xs"
                >
                  <Phone class="w-3.5 h-3.5" />
                  <span>{{ currentLang === 'en' ? 'Call Now' : 'โทรออกทันที' }}</span>
                </a>
                <button
                  type="button"
                  @click="copyToClipboard('028363000', 'phone')"
                  class="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition"
                  :title="currentLang === 'en' ? 'Copy Phone' : 'คัดลอกเบอร์โทร'"
                >
                  <component :is="copiedKey === 'phone' ? Check : Copy" class="w-4 h-4" :class="copiedKey === 'phone' ? 'text-emerald-600' : 'text-slate-500'" />
                </button>
              </div>
            </div>

            <!-- Card 3: Email -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  <Mail class="w-6 h-6 text-blue-600" />
                </div>
                <div class="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-600 mb-1">
                  Email Contact
                </div>
                <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
                  {{ t('contact.cardEmail') }}
                </h3>
                <div class="space-y-1 text-xs text-slate-600 mb-4">
                  <p class="font-semibold text-slate-900 break-all">sci@rmutp.ac.th</p>
                  <p class="text-[11px] text-slate-500 break-all">saraban.sci@rmutp.ac.th</p>
                  <p class="text-[11px] text-slate-400">{{ currentLang === 'en' ? 'Official Documentation & Liaison' : 'สำหรับงานสารบรรณและประสานงาน' }}</p>
                </div>
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center gap-2">
                <a
                  href="mailto:sci@rmutp.ac.th"
                  class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition"
                >
                  <Mail class="w-3.5 h-3.5" />
                  <span>{{ currentLang === 'en' ? 'Send Email' : 'ส่งอีเมล' }}</span>
                </a>
                <button
                  type="button"
                  @click="copyToClipboard('sci@rmutp.ac.th', 'email')"
                  class="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition"
                  :title="currentLang === 'en' ? 'Copy Email' : 'คัดลอกอีเมล'"
                >
                  <component :is="copiedKey === 'email' ? Check : Copy" class="w-4 h-4" :class="copiedKey === 'email' ? 'text-emerald-600' : 'text-slate-500'" />
                </button>
              </div>
            </div>

            <!-- Card 4: Hours -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  <Clock class="w-6 h-6 text-emerald-600" />
                </div>
                <div class="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-600 mb-1">
                  Working Hours
                </div>
                <h3 class="font-heading font-bold text-base text-slate-900 mb-2">
                  {{ t('contact.cardHours') }}
                </h3>
                <div class="space-y-1.5 text-xs text-slate-600 mb-4">
                  <p class="font-semibold text-slate-900">{{ currentLang === 'en' ? 'Monday – Friday' : 'วันจันทร์ – วันศุกร์' }}</p>
                  <p class="text-xs text-slate-700 font-mono">{{ currentLang === 'en' ? '08:30 AM – 04:30 PM' : '08:30 – 16:30 น.' }}</p>
                  <p class="text-[11px] text-slate-400">{{ t('contact.hoursClosed') }}</p>
                </div>
              </div>

              <div class="pt-3 border-t border-slate-100">
                <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-semibold w-full justify-center">
                  <span class="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>{{ currentLang === 'en' ? 'Open on Official Business Days' : 'เปิดบริการวันและเวลาราชการ' }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ================= MAP & TRAVEL GUIDE ================= -->
        <section id="map-section" class="scroll-mt-28">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <div class="flex items-center gap-2 mb-1.5">
                <span class="w-2 h-2 rounded-full bg-rmutp-amber" />
                <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
                  Campus Navigation
                </span>
              </div>
              <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                แผนที่และการเดินทางมายังคณะ
              </h2>
            </div>
            <p class="text-slate-500 text-xs sm:text-sm max-w-md">
              ศูนย์พระนครเหนือ ตั้งอยู่ใกล้สะพานพระราม 7 เดินทางสะดวกได้หลากหลายเส้นทาง
            </p>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <!-- Map Container (7 cols) -->
            <div class="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col">
              <div class="relative w-full h-[320px] sm:h-[400px] lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <iframe
                  title="แผนที่คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3874.6521575239126!2d100.5117961!3d13.8210389!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e29b930d6323cf%3A0x6bfa3bb63ae4ea8e!2z4LiE4LiT4Liw4Lin4Li04LiX4Lii4Liy4Lio4Liy4Liq4LiV4Lij4LmM4LmA4Lil4Liw4LmA4LiX4LiE4LmC4LiZ4LmC4Lil4Lii4Li1IOC4oeC4q-C4su4guC4o-C4suC4iuC4oeC4h-C4hOC4pOC4o-C4sOC4meC4hOC4oyAo4Lio4Li54LiZ4Lii4LmMIOC4nOC4o-C4sOC4meC4hOC4o-C4meC5gOC4q-C4tOC4rSk!5e0!3m2!1sth!2sth!4v1700000000000!5m2!1sth!2sth"
                  class="w-full h-full border-0"
                  allowfullscreen="false"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                />
              </div>

              <!-- Map Footer Bar -->
              <div class="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div class="flex items-center gap-2 text-slate-600">
                  <MapPin class="w-4 h-4 text-rmutp-violet shrink-0" />
                  <span class="truncate">มทร.พระนคร ศูนย์พระนครเหนือ (ใกล้เชิงสะพานพระราม 7)</span>
                </div>
                <a
                  href="https://maps.google.com/?cid=7780655060769434254"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium transition active:scale-95 shrink-0"
                >
                  <span>เปิดบน Google Maps</span>
                  <ExternalLink class="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <!-- Travel Methods (5 cols) -->
            <div class="lg:col-span-5 flex flex-col gap-3.5">
              <div
                v-for="opt in travelOptions"
                :key="opt.title"
                class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:border-slate-300 transition"
              >
                <div class="flex items-start gap-3.5">
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="opt.badgeColor">
                    <component :is="opt.icon" class="w-5 h-5" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <h4 class="font-heading font-bold text-sm text-slate-900">
                        {{ opt.title }}
                      </h4>
                      <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md" :class="opt.badgeColor">
                        {{ opt.badge }}
                      </span>
                    </div>
                    <p class="text-[11px] font-medium text-slate-500 mb-1.5">
                      {{ opt.subtitle }}
                    </p>
                    <p class="text-slate-600 text-xs leading-relaxed">
                      {{ opt.details }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ================= SOCIAL & ONLINE CHANNELS ================= -->
        <section>
          <div class="text-center max-w-xl mx-auto mb-8">
            <div class="inline-flex items-center gap-2 mb-2">
              <span class="w-2 h-2 rounded-full bg-emerald-500" />
              <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
                Online Presence
              </span>
            </div>
            <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              ช่องทางออนไลน์และโซเชียลมีเดีย
            </h2>
            <p class="text-slate-500 text-xs sm:text-sm mt-1">
              ติดตามข่าวสาร ประกาศผลการเรียน กิจกรรม และอัปเดตสำคัญได้ผ่านช่องทางอย่างเป็นทางการ
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              v-for="ch in socialChannels"
              :key="ch.name"
              :href="ch.url"
              target="_blank"
              rel="noopener noreferrer"
              class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs transition-all duration-200 flex flex-col justify-between group"
              :class="ch.color"
            >
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition">
                    <component :is="ch.icon" class="w-4 h-4" />
                  </div>
                  <ArrowUpRight class="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </div>
                <div class="text-[11px] font-mono text-slate-400 mb-1">
                  {{ ch.platform }}
                </div>
                <h3 class="font-heading font-bold text-sm text-slate-900 mb-1 group-hover:text-rmutp-violet transition">
                  {{ ch.name }}
                </h3>
              </div>
              <p class="text-xs text-slate-500 pt-3 border-t border-slate-100 mt-2 truncate font-mono">
                {{ ch.handle }}
              </p>
            </a>
          </div>
        </section>

        <!-- ================= FAQ SECTION ================= -->
        <section class="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
          <div class="max-w-2xl mx-auto text-center mb-8">
            <div class="inline-flex items-center gap-2 mb-2">
              <HelpCircle class="w-4 h-4 text-rmutp-violet" />
              <span class="text-xs font-bold font-mono uppercase tracking-wider text-slate-500">
                FAQ
              </span>
            </div>
            <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              คำถามที่พบบ่อย (FAQs)
            </h2>
            <p class="text-slate-500 text-xs sm:text-sm mt-1">
              คำตอบสำหรับข้อสงสัยที่พบบ่อยเกี่ยวกับการติดต่อและบริการต่างๆ ของคณะ
            </p>
          </div>

          <div class="max-w-3xl mx-auto space-y-3">
            <div
              v-for="(faq, idx) in faqs"
              :key="faq.question"
              class="border border-slate-200/80 rounded-2xl overflow-hidden transition"
              :class="openFaq === idx ? 'bg-purple-50/20 border-purple-200' : 'bg-white hover:border-slate-300'"
            >
              <button
                type="button"
                @click="toggleFaq(idx)"
                class="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-heading font-bold text-sm text-slate-900"
              >
                <span class="flex items-center gap-3">
                  <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs flex items-center justify-center shrink-0 font-mono">
                    {{ idx + 1 }}
                  </span>
                  <span>{{ faq.question }}</span>
                </span>
                <ChevronDown
                  class="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200"
                  :class="{ 'rotate-180 text-rmutp-violet': openFaq === idx }"
                />
              </button>

              <div
                v-show="openFaq === idx"
                class="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed pl-14"
              >
                {{ faq.answer }}
              </div>
            </div>
          </div>
        </section>

        <!-- ================= BOTTOM BANNER ================= -->
        <section class="rounded-3xl bg-gradient-to-r from-rmutp-violet via-purple-900 to-slate-900 text-white p-8 sm:p-10 relative overflow-hidden shadow-md">
          <div class="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
          
          <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div class="text-center md:text-left space-y-2 max-w-xl">
              <span class="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-3 py-1 rounded-full">
                Faculty of Science and Technology
              </span>
              <h3 class="font-heading text-2xl sm:text-3xl font-extrabold text-white">
                ต้องการสอบถามข้อมูลเพิ่มเติม?
              </h3>
              <p class="text-purple-200 text-xs sm:text-sm leading-relaxed">
                คณาจารย์และเจ้าหน้าที่ยินดีให้ข้อมูลและต้อนรับทุกท่านในวันและเวลาราชการ ณ ศูนย์พระนครเหนือ
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="tel:028363000"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-bold transition shadow-sm active:scale-95"
              >
                <PhoneCall class="w-4 h-4" />
                <span>โทร 0 2836 3000</span>
              </a>
              <a
                href="mailto:sci@rmutp.ac.th"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition active:scale-95 backdrop-blur-sm"
              >
                <Mail class="w-4 h-4" />
                <span>ส่งอีเมลถึงคณะ</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
