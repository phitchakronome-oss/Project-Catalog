# คู่มือดูแลรักษาและส่งต่อโปรเจค RMUTP.SCI (Handover & Maintenance Guide)

เอกสารนี้จัดทำขึ้นสำหรับผู้ดูแลระบบคนต่อไป อาจารย์ หรือทีมพัฒนาที่จะมารับช่วงต่อ เพื่อใช้ติดตั้ง ปรับแต่ง เปลี่ยนคีย์ลับ และย้ายเซิร์ฟเวอร์ในอนาคต

---

## 1. เทคสแตคที่ใช้ในโปรเจค (Tech Stack) — แยกฝั่ง Frontend / Backend ชัดเจน

โปรเจคนี้พัฒนาแบบ **Full-stack ในตัวเดียวด้วย Nuxt 3** (รันทั้งหน้าเว็บและ API หลังบ้านในโปรเจคเดียวกัน)

### 1.1 ฝั่ง Frontend (หน้าบ้าน — ทำงานบน Browser ของผู้ใช้)
| เทคโนโลยี / แพ็กเกจ | เวอร์ชัน | หน้าที่ในโปรเจค |
|---|---|---|
| **Nuxt 3 + Vue 3** | `nuxt ^3.15.4` / `vue ^3.5.13` | โครงสร้างหลักของหน้าเว็บ, Routing อัตโนมัติ (`pages/`), Layouts, SSR/CSR |
| **TypeScript** | `^5.7.3` | กำหนดชนิดข้อมูล (`model/index.ts`) ป้องกันบั๊กจากการส่งค่าผิดประเภท |
| **Vue Router** | `^4.5.0` | จัดการการเปลี่ยนหน้าและ Route Middleware (`middleware/auth.ts`, `verified.ts`, `admin.ts`) |
| **Tailwind CSS** | `@nuxtjs/tailwindcss ^6.13.1` | จัดสไตล์และ Layout แบบ Responsive ทั้งมือถือและเดสก์ท็อป |
| **Lucide Icons** | `lucide-vue-next ^0.475.0` | ไอคอนทั้งหมดในระบบ (Navbar, ปุ่ม, การ์ด, หน้า Admin) |
| **Swiper** | `^14.4.0` | สไลเดอร์แสดงรูปภาพ/แบนเนอร์ในหน้าแรก |
| **Chart.js** | `^4.4.8` | กราฟสถิติผู้ใช้งานและโครงงานในหน้าแดชบอร์ดแอดมิน (`/admin`) |
| **Supabase JS (Client — ชั่วคราว)** | `@supabase/supabase-js ^2.99.3` | ปัจจุบันยังใช้ดึง/อัปโหลดข้อมูลโครงงาน อาจารย์ และโปรไฟล์บางส่วนจากฝั่งหน้าเว็บ (`services/*.ts`) *(รอ Phase 7–9 ย้ายไปฝั่ง Backend ทั้งหมด)* |

### 1.2 ฝั่ง Backend (หลังบ้าน — ทำงานบน Server เท่านั้น)
| เทคโนโลยี / แพ็กเกจ | เวอร์ชัน | หน้าที่ในโปรเจค |
|---|---|---|
| **Nuxt Nitro Server** | (มากับ Nuxt 3) | ตัวรัน API หลังบ้านทั้งหมดในโฟลเดอร์ `server/api/` และยูทิลิตีใน `server/utils/`, `server/repositories/` |
| **nuxt-auth-utils** | (installed) | จัดการ **Session Cookie** แบบ `HttpOnly` เข้ารหัส (ผู้ใช้ปลอมแปลง cookie ไม่ได้) และ **Hash รหัสผ่าน** ด้วยอัลกอริทึม `scrypt` |
| **Node.js `node:crypto`** | (Built-in `>= 18.20.0`) | สุ่มรหัส OTP 6 หลัก (`randomInt`), เข้ารหัส OTP แบบ `HMAC-SHA256`, และเทียบค่าแบบ `timingSafeEqual` |
| **Nodemailer** | (installed) | ไลบรารีส่งอีเมลออกจากฝั่ง Server ผ่านโปรโตคอล SMTP |
| **Google Workspace SMTP** | `smtp.gmail.com:465` | เซิร์ฟเวอร์ส่งอีเมลจริงสำหรับส่งรหัส OTP 6 หลักไปยัง `@rmutp.ac.th` โดยใช้ **App Password 16 หลัก** |
| **Supabase JS (Server Admin)** | `@supabase/supabase-js ^2.99.3` | เชื่อมต่อฐานข้อมูลด้วย `SUPABASE_SERVICE_ROLE_KEY` ใน `server/utils/db.ts` (ใช้เฉพาะฝั่ง Server เท่านั้น) |
| **Google Gemini REST API** | `gemini-2.5-flash` ฯลฯ | ประมวลผลคำตอบ AI Chatbot คณะวิทย์ฯ ใน `server/api/chat.post.ts` (ซ่อน `GEMINI_API_KEY` ไว้ฝั่ง Server) |

