<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import {
  Send,
  Bot,
  Sparkles,
  RotateCcw,
  User,
  HelpCircle,
  Building2,
  ShieldCheck,
  ChevronRight,
  Globe,
  ExternalLink
} from 'lucide-vue-next'
import { formatChatMarkdown } from '~/utils/formatChatMarkdown'

interface SourceItem {
  title: string
  url: string
}

interface ChatMessage {
  role: 'user' | 'model'
  text: string
  time?: string
  sources?: SourceItem[]
}

const inputMessage = ref<string>('')
const isLoading = ref<boolean>(false)
const messagesContainer = ref<HTMLDivElement | null>(null)
const inputField = ref<HTMLInputElement | null>(null)

const suggestedQuestions = [
  'หลักสูตรของคณะวิทย์มีสาขาอะไรบ้าง?',
  'การเดินทางมาศูนย์พระนครเหนือ (สะพานพระราม 7)?',
  'ติดต่อฝ่ายบริการการศึกษาและขอเอกสารการศึกษา?',
  'เวลาทำการและช่องทางการติดต่อของคณะ?',
  'มีทุนการศึกษาหรือกิจกรรมอะไรบ้างใน มทร.พระนคร?'
]

const messages = ref<ChatMessage[]>([])

const getCurrentTime = () => {
  const now = new Date()
  return now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const clearChat = () => {
  messages.value = []
}

const sendMessage = async (textToSend?: string) => {
  const content = (textToSend || inputMessage.value).trim()
  if (!content || isLoading.value) return

  messages.value.push({
    role: 'user',
    text: content,
    time: getCurrentTime()
  })

  inputMessage.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    const payload = messages.value.map((m) => ({
      role: m.role,
      text: m.text
    }))

    const data = await $fetch<{ reply: string; isError?: boolean; sources?: SourceItem[] }>('/api/chat', {
      method: 'POST',
      body: {
        messages: payload
      }
    })

    messages.value.push({
      role: 'model',
      text: data.reply || 'ขออภัยครับ ไม่สามารถสร้างคำตอบได้ในขณะนี้',
      sources: data.sources,
      time: getCurrentTime()
    })
  } catch (err: any) {
    messages.value.push({
      role: 'model',
      text: 'ขออภัยครับ เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง',
      time: getCurrentTime()
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

onMounted(() => {
  inputField.value?.focus()
})

useHead({
  title: 'AI ถาม-ตอบ คณะวิทยาศาสตร์และเทคโนโลยี — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-[#FAFAF9] min-h-screen pt-24 pb-16 px-4 sm:px-6">
    <div class="max-w-4xl mx-auto flex flex-col h-[82vh]">
      <!-- Header Section -->
      <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rmutp-violet to-purple-800 text-white flex items-center justify-center font-bold shadow-md shadow-purple-500/10">
            <Bot class="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="font-heading font-black text-lg sm:text-xl text-slate-900 tracking-tight">
                SCI Assistant (AI ถาม-ตอบ)
              </h1>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-rmutp-violet border border-purple-200">
                RMUTP.AI
              </span>
            </div>
            <p class="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              พร้อมให้บริการข้อมูลเฉพาะ คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
            </p>
          </div>
        </div>

        <div class="flex items-center">
          <button
            type="button"
            @click="clearChat"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 transition cursor-pointer"
            title="ล้างข้อความทั้งหมด"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>ล้างบทสนทนา</span>
          </button>
        </div>
      </div>

      <!-- Chat Container -->
      <div class="flex-1 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
        <!-- Messages Area -->
        <div
          ref="messagesContainer"
          class="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/50 text-xs sm:text-sm"
        >
          <!-- Empty State / Welcome Screen -->
          <div v-if="messages.length === 0" class="max-w-2xl mx-auto py-8 space-y-6">
            <div class="text-center space-y-2">
              <div class="inline-flex items-center justify-center w-14 h-14 rounded-3xl bg-purple-100 text-rmutp-violet mb-2">
                <Sparkles class="w-7 h-7 text-rmutp-violet" />
              </div>
              <h2 class="font-heading font-extrabold text-xl sm:text-2xl text-slate-900">
                สวัสดีครับ มีเรื่องอะไรให้ผมช่วยไหมครับ?
              </h2>
              <p class="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                ถามข้อมูลเกี่ยวกับหลักสูตร คณาจารย์ การเดินทาง การรับสมัครนักศึกษา หรือบริการต่างๆ ของคณะวิทย์ มทร.พระนคร ได้ทันที
              </p>
            </div>

            <div class="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-3">
              <ShieldCheck class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div class="leading-relaxed">
                <span class="font-bold">ระบบตีกรอบการตอบคำถาม:</span>
                AI ตัวนี้ถูกตั้งค่าให้ตอบคำถามเฉพาะข้อมูลที่เกี่ยวข้องกับคณะวิทยาศาสตร์และเทคโนโลยี และ มทร.พระนคร เท่านั้น หากถามเรื่องทั่วไปที่ไม่เกี่ยวข้อง ระบบจะปฏิเสธอย่างสุภาพครับ
              </div>
            </div>

            <!-- Suggested Questions Grid -->
            <div class="space-y-2.5">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block ml-1">
                ลองเลือกคำถามที่พบบ่อย
              </span>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  v-for="(q, idx) in suggestedQuestions"
                  :key="idx"
                  type="button"
                  @click="sendMessage(q)"
                  class="p-3.5 rounded-2xl bg-white hover:bg-purple-50/60 border border-slate-200/80 hover:border-purple-200 text-slate-700 hover:text-rmutp-violet transition text-left text-xs font-medium flex items-center justify-between group shadow-2xs cursor-pointer"
                >
                  <span class="line-clamp-2">{{ q }}</span>
                  <ChevronRight class="w-4 h-4 text-slate-300 group-hover:text-rmutp-violet shrink-0 ml-2 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>

          <!-- Message Bubbles -->
          <template v-else>
            <div
              v-for="(msg, index) in messages"
              :key="index"
              :class="['flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start']"
            >
              <!-- AI Icon -->
              <div
                v-if="msg.role === 'model'"
                class="w-8 h-8 rounded-xl bg-rmutp-violet text-white flex items-center justify-center shrink-0 shadow-xs mt-1"
              >
                <Bot class="w-4 h-4 text-amber-300" />
              </div>

              <!-- Bubble -->
              <div
                :class="[
                  'max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 leading-relaxed text-xs sm:text-sm whitespace-pre-wrap break-words shadow-2xs',
                  msg.role === 'user'
                    ? 'bg-rmutp-violet text-white rounded-tr-xs font-medium'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'
                ]"
              >
                <div v-if="msg.role === 'model'" v-html="formatChatMarkdown(msg.text)" />
                <div v-else>{{ msg.text }}</div>

                <!-- Web Search Sources -->
                <div v-if="msg.sources && msg.sources.length > 0" class="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                  <div class="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                    <Globe class="w-3 h-3 text-rmutp-violet" />
                    <span>ข้อมูลอ้างอิงจากการค้นหาเว็บ:</span>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <a
                      v-for="(source, sIdx) in msg.sources"
                      :key="sIdx"
                      :href="source.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-rmutp-violet text-[11px] font-medium border border-purple-200/60 transition max-w-[280px] truncate"
                      :title="source.title"
                    >
                      <span class="truncate">{{ source.title }}</span>
                      <ExternalLink class="w-2.5 h-2.5 shrink-0" />
                    </a>
                  </div>
                </div>

                <div
                  v-if="msg.time"
                  :class="[
                    'text-[10px] mt-2 font-mono',
                    msg.role === 'user' ? 'text-purple-200 text-right' : 'text-slate-400'
                  ]"
                >
                  {{ msg.time }}
                </div>
              </div>

              <!-- User Icon -->
              <div
                v-if="msg.role === 'user'"
                class="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs mt-1"
              >
                <User class="w-4 h-4" />
              </div>
            </div>
          </template>

          <!-- Loading Indicator -->
          <div v-if="isLoading" class="flex gap-3 justify-start items-center">
            <div class="w-8 h-8 rounded-xl bg-rmutp-violet text-white flex items-center justify-center shrink-0 shadow-xs">
              <Bot class="w-4 h-4 text-amber-300" />
            </div>
            <div class="bg-white border border-slate-200/80 rounded-2xl rounded-tl-xs px-5 py-3.5 shadow-2xs flex items-center gap-2">
              <span class="w-2 h-2 bg-rmutp-violet rounded-full animate-bounce" />
              <span class="w-2 h-2 bg-rmutp-violet rounded-full animate-bounce [animation-delay:0.2s]" />
              <span class="w-2 h-2 bg-rmutp-violet rounded-full animate-bounce [animation-delay:0.4s]" />
              <span class="text-xs text-slate-500 font-medium ml-1">SCI Assistant กำลังประมวลผลคำตอบ...</span>
            </div>
          </div>
        </div>

        <!-- Input Box -->
        <div class="p-3 sm:p-4 bg-white border-t border-slate-200/80">
          <form @submit.prevent="() => sendMessage()" class="flex items-center gap-2 sm:gap-3">
            <input
              ref="inputField"
              v-model="inputMessage"
              type="text"
              :disabled="isLoading"
              placeholder="พิมพ์คำถามเกี่ยวกับคณะวิทย์ หรือ มทร.พระนคร ที่นี่..."
              class="flex-1 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-rmutp-violet focus:ring-1 focus:ring-rmutp-violet/20 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition disabled:opacity-50"
            />
            <button
              type="submit"
              :disabled="!inputMessage.trim() || isLoading"
              class="bg-rmutp-violet hover:bg-purple-900 disabled:opacity-40 disabled:hover:bg-rmutp-violet text-white px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm transition shadow-sm active:scale-95 cursor-pointer flex items-center gap-2 shrink-0"
            >
              <span>ส่ง</span>
              <Send class="w-4 h-4" />
            </button>
          </form>
          <div class="text-[11px] text-slate-400 text-center mt-2 font-medium">
            AI ให้บริการข้อมูลเบื้องต้นเกี่ยวกับคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร เท่านั้น
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
