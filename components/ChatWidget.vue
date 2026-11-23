<script setup lang="ts">
import { ref, nextTick } from 'vue'
import {
  Send,
  X,
  Bot,
  Sparkles,
  RotateCcw,
  User,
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

const toggleChat = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    nextTick(() => {
      scrollToBottom()
      inputField.value?.focus()
    })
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

const formatReply = (text: string) => formatChatMarkdown(text)
</script>

<template>
  <div class="fixed bottom-6 right-6 z-[999] font-sans">
    <!-- 1. Floating Quantum AI Button -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="scale-75 opacity-0"
      enter-to-class="scale-100 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="scale-100 opacity-100"
      leave-to-class="scale-75 opacity-0"
    >
      <div v-if="!isOpen" class="relative group">
        <div class="absolute -top-11 right-0 bg-[#130a26]/95 border border-amber-400/40 text-amber-200 text-[11px] font-bold py-1.5 px-3.5 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.3)] whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition duration-200 flex items-center gap-1.5 backdrop-blur-xl">
          <Sparkles class="w-3 h-3 text-amber-400" />
          <span>ถาม AI ประจำคณะวิทย์</span>
        </div>

        <button
          type="button"
          @click="toggleChat"
          class="flex items-center gap-2.5 bg-gradient-to-r from-[#582C83] via-purple-700 to-amber-500 hover:from-purple-600 hover:to-amber-400 text-white px-4 py-3.5 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.35)] hover:shadow-[0_0_40px_rgba(245,158,11,0.55)] transition-all duration-300 active:scale-95 border border-amber-300/40 cursor-pointer"
          title="เปิดแชท AI คณะวิทยาศาสตร์และเทคโนโลยี"
        >
          <div class="relative">
            <Bot class="w-6 h-6 text-amber-200" />
            <span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#130a26] rounded-full animate-pulse" />
          </div>
          <span class="font-heading font-extrabold text-xs pr-1 hidden sm:inline-block tracking-tight">
            ถาม AI คณะวิทย์
          </span>
        </button>
      </div>
    </Transition>

    <!-- 2. Futuristic Holographic Chat Window -->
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
        class="w-[92vw] sm:w-[410px] h-[580px] max-h-[85vh] bg-[#0e071c]/95 backdrop-blur-2xl rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_35px_rgba(139,92,246,0.25)] border border-purple-500/35 flex flex-col overflow-hidden text-slate-100"
      >
        <!-- Header -->
        <div class="bg-gradient-to-r from-[#582C83] via-purple-900 to-[#251042] text-white p-4 flex items-center justify-between shrink-0 border-b border-amber-400/25">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-amber-400/15 backdrop-blur-sm border border-amber-400/40 flex items-center justify-center text-amber-300 font-bold shadow-[0_0_15px_rgba(245,158,11,0.25)]">
              <Bot class="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-heading font-black text-sm tracking-tight text-white">
                  SCI Assistant
                </span>
                <span class="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-300/40">
                  RMUTP.AI
                </span>
              </div>
              <p class="text-[11px] text-purple-200 flex items-center gap-1.5 font-medium">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ตอบเฉพาะเรื่องคณะวิทย์ &amp; มทร.พระนคร
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1 text-purple-200">
            <button
              type="button"
              @click="clearChat"
              class="p-2 hover:bg-white/10 hover:text-amber-300 rounded-xl transition text-xs cursor-pointer"
              title="ล้างข้อความการสนทนา"
            >
              <RotateCcw class="w-4 h-4" />
            </button>
            <button
              type="button"
              @click="toggleChat"
              class="p-2 hover:bg-white/10 hover:text-amber-300 rounded-xl transition cursor-pointer"
              title="ปิดหน้าต่างแชท"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Chat Body -->
        <div
          ref="messagesContainer"
          class="flex-1 p-4 overflow-y-auto space-y-4 bg-[#090414]/80 text-xs"
        >
          <div v-if="messages.length === 0" class="space-y-4 py-2">
            <div class="bg-purple-950/50 p-4 rounded-2xl border border-purple-500/30 shadow-inner space-y-2">
              <div class="flex items-center gap-2 text-amber-300 font-bold font-heading text-sm">
                <Sparkles class="w-4 h-4 text-amber-400" />
                <span>สวัสดีครับ! ยินดีต้อนรับสู่ SCI Assistant 👋</span>
              </div>
              <p class="text-slate-200/85 leading-relaxed text-[11.5px]">
                ผมคือผู้ช่วย AI ประจำคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร สามารถสอบถามข้อมูลเกี่ยวกับหลักสูตร คณาจารย์ การเดินทาง หรือการติดต่อแผนกต่างๆ ได้เลยครับ
              </p>
            </div>

            <div class="space-y-2">
              <span class="text-[10px] font-mono font-bold text-amber-300/80 uppercase tracking-widest block ml-1">
                คำถามที่พบบ่อย
              </span>
              <div class="flex flex-col gap-1.5">
                <button
                  v-for="(question, idx) in suggestedQuestions"
                  :key="idx"
                  type="button"
                  @click="sendMessage(question)"
                  class="text-left p-2.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 hover:border-amber-400/50 border border-purple-500/25 text-slate-200 hover:text-amber-300 transition text-xs font-medium flex items-center justify-between group cursor-pointer"
                >
                  <span>{{ question }}</span>
                  <span class="text-purple-400 group-hover:text-amber-400 transition-transform group-hover:translate-x-0.5">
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
              <div
                v-if="msg.role === 'model'"
                class="w-7 h-7 rounded-lg bg-purple-900 border border-amber-400/40 text-white flex items-center justify-center shrink-0 text-xs mt-0.5"
              >
                <Bot class="w-4 h-4 text-amber-300" />
              </div>

              <div
                :class="[
                  'max-w-[82%] rounded-2xl p-3.5 leading-relaxed text-[12px] whitespace-pre-wrap break-words',
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 rounded-tr-xs font-bold shadow-[0_4px_18px_rgba(245,158,11,0.25)]'
                    : 'bg-purple-950/70 text-slate-100 border border-purple-500/30 rounded-tl-xs'
                ]"
              >
                <div v-if="msg.role === 'model'" v-html="formatReply(msg.text)" />
                <div v-else>{{ msg.text }}</div>

                <div v-if="msg.sources && msg.sources.length > 0" class="mt-2.5 pt-2 border-t border-purple-500/25 space-y-1">
                  <div class="text-[9.5px] font-bold text-amber-300/80 flex items-center gap-1 uppercase tracking-wider">
                    <Globe class="w-3 h-3 text-amber-400" />
                    <span>ข้อมูลอ้างอิงจากเว็บ:</span>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    <a
                      v-for="(source, sIdx) in msg.sources"
                      :key="sIdx"
                      :href="source.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-900/60 hover:bg-amber-500/20 text-amber-200 text-[10px] font-medium border border-amber-400/30 transition max-w-[200px] truncate"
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
                    msg.role === 'user' ? 'text-slate-800/75' : 'text-purple-300/60'
                  ]"
                >
                  {{ msg.time }}
                </div>
              </div>

              <div
                v-if="msg.role === 'user'"
                class="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 text-xs mt-0.5 font-bold"
              >
                <User class="w-4 h-4" />
              </div>
            </div>
          </template>

          <!-- Loading Indicator -->
          <div v-if="isLoading" class="flex gap-2.5 justify-start items-center">
            <div class="w-7 h-7 rounded-lg bg-purple-900 border border-amber-400/40 text-white flex items-center justify-center shrink-0 text-xs">
              <Bot class="w-4 h-4 text-amber-300" />
            </div>
            <div class="bg-purple-950/70 border border-purple-500/30 rounded-2xl rounded-tl-xs px-4 py-3 flex items-center gap-1.5 text-purple-200 text-xs">
              <span class="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" />
              <span class="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span class="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              <span class="text-[11px] text-amber-200 font-medium ml-1">กำลังประมวลผล...</span>
            </div>
          </div>
        </div>

        <!-- Input Box -->
        <div class="p-3 bg-[#120924] border-t border-purple-500/30 shrink-0">
          <form @submit.prevent="() => sendMessage()" class="flex items-center gap-2">
            <input
              ref="inputField"
              v-model="inputMessage"
              type="text"
              :disabled="isLoading"
              placeholder="พิมพ์คำถามเกี่ยวกับคณะหรือมหาลัย..."
              class="flex-1 bg-purple-950/60 focus:bg-purple-950/90 border border-purple-500/35 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-purple-300/50 outline-none transition disabled:opacity-50"
            />
            <button
              type="submit"
              :disabled="!inputMessage.trim() || isLoading"
              class="bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 disabled:opacity-40 text-slate-950 p-2.5 rounded-xl transition shadow-[0_0_15px_rgba(245,158,11,0.3)] active:scale-95 cursor-pointer shrink-0 font-bold"
              title="ส่งคำถาม"
            >
              <Send class="w-4 h-4" />
            </button>
          </form>
          <div class="text-[10px] text-purple-300/60 text-center mt-1.5 font-medium">
            SCI AI อาจมีข้อผิดพลาดได้ กรุณาตรวจสอบข้อมูลกับทางคณะอีกครั้ง
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