### 1.3 ฐานข้อมูล, ที่เก็บไฟล์, และ Hosting
| ส่วนประกอบ | บริการที่ใช้ | หน้าที่ในโปรเจค |
|---|---|---|
| **Database** | Supabase PostgreSQL | เก็บตาราง `Account`, `Sheet`, `Professor`, `Major`, `Year`, `Subject`, `favsheet`, `comment`, `email_otps`, `auth_rate_events` |
| **File Storage** | Supabase Storage | เก็บไฟล์ PDF โครงงาน, รูปแบนเนอร์, รูปอาจารย์, และรูปโปรไฟล์ (`profile` bucket) |
| **Hosting (ปัจจุบัน)** | Vercel | รันทั้ง Frontend และ Nitro Backend แบบ Serverless (ฟรี) |

### 1.4 รายละเอียดระบบส่งเมล: Google Workspace SMTP
- ระบบส่งรหัส OTP 6 หลักผ่าน **Google Workspace SMTP (`smtp.gmail.com`, Port `465` SSL)** โดยใช้บัญชีอีเมลมหาลัย (`@rmutp.ac.th`) ที่เปิด 2-Step Verification และสร้าง **App Password 16 หลัก** แทนรหัสผ่านจริง
- **ข้อดี:** ไม่ต้องมีโดเมนของตัวเอง, ฟรี, และส่งเข้าอีเมล `@rmutp.ac.th` ของนักศึกษาด้วยกันได้ดีมาก (โอกาสตก Spam ต่ำ)
- **ข้อจำกัด:**
  - โควตา Google Workspace มาตรฐาน ~2,000 ฉบับ/วัน (ถ้าเปลี่ยนเป็น `@gmail.com` ฟรีจะอยู่ที่ ~500 ฉบับ/วัน)
  - เมลที่ส่งออกจะถูกเก็บในกล่อง **Sent** ของบัญชีที่ใช้ส่ง
  - ในระบบใส่ Rate Limit ไว้แล้ว (ขอซ้ำได้ทุก 60 วินาที, สูงสุด 5 ครั้ง/ชม./อีเมล) เพื่อป้องกันโควตาเต็ม
- **การเปลี่ยนผู้ส่ง/ผู้ให้บริการในอนาคต:** แค่แก้ค่า `SMTP_*` ใน `.env` (เช่น เปลี่ยนเป็นอีเมลกลางของคณะ, SMTP ของมหาลัย, หรือ Brevo/Resend เมื่อมีโดเมน) **ไม่ต้องแก้โค้ด**

---

## 2. สิ่งที่ต้องเปลี่ยนเมื่อรับช่วงต่อ / ก่อนใช้งานจริงระยะยาว

> [!IMPORTANT]
> รายการด้านล่างคือจุดที่ผูกกับบัญชีผู้พัฒนาเดิม **ต้องเปลี่ยนเมื่อส่งมอบโปรเจค**

