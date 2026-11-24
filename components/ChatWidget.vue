<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import {
  MessageSquare,
  Send,
  X,
  Bot,
  Sparkles,
  RotateCcw,
  User,
  GraduationCap,
  Globe,
  ExternalLink
} from 'lucide-vue-next'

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

const isOpen = ref<boolean>(false)
const inputMessage = ref<string>('')
const isLoading = ref<boolean>(false)
const messagesContainer = ref<HTMLDivElement | null>(null)
const inputField = ref<HTMLInputElement | null>(null)

const suggestedQuestions = [
  'หลักสูตรของคณะวิทย์มีสาขาอะไรบ้าง?',
  'เดินทางมาคณะที่ศูนย์พระนครเหนืออย่างไร?',
  'ขอใบรับรองผลการเรียนติดต่อแผนกไหน?',
  'เวลาทำการและเบอร์ติดต่อคณะ?'
]

const messages = ref<ChatMessage[]>([])

// ฟังก์ชันดึงเวลาปัจจุบัน
const getCurrentTime = () => {
  const now = new Date()
  return now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
}

// เลื่อนหน้าจอแชทลงล่างสุด
const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// เปิด/ปิด หน้าต่างแชท
const toggleChat = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    nextTick(() => {
      scrollToBottom()
      inputField.value?.focus()
    })
  }
}

// ล้างประวัติการแชท
const clearChat = () => {
  messages.value = []
}

