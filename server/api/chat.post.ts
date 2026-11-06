import { defineEventHandler, readBody, createError } from 'h3'
import { supabase } from '~/composables/useSupabase'

interface ChatMessage {
  role: 'user' | 'model'
  text: string
}

interface ChatRequestBody {
  messages: ChatMessage[]
  model?: string
}

interface SourceItem {
  title: string
  url: string
}

// ฐานความรู้พื้นฐานของคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
const KNOWLEDGE_BASE = `
【ข้อมูลสถาบัน】:
- ชื่อหน่วยงาน: คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (ศูนย์พระนครเหนือ)
- ชื่อย่อ: RMUTP.SCI / วท. มทร.พระนคร
- สถานที่ตั้ง: เลขที่ 1381 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพมหานคร 10800 (เชิงสะพานพระราม 7 ฝั่งพระนคร)
- เว็บไซต์คณะ: https://sci.rmutp.ac.th
- เว็บไซต์มหาวิทยาลัย: https://www.rmutp.ac.th
- โทรศัพท์กลาง: 0 2836 3000
  * งานบริการการศึกษาและพัฒนาหลักสูตร (ชั้น 2): ต่อ 4117 - 4118 (เอกสารการศึกษา, ทรานสคริปต์, ปฏิทินเรียน, ตารางสอบ)
  * งานบริหารทั่วไปและสารบรรณ: ต่อ 4115 - 4116
  * งานกิจการนักศึกษาและแนะแนว (ชั้น 2): ต่อ 4119 (ทุนการศึกษา, กยศ./กรอ., กิจกรรมนักศึกษา)
  * ศูนย์เทคโนโลยีสารสนเทศ: ต่อ 4120
- อีเมลติดต่อ: sci@rmutp.ac.th, saraban.sci@rmutp.ac.th
- เวลาทำการ: วันจันทร์ - ศุกร์ เวลา 08:30 - 16:30 น. (หยุดวันเสาร์-อาทิตย์ และวันหยุดนักขัตฤกษ์)

【สาขาวิชาและหลักสูตรระดับปริญญาตรี (วท.บ. วิทยาศาสตรบัณฑิต)】:
1. สาขาวิชาวิทยาการคอมพิวเตอร์ (Computer Science - CS) - เน้นการพัฒนาซอฟต์แวร์, ปัญญาประดิษฐ์ (AI), ระบบเว็บและโมบายแอป, ระบบฐานข้อมูล, และความมั่นคงปลอดภัยไซเบอร์
2. สาขาวิชาเทคโนโลยีสารสนเทศ (Information Technology - IT)
3. สาขาวิชาวิทยาศาสตร์สิ่งแวดล้อมและเทคโนโลยี (Environmental Science and Technology)
4. สาขาวิชาเคมีประยุกต์ (Applied Chemistry)
5. สาขาวิชาฟิสิกส์ประยุกต์ (Applied Physics)
6. สาขาวิชาสถิติประยุกต์ (Applied Statistics)
7. สาขาวิชาเทคโนโลยีสุขภาพและความงาม (Health and Beauty Technology)

【ทำเนียบคณาจารย์สาขาวิชาวิทยาการคอมพิวเตอร์ในระบบ】:
- อาจารย์ศิริชัย สาระมนัส (Mr.Sirichai Saramanus) - อีเมล: sirichai.s@rmutp.ac.th
- ผศ.ดร.วีรวรรณ จันทนะทรัพย์ (Asst.Prof.Dr.Veerawan Janthanasub) - อีเมล: veerawan.j@rmutp.ac.th
- อาจารย์สุรเชษฐ์ เรืองประโคน (Mr.Surachet Rouangprakhon) - อีเมล: surachet.r@rmutp.ac.th
- ผศ.นิภาพร ปัญญา (Asst.Prof.Niphaporn Panya) - อีเมล: nipaporn.p@rmutp.ac.th
- อาจารย์ภภัสสร สิงหธรรม (Mrs.Papatsorn Singhatham) - อีเมล: wanida.si@rmutp.ac.th
- อาจารย์ ดร.นริศรา นาคเมธี (Dr.Narisara Nakmaetee) - อีเมล: narisara.n@rmutp.ac.th
- ผศ.ดร.เมธิญาณินฆ์ คำขาว (Asst.Prof.Dr.Maytiyanin Komkhao) - อีเมล: maytiyanin.k@rmutp.ac.th
- อาจารย์ ดร.ธิดาวรร คล้ายศรี (Dr.Thidawan Klaysri) - อีเมล: thidawan.k@rmutp.ac.th
- อาจารย์ ดร.ณัฐติญา ไข่ติยากุล (Dr.Nattiya Khaitiyakul) - อีเมล: nattiya.k@rmutp.ac.thh
- อาจารย์วีรวัฒน์ เชี่ยวปัญญานันท์ (Mr.Werawat Chewpanyanun) - อีเมล: werawat.c@rmutp.ac.th
(รวมถึงอาจารย์หมวดคณิตศาสตร์, หมวดวิทยาศาสตร์ และหมวดสถิติ)

【รายวิชาสำคัญในหลักสูตรที่เปิดสอน】:
- หมวดพื้นฐาน: แคลคูลัส 1, แคลคูลัส 2, หลักสถิติ, หลักฟิสิกส์, ปฏิบัติการหลักฟิสิกส์, คณิตศาสตร์ดิสครีต, ตรรกะดิจิทัล
- หมวดพัฒนาโปรแกรม: การเขียนโปรแกรมคอมพิวเตอร์, การพัฒนาซอฟต์แวร์เชิงวัตถุ, การเขียนโปรแกรมประยุกต์บนเว็บ, การพัฒนาโปรแกรมประยุกต์บนอุปกรณ์เคลื่อนที่, ภาษาโปรแกรมทางเลือก, โครงสร้างข้อมูลและขั้นตอนวิธี, การออกแบบและวิเคราะห์ขั้นตอนวิธี
- หมวดระบบและเทคโนโลยี: ระบบฐานข้อมูล, ระบบปฏิบัติการ, องค์ประกอบและสถาปัตยกรรมคอมพิวเตอร์, การสื่อสารข้อมูลและเครือข่าย, ปัญญาประดิษฐ์ (AI), เรขภาพคอมพิวเตอร์, การประมวลผลภาพดิจิทัล, ระบบสารสนเทศ, กฎหมายเทคโนโลยีสารสนเทศ
- หมวดวิศวกรรมและโครงงาน: วิศวกรรมซอฟต์แวร์, การวิเคราะห์และออกแบบระบบ, การเตรียมความพร้อมสหกิจศึกษา, สัมมนาทางวิทยาการคอมพิวเตอร์, การเตรียมโครงงานและโครงงานวิทยาการคอมพิวเตอร์

【ระบบ RMUTP.SCI Web Platform】:
- หน้ารวมโปรเจกต์และคลังชีทสรุป (/project): ค้นหา ดาวน์โหลดเอกสารการเรียน ชีทสรุป และโปรเจกต์วิจัย
- ทำเนียบคณาจารย์ (/Allearn_professor): ตรวจสอบประวัติ ข้อมูลติดต่อ และรายวิชาที่อาจารย์แต่ละท่านรับผิดชอบ
- ระบบแชร์และอัปโหลดชีท (/Allearn_uploadui): ให้นักศึกษาแบ่งปันสรุปบทเรียน
- โปรไฟล์ส่วนตัว (/Allearn_profile): จัดการชีทที่อัปโหลดและรายการที่ชื่นชอบ

【ขั้นตอนงานบริการการศึกษาที่พบบ่อย】:
1. ขอใบรับรองผลการเรียน (Transcript) / หนังสือรับรองสภาพนักศึกษา: ยื่นคำร้องผ่านระบบบริการการศึกษาออนไลน์ reg.rmutp.ac.th หรือติดต่อที่ งานบริการการศึกษา ชั้น 2 อาคารคณะวิทยาศาสตร์ฯ โทร 0 2836 3000 ต่อ 4117-4118
2. ขอผ่อนผันค่าเล่าเรียน / กยศ. / กรอ.: ติดต่อฝ่ายกิจการนักศึกษา ชั้น 2 อาคารคณะวิทยาศาสตร์ฯ ต่อ 4119
3. การเพิ่ม-ถอนรายวิชา และดรอปเรียน: ดำเนินการตามช่วงเวลาที่กำหนดในปฏิทินการศึกษาของมหาวิทยาลัยผ่านระบบ reg.rmutp.ac.th
4. การรับสมัครนักศึกษาใหม่: ผ่านระบบ TCAS (รอบ 1 Portfolio, รอบ 2 โควตา, รอบ 3 Admission, รอบ 4 รับตรงอิสระ) และรับตรงผู้จบ ปวช./ปวส.

【การเดินทางมายังคณะ (ศูนย์พระนครเหนือ สะพานพระราม 7)】:
- รถไฟฟ้า MRT:
  * สายสีม่วง: สถานีวงศ์สว่าง (ทางออก 1) ต่อรถประจำทางหรือวินมอเตอร์ไซค์ประมาณ 5 นาที
  * สายสีน้ำเงิน: สถานีบางโพ หรือ สถานีเตาปูน ต่อรถประจำทาง
- รถโดยสารประจำทาง ขสมก.: สาย 32, 33, 64, 90, 117, 203 ลงป้ายหน้ามหาวิทยาลัย หรือสะพานพระราม 7
- เรือด่วนเจ้าพระยา: ท่าสะพานพระราม 7 (เดินต่อมายังมหาวิทยาลัยประมาณ 500 เมตร)
- รถยนต์ส่วนตัว: มีอาคารจอดรถรองรับผู้มาติดต่อราชการ ติดต่อแลกบัตรที่ป้อม รปภ. ด้านหน้า
`

