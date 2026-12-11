# RMUTP.SCI — คลังโครงงานและผลงานวิจัยนักศึกษา (Project Catalog)

แพลตฟอร์มรวบรวม สืบค้น และจัดการโครงงาน วิทยานิพนธ์ และเอกสารวิชาการของนักศึกษา **คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (มทร.พระนคร)**

พัฒนาแบบ Full-stack ด้วย **Nuxt 3 + Vue 3 + TypeScript + Tailwind CSS** เชื่อมต่อฐานข้อมูลและที่เก็บไฟล์บน **Supabase**

---

## ฟีเจอร์หลัก

- **คลังโครงงานและผลงานวิจัย (`/project`, `/content/[id]`)**
  - ค้นหาโครงงานแบบเรียลไทม์ พร้อม Autocomplete และกรองตามสาขาวิชา ปีการศึกษา และรายวิชา
  - หน้าแรกแสดงอันดับโครงงานยอดนิยม (Top 10) และโครงงานอัปเดตล่าสุด
- **ระบบบัญชีผู้ใช้และยืนยันตัวตน (`@rmutp.ac.th`)**
  - สมัครสมาชิก เข้าสู่ระบบ และรีเซ็ตรหัสผ่าน พร้อมยืนยันตัวตนด้วยรหัส **OTP 6 หลัก** ทางอีเมล
  - แยกบทบาทและพื้นที่ทำงานตามสิทธิ์ผู้ใช้ (`guest`, `student`, `professor`, `admin`)
- **จัดการผลงานและผู้ร่วมจัดทำ (`/Allearn_uploadui`, `/Allearn_profile`)**
  - อัปโหลดไฟล์เอกสารโครงงาน (PDF) รูปแบนเนอร์ และจัดการโปรไฟล์
  - เชิญผู้ร่วมจัดทำโครงงาน (Collaborators) และบันทึกโครงงานที่สนใจ (Favorites)
- **ทำเนียบอาจารย์ที่ปรึกษา (`/Allearn_professor`)**
  - ค้นหาข้อมูลอาจารย์ที่ปรึกษา ความเชี่ยวชาญ และโครงงานที่รับผิดชอบ
- **เครื่องมือช่วยจัดทำเล่มและเอกสาร**
  - **RMUTP LaTeX Thesis Studio (`/latex-studio`)**: ปรับแต่งโครงสร้างเล่มปริญญานิพนธ์ตามรูปแบบของคณะ พร้อมคลัง Snippet และส่งออกเป็นไฟล์ `.zip`
  - **ระบบจัดทำคำร้องโครงงาน (`/pdfprint/index.html`)**: กรอกและพิมพ์แบบฟอร์มคำร้องในรูปแบบ PDF
- **AI ผู้ช่วยถาม-ตอบ (`/chat`)**
  - แชทบอทช่วยตอบคำถามเกี่ยวกับโครงงานและข้อมูลคณะ ผ่าน Google Gemini API
- **แผงควบคุมผู้ดูแลระบบ (`/admin`)**
  - ดูสถิติภาพรวมด้วยกราฟ จัดการบัญชีผู้ใช้ กำหนดบทบาท จัดการข้อมูลอาจารย์ และตรวจสอบโครงงาน

---

## เทคโนโลยีที่ใช้ (Tech Stack)

| ส่วน | เทคโนโลยี |
|---|---|
| **Framework** | Nuxt 3 (`^3.15.4`), Vue 3 (`^3.5.13`), TypeScript (`^5.7.3`) |
| **Styling & UI** | Tailwind CSS (`@nuxtjs/tailwindcss`), Lucide Icons, Swiper, GSAP |
| **Charts & Export** | Chart.js, JSZip, FileSaver |
| **Backend & Auth** | Nuxt Nitro Server, `nuxt-auth-utils`, Nodemailer (SMTP OTP) |
| **Database & Storage** | Supabase (PostgreSQL + Storage) |
| **AI Assistant** | Google Gemini REST API |

---

## โครงสร้างโปรเจกต์

```text
├── components/        # คอมโพเนนต์ UI (Navbar, Sidebar, Cards, Modals, LaTeX Studio)
├── composables/       # State และ Logic ฝั่ง Client (useAuth, useRole, useLanguage ฯลฯ)
├── layouts/           # โครงร่างหน้าเว็บหลัก
├── middleware/        # Route Guard (auth, verified, admin)
├── model/             # TypeScript Interfaces & Types
├── pages/             # หน้าเว็บทั้งหมด (Routing อัตโนมัติตามชื่อไฟล์)
├── public/            # ไฟล์ Static (รูปภาพ, LaTeX Template, PDF Print)
├── server/            # Nitro API Routes, Repositories, Utilities และ SQL Migrations
├── services/          # ตัวกลางเรียก API และ Supabase
└── utils/             # ฟังก์ชันช่วยเหลือและตัวสร้างไฟล์ LaTeX
```

---

## การติดตั้งและรันบนเครื่อง (Local Development)

ต้องใช้ **Node.js >= 18.20.0**

1. **โคลนโปรเจกต์และติดตั้งแพ็กเกจ**
   ```bash
   npm install
   ```

2. **ตั้งค่าตัวแปรสภาพแวดล้อม**
   คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วกรอกค่าการเชื่อมต่อ Supabase, SMTP, Session/OTP Secret และ Gemini API Key ให้ครบ
   ```bash
   cp .env.example .env
   ```
   สามารถสุ่มค่า `NUXT_SESSION_PASSWORD` และ `OTP_SECRET` (ความยาว 64 ตัวอักษรฐานสิบหก) ได้ด้วยคำสั่ง:
   ```bash
   node -e "const c=require('crypto'); console.log('NUXT_SESSION_PASSWORD='+c.randomBytes(32).toString('hex')+'\nOTP_SECRET='+c.randomBytes(32).toString('hex'))"
   ```

3. **รันเซิร์ฟเวอร์พัฒนา**
   ```bash
   npm run dev
   ```
   เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

4. **Build และทดสอบโหมด Production**
   ```bash
   npm run build
   npm run preview
   ```

---

## เอกสารเพิ่มเติม

ดูรายละเอียดการตั้งค่าฐานข้อมูล, ระบบส่งอีเมล, และคู่มือการส่งต่อ/ดูแลรักษาระบบได้ที่ [HANDOVER.md](./HANDOVER.md)