// ส่งข้อความ
const sendMessage = async (textToSend?: string) => {
  const content = (textToSend || inputMessage.value).trim()
  if (!content || isLoading.value) return

  // เพิ่มข้อความของผู้ใช้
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

import { formatChatMarkdown } from '~/utils/formatChatMarkdown'

// ฟังก์ชันแปลง Markdown ในคำตอบของ AI ให้แสดงผลสวยงามปลอดภัย
const formatReply = (text: string) => formatChatMarkdown(text)
</script>

<template>
  <div class="fixed bottom-6 right-6 z-[999] font-sans">
    <!-- 1. ปุ่มลอยเปิดแชท (Floating Button) เมื่อปิดอยู่ -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="scale-75 opacity-0"
      enter-to-class="scale-100 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="scale-100 opacity-100"
      leave-to-class="scale-75 opacity-0"
    >
      <div v-if="!isOpen" class="relative group">
        <!-- Badge ข้อความเชื้อเชิญ -->
        <div class="absolute -top-10 right-0 bg-slate-900 text-white text-[11px] font-medium py-1 px-3 rounded-full shadow-lg whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition duration-200 flex items-center gap-1.5">
          <Sparkles class="w-3 h-3 text-amber-400" />
          <span>ถาม AI ประจำคณะวิทย์</span>
        </div>

        <button
          type="button"
          @click="toggleChat"
          class="flex items-center gap-2.5 bg-gradient-to-r from-rmutp-violet to-purple-800 hover:from-purple-900 hover:to-rmutp-violet text-white px-4 py-3.5 rounded-full shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 active:scale-95 border-2 border-white/20"
          title="เปิดแชท AI คณะวิทยาศาสตร์และเทคโนโลยี"
        >
          <div class="relative">
            <Bot class="w-6 h-6 text-white" />
            <span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border-2 border-purple-800 rounded-full animate-pulse" />
          </div>
          <span class="font-heading font-bold text-xs pr-1 hidden sm:inline-block tracking-tight">
            ถาม AI คณะวิทย์
          </span>
        </button>
      </div>
    </Transition>

    <!-- 2. หน้าต่างแชท (Chat Window) -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-8 opacity-0 scale-95"
      enter-to-class="translate-y-0 opacity-100 scale-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100 scale-100"
      leave-to-class="translate-y-8 opacity-0 scale-95"
    >
      <div
        v-if="isOpen"
        class="w-[92vw] sm:w-[410px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-slate-200/80 flex flex-col overflow-hidden"
      >
        <!-- Header -->
        <div class="bg-gradient-to-r from-rmutp-violet to-purple-900 text-white p-4 flex items-center justify-between shrink-0 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-amber-400 font-bold shadow-sm">
              <Bot class="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-heading font-black text-sm tracking-tight text-white">
                  SCI Assistant
                </span>
                <span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-400/20 text-amber-300 border border-amber-300/30">
                  RMUTP.AI
                </span>
              </div>
              <p class="text-[11px] text-purple-200 flex items-center gap-1.5 font-medium">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ตอบเฉพาะเรื่องคณะวิทย์ & มทร.พระนคร
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1 text-purple-200">
            <button
              type="button"
              @click="clearChat"
              class="p-2 hover:bg-white/10 rounded-xl transition text-xs"
              title="ล้างข้อความการสนทนา"
            >
              <RotateCcw class="w-4 h-4" />
            </button>
            <button
              type="button"
              @click="toggleChat"
              class="p-2 hover:bg-white/10 rounded-xl transition"
              title="ปิดหน้าต่างแชท"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Chat Body (Messages) -->
        <div
          ref="messagesContainer"
          class="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/70 text-xs"
        >
          <!-- Welcome Box เมื่อยังไม่มีข้อความ -->
          <div v-if="messages.length === 0" class="space-y-4 py-2">
            <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
              <div class="flex items-center gap-2 text-rmutp-violet font-bold font-heading text-sm">
                <Sparkles class="w-4 h-4 text-amber-500" />
                <span>สวัสดีครับ! ยินดีต้อนรับสู่ SCI Assistant 👋</span>
              </div>
              <p class="text-slate-600 leading-relaxed text-[11.5px]">
                ผมคือผู้ช่วย AI ประจำคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร สามารถสอบถามข้อมูลเกี่ยวกับหลักสูตร คณาจารย์ การเดินทาง หรือการติดต่อแผนกต่างๆ ได้เลยครับ
              </p>
            </div>

            <!-- คำถามแนะนำ (Suggested Prompts) -->
            <div class="space-y-2">
              <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block ml-1">
                คำถามที่พบบ่อย
              </span>
              <div class="flex flex-col gap-1.5">
                <button
                  v-for="(question, idx) in suggestedQuestions"
                  :key="idx"
                  type="button"
                  @click="sendMessage(question)"
                  class="text-left p-2.5 rounded-xl bg-white hover:bg-purple-50 hover:border-purple-200 border border-slate-200/80 text-slate-700 hover:text-rmutp-violet transition text-xs font-medium shadow-2xs flex items-center justify-between group cursor-pointer"
                >
                  <span>{{ question }}</span>
                  <span class="text-slate-300 group-hover:text-rmutp-violet transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- Message Bubbles -->
          <template v-else>
            <div
              v-for="(msg, index) in messages"
              :key="index"
              :class="['flex gap-2.5', msg.role === 'user' ? 'justify-end' : 'justify-start']"
            >
              <!-- AI Avatar -->
              <div
                v-if="msg.role === 'model'"
                class="w-7 h-7 rounded-lg bg-rmutp-violet text-white flex items-center justify-center shrink-0 text-xs shadow-xs mt-0.5"
              >
                <Bot class="w-4 h-4 text-amber-300" />
              </div>

              <!-- Message Content -->
              <div
                :class="[
                  'max-w-[82%] rounded-2xl p-3.5 leading-relaxed text-[12px] shadow-2xs whitespace-pre-wrap break-words',
                  msg.role === 'user'
                    ? 'bg-rmutp-violet text-white rounded-tr-xs font-medium'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'
                ]"
              >
                <div v-if="msg.role === 'model'" v-html="formatReply(msg.text)" />
                <div v-else>{{ msg.text }}</div>

                <!-- Web Search Sources -->
                <div v-if="msg.sources && msg.sources.length > 0" class="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                  <div class="text-[9.5px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                    <Globe class="w-3 h-3 text-rmutp-violet" />
                    <span>ข้อมูลอ้างอิงจากเว็บ:</span>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    <a
                      v-for="(source, sIdx) in msg.sources"
                      :key="sIdx"
                      :href="source.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 hover:bg-purple-100 text-rmutp-violet text-[10px] font-medium border border-purple-200/60 transition max-w-[200px] truncate"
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
                    'text-[9px] mt-1.5 text-right font-mono',
                    msg.role === 'user' ? 'text-purple-200' : 'text-slate-400'
                  ]"
                >
                  {{ msg.time }}
                </div>
              </div>

              <!-- User Avatar -->
              <div
                v-if="msg.role === 'user'"
                class="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 text-xs shadow-xs mt-0.5"
              >
                <User class="w-4 h-4" />
              </div>
            </div>
          </template>

          <!-- Loading Indicator (Typing animation) -->
          <div v-if="isLoading" class="flex gap-2.5 justify-start items-center">
            <div class="w-7 h-7 rounded-lg bg-rmutp-violet text-white flex items-center justify-center shrink-0 text-xs shadow-xs">
              <Bot class="w-4 h-4 text-amber-300" />
            </div>
            <div class="bg-white border border-slate-200/80 rounded-2xl rounded-tl-xs px-4 py-3 shadow-2xs flex items-center gap-1.5 text-slate-400 text-xs">
              <span class="w-1.5 h-1.5 bg-rmutp-violet rounded-full animate-bounce" />
              <span class="w-1.5 h-1.5 bg-rmutp-violet rounded-full animate-bounce [animation-delay:0.2s]" />
              <span class="w-1.5 h-1.5 bg-rmutp-violet rounded-full animate-bounce [animation-delay:0.4s]" />
              <span class="text-[11px] text-slate-500 font-medium ml-1">กำลังคิดคำตอบ...</span>
            </div>
          </div>
        </div>

        <!-- Input Box -->
        <div class="p-3 bg-white border-t border-slate-200/80 shrink-0">
          <form @submit.prevent="() => sendMessage()" class="flex items-center gap-2">
            <input
              ref="inputField"
              v-model="inputMessage"
              type="text"
              :disabled="isLoading"
              placeholder="พิมพ์คำถามเกี่ยวกับคณะหรือมหาลัย..."
              class="flex-1 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-rmutp-violet focus:ring-1 focus:ring-rmutp-violet/20 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition disabled:opacity-50"
            />
            <button
              type="submit"
              :disabled="!inputMessage.trim() || isLoading"
              class="bg-rmutp-violet hover:bg-purple-900 disabled:opacity-40 disabled:hover:bg-rmutp-violet text-white p-2.5 rounded-xl transition shadow-xs active:scale-95 cursor-pointer shrink-0"
              title="ส่งคำถาม"
            >
              <Send class="w-4 h-4" />
            </button>
          </form>
          <div class="text-[10px] text-slate-400 text-center mt-1.5 font-medium">
            SCI AI อาจมีข้อผิดพลาดได้ กรุณาตรวจสอบข้อมูลกับทางคณะอีกครั้ง
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