| ลำดับ | สิ่งที่ต้องเปลี่ยน | ทำไมต้องเปลี่ยน | แก้ที่ไหน |
|---|---|---|---|
| **1** | **บัญชีส่งอีเมล (`SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`)** | ปัจจุบันใช้เมลนักศึกษา (`phitchakorn-a@rmutp.ac.th`) ซึ่งจะถูกปิดเมื่อเรียนจบ และประวัติการส่งจะอยู่ในกล่อง Sent ของนักศึกษา | แก้ใน `.env` / Vercel Env (ใช้ Gmail กลางของคณะ หรือ SMTP ของมหาลัย หรือ Brevo ถ้ามีโดเมน) |
| **2** | **Supabase Project & Keys (`SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)** | ปัจจุบันอยู่บนบัญชี Supabase ของผู้พัฒนาเดิม | สร้างโปรเจค Supabase ใหม่ในบัญชีคณะ/อาจารย์ (หรือย้าย DB) แล้วเปลี่ยนคีย์ใน `.env` |
| **3** | **Google Gemini API Key (`GEMINI_API_KEY`)** | ผูกกับบัญชี Google AI Studio ของผู้พัฒนาเดิม และมีโควตาฟรีต่อวัน | ขอคีย์ใหม่ฟรีที่ https://aistudio.google.com/app/apikey แล้วใส่ใน `.env` |
| **4** | **Secret Keys (`NUXT_SESSION_PASSWORD`, `OTP_SECRET`)** | ควรสุ่มใหม่เมื่อขึ้น Production ใหม่ (เปลี่ยนแล้วผู้ใช้ที่ล็อกอินค้างอยู่จะหลุดและต้องล็อกอินใหม่) | สุ่มด้วยคำสั่งในหัวข้อ 3 |
| **5** | **สิทธิ์ผู้ดูแลระบบ (Admin)** | ต้องตั้งบัญชีอาจารย์/ผู้ดูแลคนใหม่เป็น `admin` | ตั้งผ่านหน้า `/admin` (แท็บจัดการผู้ใช้งาน) หรือรัน SQL ในหัวข้อ 6 |

---

## 3. การตั้งค่าตัวแปรสภาพแวดล้อม (`.env`)

คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วกรอกค่าให้ครบ (บน Vercel ให้ไปใส่ใน **Project Settings → Environment Variables**):

| ตัวแปร | ฝั่งที่ใช้ | คำอธิบาย |
|---|---|---|
| `SUPABASE_URL` | Server & Client | URL ของโปรเจค Supabase (`https://xxxx.supabase.co`) |
| `SUPABASE_KEY` | Client (Public) | Publishable / Anon key ของ Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server เท่านั้น** | Secret key (`sb_secret_...`) **ห้ามเปิดเผยฝั่ง client หรือ commit ลง Git** |
| `NUXT_SESSION_PASSWORD` | **Server เท่านั้น** | คีย์เข้ารหัส session cookie (ยาวอย่างน้อย 32 ตัวอักษร) |
| `OTP_SECRET` | **Server เท่านั้น** | คีย์ทำ HMAC-SHA256 สำหรับเก็บรหัส OTP (ยาวอย่างน้อย 32 ตัวอักษร) |
| `SMTP_HOST` | Server | ค่าเริ่มต้น `smtp.gmail.com` (หรือ SMTP ของมหาลัย / `smtp-relay.brevo.com`) |
| `SMTP_PORT` | Server | `465` (SSL) หรือ `587` (STARTTLS) |
| `SMTP_USER` | Server | อีเมลที่ใช้ส่งรหัส OTP |
| `SMTP_PASS` | **Server เท่านั้น** | Google **App Password 16 หลัก** (ไม่ใช่รหัสผ่านล็อกอินเมลจริง) |
| `SMTP_FROM` | Server | ชื่อและอีเมลที่แสดงให้ผู้รับเห็น เช่น `"RMUTP.SCI <noreply@rmutp.ac.th>"` |
| `GEMINI_API_KEY` | **Server เท่านั้น** | API Key สำหรับแชทบอท AI หน้าเว็บ |
| `GEMINI_MODEL` | Server | รุ่นโมเดล (ค่าเริ่มต้น `gemini-2.5-flash`) |

**คำสั่งสุ่ม `NUXT_SESSION_PASSWORD` และ `OTP_SECRET`:**
```bash
node -e "const c=require('crypto'); console.log('NUXT_SESSION_PASSWORD='+c.randomBytes(32).toString('hex')+'\nOTP_SECRET='+c.randomBytes(32).toString('hex'))"
```

---

## 4. วิธีติดตั้งและรันบนเครื่อง (Local Development)

ต้องใช้ **Node.js >= 18.20.0**

```bash
# 1. ติดตั้งแพ็กเกจ
npm install

# 2. รันโหมดพัฒนา (http://localhost:3000)
npm run dev

# 3. ทดสอบ Build สำหรับ Production
npm run build
```

---

## 5. โครงสร้างไฟล์สำคัญ

### ระบบยืนยันตัวตน (Auth & OTP `@rmutp.ac.th`)
- `server/utils/db.ts` — Supabase client ฝั่ง server (ใช้ `SUPABASE_SERVICE_ROLE_KEY`)
- `server/utils/auth.ts` — ตัวตรวจสิทธิ์ `getCurrentAccount`, `requireUser`, `requireVerified`, `requireAdmin`
- `server/utils/otp.ts` — สุ่มรหัส 6 หลัก และตรวจสอบด้วย `HMAC-SHA256` + `timingSafeEqual`
- `server/utils/mailer.ts` — ส่งอีเมล OTP ผ่าน `nodemailer` (เทมเพลต HTML ภาษาไทย)
- `server/utils/rateLimit.ts` — กันสแปมการขอ OTP และการเดารหัสผ่าน (เก็บในตาราง `auth_rate_events`)
- `server/utils/validators.ts` — บังคับรูปแบบอีเมล `@rmutp.ac.th`, ความยาวรหัสผ่าน (>= 8 ตัว), รหัสนักศึกษา (12–13 หลัก)
- `server/repositories/account.ts`, `otp.ts` — คิวรีฐานข้อมูลฝั่ง server
- `server/api/auth/*` — Endpoint ทั้งหมด (`otp/send`, `otp/verify`, `register`, `login`, `me`, `logout`, `password/reset`, `password/change`)
- `composables/useAuth.ts` — State การล็อกอินฝั่ง frontend
- `middleware/auth.ts`, `verified.ts`, `admin.ts` — ป้องกันหน้าโปรไฟล์, หน้าอัปโหลด (`/Allearn_uploadui`), และหน้าแอดมิน (`/admin`)
- `pages/login/index.vue`, `pages/verify-email/index.vue`, `pages/forgot-password/index.vue` — หน้าล็อกอิน/สมัคร 3 ขั้น, ยืนยันอีเมลสำหรับบัญชีเก่า, และลืมรหัสผ่าน
- `components/OtpInput.vue`, `components/VerifyEmailBanner.vue` — ช่องกรอก OTP 6 หลัก และแถบแจ้งเตือนสำหรับบัญชีที่ยังไม่ยืนยันอีเมล

### ระบบคลังโครงงาน, อาจารย์, แอดมิน, และ AI
- `pages/index.vue`, `pages/project/index.vue`, `pages/content/[idsheet].vue` — หน้าแรกและคลังโครงงาน
- `pages/Allearn_uploadui/index.vue` — หน้าอัปโหลดโครงงาน (ต้องยืนยัน `@rmutp.ac.th` แล้ว)
- `pages/Allearn_professor/*` — ทำเนียบอาจารย์และรายวิชา
- `pages/admin/index.vue` — แดชบอร์ดแอดมิน (จัดการผู้ใช้, สิทธิ์ `role`, โครงงาน, อาจารย์)
- `server/api/chat.post.ts` — AI Chatbot คณะวิทย์ฯ (ใช้ Gemini API; มีข้อมูลพื้นฐานคณะอยู่ในตัวแปร `KNOWLEDGE_BASE` ของไฟล์นี้ — **ถ้าข้อมูลหลักสูตร/เบอร์โทร/ข่าวคณะเปลี่ยน ให้มาอัปเดตในไฟล์นี้**)
- `services/*.ts` — ฟังก์ชันเรียกข้อมูลฝั่ง client

---

## 6. ฐานข้อมูลและ SQL Migrations

ไฟล์ SQL อยู่ใน `server/database/migrations/`:
1. `001_email_auth.sql` — เพิ่มคอลัมน์ `email`, `email_verified_at`, `password_hash` ใน `"Account"` และสร้างตาราง `email_otps`, `auth_rate_events` พร้อมเปิด RLS
2. `002_drop_auser.sql` — ลบคอลัมน์ `auser` (username แบบเดิม) ออกจาก `"Account"`

**การตั้งแอดมินคนแรกผ่าน SQL (ใน Supabase SQL Editor):**
```sql
-- ให้เจ้าตัวสมัครและยืนยันอีเมล @rmutp.ac.th บนหน้าเว็บให้เรียบร้อยก่อน แล้วรันคำสั่งนี้:
update "Account"
set role = 'admin'
where lower(email) = 'teacher-email@rmutp.ac.th';
```
*(หลังจากมีแอดมินคนแรกแล้ว สามารถตั้งคนอื่นต่อได้ที่หน้า `/admin`)*

**การล้างคอลัมน์รหัสผ่านเก่าแบบ plaintext (`apass`):**
บัญชีที่สร้างก่อนระบบใหม่จะยังเก็บ `apass` ไว้ และระบบจะย้ายเป็น `password_hash` ให้อัตโนมัติเมื่อผู้ใช้ล็อกอินครั้งถัดไป หากต้องการลบทิ้งทั้งหมดเมื่อไม่ใช้บัญชีทดสอบเดิมแล้ว:
```sql
alter table "Account" drop column if exists apass;
```

---

## 7. แนวทางเมื่อต้องย้ายไปเซิร์ฟเวอร์ของอาจารย์ / มหาลัย

### กรณีที่ 1: ย้ายเฉพาะตัวเว็บ (Nuxt) ไปเครื่องอาจารย์ แต่ยังใช้ Supabase Cloud
1. รัน `npm run build` แล้วนำโฟลเดอร์ `.output/` ไปรันด้วย `node .output/server/index.mjs` (แนะนำใช้ **PM2** + **Nginx** reverse proxy พร้อม HTTPS)
2. ตั้งค่า `.env` บนเครื่องอาจารย์ให้ครบ
3. **เช็คไฟร์วอลล์:** ตรวจสอบว่าเซิร์ฟเวอร์มหาลัยเปิดให้ส่งออกพอร์ต `465` หรือ `587` ไปที่ `smtp.gmail.com` ได้ (หากถูกบล็อก ให้ขอใช้ SMTP Relay ของมหาลัยแล้วเปลี่ยนค่า `SMTP_*` ใน `.env`)

### กรณีที่ 2: ย้ายฐานข้อมูลและไฟล์ออกจาก Supabase ด้วย (ไปใช้ PostgreSQL/Storage บนเครื่องอาจารย์)
> [!NOTE]
> ปัจจุบันระบบ **Auth/OTP** ย้ายมาทำงานฝั่ง `server/api` เรียบร้อยแล้ว แต่ระบบจัดการโครงงาน/อาจารย์/โปรไฟล์ใน `services/sheet.service.ts`, `services/professor.service.ts`, `services/academic.service.ts`, `services/auth.service.ts` (บางเมธอด) **ยังเรียก Supabase จากฝั่ง client อยู่**

หากต้องการย้ายฐานข้อมูลออกจาก Supabase ให้ทำตามนี้:
1. ย้ายการอ่าน/เขียนใน `services/*.ts` ทั้งหมดมาเป็น `server/api/*` + `server/repositories/*` (ตามแผนใน `rmutp_email_otp_plan.md` Phase 7–9) และเปิด RLS ล็อกการเขียนจาก `anon` key ใน Supabase
2. Export ข้อมูลจาก Supabase ด้วย `pg_dump` แล้ว restore ลง PostgreSQL บนเครื่องอาจารย์
3. ดาวน์โหลดไฟล์จาก Supabase Storage buckets (`profile`, ไฟล์ PDF/รูปโปรเจค) มาเก็บในดิสก์ของเซิร์ฟเวอร์ แล้วเสิร์ฟผ่าน Nginx
4. แก้ `server/utils/db.ts`, `server/utils/storage.ts`, และ `server/repositories/*` ให้ต่อกับ PostgreSQL (`pg` / Drizzle) และไฟล์บนดิสก์แทน (โค้ดฝั่งหน้าเว็บ Vue จะไม่ต้องแก้เลย)

---

## 8. การแก้ปัญหาที่พบบ่อย (Troubleshooting)

| อาการ | สาเหตุที่เป็นไปได้ | วิธีแก้ |
|---|---|---|
| กดส่งรหัส OTP แล้วขึ้น error 502 | `SMTP_USER` หรือ `SMTP_PASS` ผิด, มีช่องว่าง, หรือ App Password ถูกลบ (เช่น เปลี่ยนรหัสเมล) | สร้าง App Password ใหม่ 16 หลัก แล้วอัปเดต `SMTP_PASS` ใน `.env` / Vercel |
| ไม่ได้รับอีเมล OTP | ตกอยู่ในโฟลเดอร์ Spam หรือส่งเกินโควตา Gmail (500–2,000 ฉบับ/วัน) | ให้ผู้ใช้เช็ค Spam; ถ้าโควตาเต็มให้รอ 24 ชม. หรือสลับไปใช้ Brevo/SMTP มหาลัย |
| ล็อกอินแล้ว Session หลุดเวลาเปลี่ยน Server/Restart | `NUXT_SESSION_PASSWORD` ไม่ได้ตั้งค่า หรือตั้งสั้นกว่า 32 ตัวอักษร | ตรวจสอบ `NUXT_SESSION_PASSWORD` ใน `.env` |
| AI Chatbot ตอบ error | `GEMINI_API_KEY` หมดอายุ/เกินโควตาฟรี | สร้าง API Key ใหม่ใน Google AI Studio แล้วเปลี่ยนใน `.env` |
| หน้าเว็บขึ้น 500 หลังย้าย Server | ลืมใส่ `SUPABASE_SERVICE_ROLE_KEY` หรือค่าใน `runtimeConfig` ฝั่ง server | เช็ค env ทั้งหมดให้ตรงกับหัวข้อ 3 |