// Function ค้นหา Context เพิ่มเติมจาก Supabase แบบไดนามิก (RAG)
async function fetchDynamicContext(userQuery: string): Promise<string> {
  const query = userQuery.toLowerCase()
  let extraContext = ''

  try {
    if (query.includes('อาจารย์') || query.includes('ผศ') || query.includes('ดร') || query.includes('prof')) {
      const { data: profs } = await supabase
        .from('Professor')
        .select('name, surname, Eng_name, professor_email, Major(major_name)')
        .limit(10)

      if (profs && profs.length > 0) {
        extraContext += `\n[ข้อมูลคณาจารย์ล่าสุดจากฐานข้อมูลระบบ]:\n` +
          profs.map(p => `- ${p.name?.trim()} ${p.surname?.trim()} (${p.Eng_name || ''}) - อีเมล: ${p.professor_email || 'ติดต่อผ่านคณะ'} สาขา: ${p.Major?.major_name || 'วิทยาการคอมพิวเตอร์'}`).join('\n')
      }
    }

    if (query.includes('ชีท') || query.includes('สรุป') || query.includes('โปรเจกต์') || query.includes('ดาวน์โหลด')) {
      const { data: sheets } = await supabase
        .from('Sheet')
        .select('sheet_name, description, Subject(subject_name)')
        .limit(5)

      if (sheets && sheets.length > 0) {
        extraContext += `\n[ตัวอย่างชีทสรุปและเอกสารในคลัง]:\n` +
          sheets.map(s => `- ${s.sheet_name} (วิชา: ${s.Subject?.subject_name || 'ทั่วไป'})`).join('\n')
      }
    }
  } catch (err) {
    console.error('Error fetching dynamic context:', err)
  }

  return extraContext
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const apiKey = (config.geminiApiKey || process.env.GEMINI_API_KEY || '').trim()

  if (!apiKey) {
    return {
      reply: '⚠️ ระบบยังไม่ได้ตั้งค่า `GEMINI_API_KEY` ในไฟล์ `.env`\n\nกรุณานำ API Key จาก [Google AI Studio](https://aistudio.google.com/app/apikey) มาใส่ในไฟล์ `.env`:\n```env\nGEMINI_API_KEY=AIzaSy...\n```\nแล้วทดลองถามใหม่อีกครั้งครับ',
      isConfigError: true
    }
  }

  const body = await readBody<ChatRequestBody>(event)
  const userMessages = body?.messages || []

  if (userMessages.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Messages array is required'
    })
  }

  const latestUserMessage = userMessages[userMessages.length - 1]?.text || ''
  const dynamicContext = await fetchDynamicContext(latestUserMessage)

  // System Instruction: สั่งให้ใช้ Google Search ค้นหาข้อมูลภายนอกทันทีเมื่อไม่มีข้อมูลฟิคไว้!
  const fullSystemInstruction = `คุณคือ "SCI Assistant" AI ผู้เชี่ยวชาญระดับสูงประจำคณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (RMUTP.SCI)

【เป้าหมายและบุคลิกภาพ】
- คุณคือ AI ที่มีความรอบรู้ แม่นยำ ฉลาด และตอบคำถามได้อย่างเป็นมืออาชีพ มีโครงสร้าง และเข้าใจบริบทของนักศึกษาและผู้มาติดต่อคณะเป็นอย่างดี
- ใช้ภาษาไทยที่สุภาพ เป็นทางการแต่เข้าถึงง่าย ชัดเจน กระชับ ไม่เยิ่นเย้อ
- จัดโครงสร้างด้วย Markdown เช่น หัวข้อย่อย ตัวหนา (**...**) หรือข้อลำดับ (1. 2. 3.) เพื่อให้อ่านง่าย

【กฎเหล็กด้านขอบเขตการตอบ (Strict Domain Boundary)】
1. คุณจะตอบคำถาม "เฉพาะเรื่องที่เกี่ยวกับคณะวิทยาศาสตร์และเทคโนโลยี และมหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (มทร.พระนคร)" เท่านั้น!
2. 【คำสั่งสำคัญเกี่ยวกับการค้นหาข้อมูลภายนอก (Outside Web Search Grounding)】:
   - หากผู้ใช้ถามเรื่องที่เกี่ยวกับ "คณะวิทยาศาสตร์และเทคโนโลยี" หรือ "มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร" แล้วเรื่องนั้น "ไม่มีอยู่ในข้อมูลที่ฟิคไว้" ด้านล่าง (เช่น ประกาศข่าวสารล่าสุด, กิจกรรมประจำปีล่าสุด, ผู้บริหาร/คณบดีคนปัจจุบัน, ข้อมูลหลักสูตรเฉพาะทางอื่นๆ, ประกาศรับสมัครงาน/ฝึกงาน, ข้อมูลเกณฑ์ TCAS ปีล่าสุด, ค่าธรรมเนียมการศึกษา, หรือข่าวสารอัปเดตของคณะและมหาลัย)
   - **คุณจะต้องใช้เครื่องมือ Google Search ค้นหาข้อมูลล่าสุดจากโลกภายนอก (โดยเฉพาะจาก sci.rmutp.ac.th, rmutp.ac.th หรือแหล่งข่าวทางการของคณะ) เพื่อนำข้อมูลมาตอบให้ผู้ใช้อย่างถูกต้องและครบถ้วนที่สุด!**
   - ห้ามบอกว่า "ไม่มีข้อมูล" หรือ "ระบบไม่มีข้อมูลนี้" เด็ดขาดหากเรื่องนั้นเป็นเรื่องของคณะหรือมหาลัย ให้ค้นหาข้อมูลภายนอกมาตอบเสมอ!
3. หากผู้ใช้ถามเรื่องที่ "ไม่เกี่ยวข้องกับคณะฯ หรือ มทร.พระนคร โดยสิ้นเชิง" (เช่น การบ้านทั่วไป, โค้ดดิ้งทั่วไป, บันเทิง, การเมือง, ข่าวต่างประเทศ, สภาพอากาศทั่วไป, หรือดูดวง):
   - ให้ปฏิเสธอย่างสุภาพทันที โดยไม่ต้องค้นหาข้อมูลเรื่องนั้นมาตอบ เช่น:
     "ขออภัยด้วยครับ ผมเป็นผู้ช่วย AI ประจำคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร จึงสามารถให้ข้อมูลเฉพาะเรื่องที่เกี่ยวกับคณะฯ และมหาวิทยาลัยเท่านั้นครับ หากมีข้อสงสัยเกี่ยวกับหลักสูตร คณาจารย์ การเดินทาง หรือการติดต่อแผนกต่างๆ สอบถามได้เลยครับ"

【ฐานความรู้เริ่มต้นที่ฟิคไว้ (Fixed Fact Base)】
${KNOWLEDGE_BASE}
${dynamicContext}
`

  // Format messages สำหรับ Google Gemini API
  const contents = userMessages.map((msg) => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  }))

  const requestedModel = body?.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const candidateModels = [
    requestedModel,
    'gemini-2.5-flash',
    'gemini-1.5-flash',
    'gemini-2.5-pro',
    'gemini-1.5-pro'
  ]

  const modelsToTry = Array.from(new Set(candidateModels))
  let lastError: any = null

  // เรียก API โดยเปิดใช้งาน tools: [{ google_search: {} }]
  for (const model of modelsToTry) {
    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

      // กำหนด payload พร้อม Google Search Grounding เพื่อให้ค้นหาข้อมูลภายนอกได้
      const requestPayload: any = {
        systemInstruction: {
          parts: [{ text: fullSystemInstruction }]
        },
        contents,
        tools: [
          {
            google_search: {}
          }
        ],
        generationConfig: {
          temperature: 0.3,
          topP: 0.9,
          maxOutputTokens: 2048
        }
      }

      let response: any
      try {
        // ลองส่งพร้อม Google Search Tool
        response = await $fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload
        })
      } catch (toolError: any) {
        console.warn(`Model ${model} with search tool failed, retrying without tools...`, toolError?.data?.error?.message || toolError?.message)
        // Fallback: ถ้า Google Search tool ไม่รองรับในโมเดล/คีย์นี้ ให้ลองยิงแบบปกติ
        delete requestPayload.tools
        response = await $fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload
        })
      }

      const candidate = response?.candidates?.[0]
      let replyText =
        candidate?.content?.parts?.[0]?.text ||
        'ขออภัยครับ ไม่สามารถสร้างคำตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'

      // สกัดแหล่งข้อมูลอ้างอิงจากการค้นหาภายนอก (Google Search Grounding Chunks)
      const groundingChunks = candidate?.groundingMetadata?.groundingChunks || []
      const sources: SourceItem[] = []

      for (const chunk of groundingChunks) {
        if (chunk?.web?.uri) {
          const url = chunk.web.uri
          const title = chunk.web.title || chunk.web.uri
          if (!sources.some((s) => s.url === url)) {
            sources.push({ title, url })
          }
        }
      }

      return {
        reply: replyText,
        sources: sources.length > 0 ? sources : undefined
      }
    } catch (error: any) {
      console.warn(`Model ${model} failed, trying next fallback...`, error?.data?.error?.message || error?.message)
      lastError = error
    }
  }

  const errorMessage =
    lastError?.data?.error?.message || lastError?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อกับ Google AI'

  return {
    reply: `❌ เกิดข้อผิดพลาดจาก Google AI API:\n${errorMessage}\n\nกรุณาตรวจสอบว่า GEMINI_API_KEY ในไฟล์ .env ถูกต้องและเปิดใช้งานแล้วครับ`,
    isError: true
  }
})
