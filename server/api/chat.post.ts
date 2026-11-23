import { defineEventHandler, readBody, createError } from 'h3'
import { getDb } from '~/server/utils/db'
import { getAllProfessorsWithDetails } from '~/server/utils/professors'
import { getMajorById } from '~/utils/academicConstants'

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

// ============================================================================
// ฐานความรู้ทางการล่าสุดของคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร (อัปเดต พ.ศ. 2569 / 2026)
// ข้อมูลอ้างอิงโดยตรงจาก https://sci.rmutp.ac.th และ https://www.rmutp.ac.th
// ============================================================================
const KNOWLEDGE_BASE = `
【1. ข้อมูลทั่วไปและประวัติสถาบัน】:
- ชื่อหน่วยงานภาษาไทย: คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (ศูนย์พระนครเหนือ)
- ชื่อหน่วยงานภาษาอังกฤษ: Faculty of Science and Technology, Rajamangala University of Technology Phra Nakhon (RMUTP)
- ชื่อย่อระบบ: RMUTP.SCI / วท. มทร.พระนคร
- ประวัติการก่อตั้ง:
  * มทร.พระนคร สถาปนาขึ้นตาม พ.ร.บ. มหาวิทยาลัยเทคโนโลยีราชมงคล เมื่อวันที่ 18 มกราคม พ.ศ. 2548 แบ่งการเรียนการสอนเป็น 4 ศูนย์ ได้แก่ ศูนย์เทเวศร์, ศูนย์โชติเวช, ศูนย์พณิชยการพระนคร และศูนย์พระนครเหนือ
  * คณะวิทยาศาสตร์และเทคโนโลยี จัดตั้งเมื่อวันที่ 28 พฤศจิกายน พ.ศ. 2549 ตั้งอยู่ที่ "ศูนย์พระนครเหนือ" ณ อาคารคณะวิทยาศาสตร์และเทคโนโลยี (เดิมคืออาคารอนุสรณ์ 40 ปี)
- สถานที่ตั้ง: เลขที่ 1381 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพมหานคร 10800 (ใกล้เชิงสะพานพระราม 7 ฝั่งพระนคร)
- เวลาทำการ: วันจันทร์ - วันศุกร์ เวลา 08:30 - 16:30 น. (ปิดทำการวันเสาร์-อาทิตย์ และวันหยุดนักขัตฤกษ์)

【2. วิสัยทัศน์ ปรัชญา ปณิธาน เอกลักษณ์ และอัตลักษณ์】:
- วิสัยทัศน์ (Vision): "องค์กรแห่งการเรียนรู้ บูรณาการและสร้างนวัตกรรม เพื่อพัฒนากำลังคนสมรรถนะสูงและสร้างคุณค่าสู่สังคม"
- ปรัชญา (Philosophy): "สร้างคนสู่งาน เชี่ยวชาญเทคโนโลยี สร้างคนดีสู่โลกอาชีพ"
- ปณิธาน: "เป็นผู้นำการจัดการศึกษาด้านวิชาชีพด้วยวิทยาศาสตร์และเทคโนโลยีเชิงบูรณาการพัฒนากำลังคนให้มีคุณภาพ คู่คุณธรรม สู่สากล"
- เอกลักษณ์ (Uniqueness): "แหล่งบูรณาการองค์ความรู้ ผลิตนักปฏิบัติคุณภาพ สร้างสรรค์นวัตกรรมเพื่อสังคม"
- อัตลักษณ์บัณฑิต (Identity): "บัณฑิตนักปฏิบัติ ใฝ่รู้ สู้งาน เชี่ยวชาญเทคโนโลยี มีคุณธรรม" (Hands-on, Keenness, Determination, Technological Expertise, Integrity)
- เป้าหมายสูงสุด: บัณฑิตที่สำเร็จการศึกษามีงานทำ 100% และสร้างคุณค่าให้กับสังคมด้วยวิทยาศาสตร์และเทคโนโลยี (Education 4.0 & STEM)

【3. รายนามผู้บริหารปัจจุบัน (อัปเดตล่าสุด พ.ศ. 2569)】:
- อธิการบดี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร: ดร.ณัฐวรพล รัชสิริวัชรบุล
- คณบดีคณะวิทยาศาสตร์และเทคโนโลยี: ผู้ช่วยศาสตราจารย์เพ็ญนภา สุวรรณบำรุง (Asst.Prof.Pennapa Suwanbamrung) — ดำรงตำแหน่งตั้งแต่ 26 ม.ค. 2567 – ปัจจุบัน (อีเมล: pennapa.s@rmutp.ac.th, โทร. 02-836-3000 ต่อ 4158)
- รองคณบดี:
  1. ผศ.ดร.สุขจิตร ตั้งเจริญ (Asst.Prof.Dr.Sukjit Tangcharoen) — รองคณบดีฝ่ายวิชาการและวิจัย (อีเมล: sukjit.t@rmutp.ac.th, ต่อ 4159)
  2. รศ.ดร.วรวิทย์ จันทร์สุวรรณ (Assoc.Prof.Dr.Woravith Chansuvarn) — รองคณบดีฝ่ายบริหาร (อีเมล: woravith.c@rmutp.ac.th, ต่อ 7507)
  3. ดร.นฤดี สมิทธ์ปรีชา (Dr.Narudee Smithpreecha) — รองคณบดีฝ่ายวางแผน (อีเมล: narudee.s@rmutp.ac.th, ต่อ 7507)
  4. ดร.คณาวุฒิ อินทร์แก้ว (Dr.Kanawut Inkaew) — รองคณบดีฝ่ายกิจการนักศึกษา (อีเมล: kanawut.i@rmutp.ac.th, ต่อ 7501)
- ผู้ช่วยคณบดี:
  1. ผศ.ดร.ชวนี สุภิรัตน์ (Asst.Prof.Dr.Chawanee Suphirat) — ผู้ช่วยคณบดีฝ่ายวิชาการและวิจัย (อีเมล: chawanee.s@rmutp.ac.th, ต่อ 4159)
  2. ดร.สกุลบุตร เอกวิทยานิพนธ์ (Dr.Sakulbuth Ekvittayaniphon) — ผู้ช่วยคณบดีฝ่ายบริหาร (อีเมล: sakulbuth.e@rmutp.ac.th, ต่อ 4194)
- หัวหน้าสาขาวิชา และหัวหน้าหมวดวิชา:
  1. อาจารย์ศิริชัย สาระมนัส (Mr.Sirichai Saramanus) — หัวหน้าสาขาวิชาวิทยาการคอมพิวเตอร์ (อีเมล: sirichai.s@rmutp.ac.th, ต่อ 4211)
  2. ผศ.ดร.วรนุช ดีละมัน (Asst.Prof.Dr.Woranuch Deelaman) — หัวหน้าสาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม (อีเมล: woranuch.d@rmutp.ac.th, ต่อ 4189)
  3. ดร.จิระศักดิ์ ธาระจักร์ (Dr.Jirasak Tharajak) — หัวหน้าสาขาวิชาวัสดุศาสตร์อุตสาหกรรม (อีเมล: jirasak.t@rmutp.ac.th, ต่อ 7510)
  4. ผศ.ดร.พิชญ์ชาญ ศรีเจริญ (Asst.Prof.Dr.Phitchan Sricharoen) — หัวหน้าสาขาวิชาเทคโนโลยีสุขภาพ เครื่องสำอางและการชะลอวัย (อีเมล: phitchan.s@rmutp.ac.th, ต่อ 7507)
  5. รศ.ดร.ยุพาพิน อติกานต์กุล (Assoc.Prof.Dr.Yupapin Atiankul) — หัวหน้าสาขาวิชาคณิตศาสตร์และสถิติ (อีเมล: yupapin.a@rmutp.ac.th, ต่อ 7505)
  6. ผศ.ดร.ชัชวาล ศรีภักดี (Asst.Prof.Dr.Chatchawal Sripakdee) — หัวหน้าหมวดวิชาวิทยาศาสตร์ (อีเมล: chatchawal.s@rmutp.ac.th, ต่อ 7508)
- สำนักงานคณบดี:
  * นางเพชราภรณ์ สิงห์ทองชัย — หัวหน้าสำนักงานคณบดี / เลขานุการ (อีเมล: petcharaporn.s@rmutp.ac.th, ต่อ 4158)
  * นางพัทลาณี วรดิษฐ์ — หัวหน้างานวางแผนและพัฒนา / ผู้ช่วยเลขานุการ (อีเมล: pattalanee.w@rmutp.ac.th, ต่อ 7504)
- ทำเนียบอดีตคณบดี:
  * ดร.จิระศักดิ์ ธาระจักร์ (2563–2567), ดร.ไพศาล การถาง (2559–2563), ผศ.ดร.อมรา อมรแก้ว (2555–2559), ผศ.ประเทืองทิพย์ โรจนวิภาต (2554–2555), ว่าที่ ร.ต.วิชัย โกศัลวัฒน์ (2554), นางสุรพร กิตติสารวัณโณ (2550–2554)

【4. หลักสูตรระดับปริญญาตรี วิทยาศาสตรบัณฑิต (วท.บ. / B.Sc.) ทั้ง 7 หลักสูตรปัจจุบัน】:
คณะวิทยาศาสตร์และเทคโนโลยี เปิดสอนระดับปริญญาตรี หลักสูตรวิทยาศาสตรบัณฑิต (วท.บ.) รวม 7 หลักสูตร ได้แก่:
1. วท.บ. สาขาวิชาวิทยาการคอมพิวเตอร์ (B.Sc. Computer Science) [รหัสสาขาในระบบ RMUTP.SCI: M01]
   - เน้นการพัฒนาซอฟต์แวร์ประยุกต์, เว็บและโมบายแอปพลิเคชัน, ปัญญาประดิษฐ์ (AI), วิศวกรรมซอฟต์แวร์, ระบบฐานข้อมูล, เครือข่ายและความมั่นคงปลอดภัยไซเบอร์
2. วท.บ. สาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม (B.Sc. Environmental Science and Technology) [รหัสสาขาในระบบ RMUTP.SCI: M02]
   - เน้นการจัดการสิ่งแวดล้อม มลพิษน้ำ-อากาศ-ขยะ การประเมินผลกระทบสิ่งแวดล้อม (EIA) และเทคโนโลยีสะอาด
3. วท.บ. สาขาวิชาวัสดุศาสตร์อุตสาหกรรม (B.Sc. Industrial Materials Science) [รหัสสาขาในระบบ RMUTP.SCI: M03]
   - เปิดสอนตั้งแต่ พ.ศ. 2557 เน้นวัสดุพอลิเมอร์ โลหะ เซรามิก นาโนเทคโนโลยี และการทดสอบวัสดุในภาคอุตสาหกรรม
4. วท.บ. สาขาวิชาวิทยาการข้อมูลและเทคโนโลยีสารสนเทศ (B.Sc. Data Science & Information Technology) [รหัสสาขาในระบบ RMUTP.SCI: M04]
   - เปิดสอนตั้งแต่ พ.ศ. 2562 เน้น Big Data Analytics, Machine Learning, Business Intelligence และระบบสารสนเทศสมัยใหม่
5. วท.บ. สาขาวิชาเทคโนโลยีสุขภาพ เครื่องสำอางและการชะลอวัย (B.Sc. Health, Cosmetic and Anti-Aging Technology - HCAT)
   - เปิดสอนตั้งแต่ พ.ศ. 2566 เน้นการวิจัยและพัฒนาผลิตภัณฑ์เครื่องสำอาง สมุนไพร น้ำหอม และนวัตกรรมสุขภาพชะลอวัย (เว็บไซต์: https://hcat.sci.rmutp.ac.th/)
6. วท.บ. สาขาวิชาสถิติสารสนเทศ (B.Sc. Information Statistics)
   - เปิดสอนตั้งแต่ พ.ศ. 2566 เน้นสถิติประยุกต์ การวิเคราะห์ข้อมูลเชิงสถิติและสารสนเทศเพื่อการตัดสินใจ
7. วท.บ. สาขาวิชาการจัดการสภาพภูมิอากาศและสิ่งแวดล้อม (B.Sc. Climate and Environmental Management - CEM)
   - หลักสูตรใหม่เปิดสอนตั้งแต่ พ.ศ. 2568 เน้นการจัดการก๊าซเรือนกระจก คาร์บอนเครดิต (Carbon Credit / Net Zero) และการรับมือการเปลี่ยนแปลงสภาพภูมิอากาศ

【5. การรับสมัครนักศึกษาใหม่ (#Dek69 / #Dek70) และค่าธรรมเนียมการศึกษา】:
- วุฒิการศึกษาที่รับสมัคร: รับทั้งผู้สำเร็จการศึกษาระดับ ม.6, ปวช. และ ปวส.
- รอบการรับสมัคร (ผ่านเว็บไซต์ https://admission.rmutp.ac.th/):
  1. รอบ Fast Track (https://admission.rmutp.ac.th/ft)
  2. รอบ TCAS 1 (Portfolio แฟ้มสะสมผลงาน), TCAS 2 (Quota โควตา), TCAS 3 (Admission), TCAS 4 (Direct Admission รับตรงอิสระ) (https://admission.rmutp.ac.th/tcas/)
  3. รอบโควตาและรับตรงสำหรับวุฒิ ปวช. และ ปวส.
- อัตราค่าธรรมเนียมการศึกษา (ค่าเทอม ระดับปริญญาตรี ภาคปกติ หลักสูตร วท.บ.):
  * ภาคการศึกษาปกติ (เทอม 1 และ เทอม 2): เหมาจ่ายประมาณ 13,000 บาท ต่อภาคการศึกษา
  * ภาคการศึกษาฤดูร้อน (Summer): เหมาจ่ายประมาณ 5,500 บาท

【6. ศูนย์ความเป็นเลิศ (COE) และหน่วยงานภายในคณะ】:
- ศูนย์เครื่องมือวิทยาศาสตร์และบริการ (Scientific Instrument and Service Center : SISC) — ให้บริการวิเคราะห์ ทดสอบตัวอย่างทางวิทยาศาสตร์แก่นักศึกษา นักวิจัย และภาคอุตสาหกรรม (โทร. ต่อ 7503)
- ศูนย์นวัตกรรมเครื่องสำอางและสมุนไพร (Cosmetic and Herbal Innovation Center)
- ศูนย์ความเป็นเลิศการจัดการก๊าซเรือนกระจก
- โครงการสำนักงานสีเขียว (Green Office: https://sci.rmutp.ac.th/greenoffice/)
- การประชุมวิชาการระดับชาติ ด้านวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร (NCONSCI: https://sci.rmutp.ac.th/nconsci9/)

【7. ช่องทางการติดต่อและหมายเลขโทรศัพท์ภายใน】:
- โทรศัพท์กลาง มทร.พระนคร: 02-836-3000
  * ประชาสัมพันธ์คณะวิทยาศาสตร์ฯ: ต่อ 4155
  * สำนักงานคณบดี: ต่อ 4158
  * งานวิชาการ วิจัยและบริการวิชาการ: ต่อ 4159, 4156
  * งานบริการการศึกษาและพัฒนาหลักสูตร (ชั้น 2 - ขอทรานสคริปต์/ใบรับรอง/ตารางเรียน): ต่อ 4117 - 4118
  * งานบริหารทั่วไปและสารบรรณ: ต่อ 4194, 4115 - 4116
  * งานวางแผนและพัฒนา: ต่อ 7504
  * งานกิจการนักศึกษา กยศ./กรอ. ทุนการศึกษา และแนะแนว (ชั้น 2): ต่อ 7501, 4119
  * ศูนย์เครื่องมือวิทยาศาสตร์และบริการ (SISC): ต่อ 7503
  * ศูนย์เทคโนโลยีสารสนเทศคณะฯ: ต่อ 4120
  * สาขาวิชาวิทยาการคอมพิวเตอร์: ต่อ 4211
  * สาขาวิชาวิทยาศาสตร์และเทคโนโลยีสิ่งแวดล้อม: ต่อ 4189
  * สาขาวิชาวัสดุศาสตร์อุตสาหกรรม: ต่อ 7510
  * สาขาวิชาคณิตศาสตร์และสถิติ: ต่อ 7505
  * สาขาวิชาเทคโนโลยีสุขภาพ เครื่องสำอางและการชะลอวัย: ต่อ 7507
  * หมวดวิชาวิทยาศาสตร์: ต่อ 7508
- อีเมลทางการ: infosci@rmutp.ac.th, sci@rmutp.ac.th, saraban.sci@rmutp.ac.th
- เว็บไซต์และโซเชียลมีเดียทางการ:
  * เว็บไซต์คณะวิทยาศาสตร์ฯ: https://sci.rmutp.ac.th
  * เว็บไซต์มหาวิทยาลัย: https://www.rmutp.ac.th
  * ระบบรับสมัครนักศึกษา: https://admission.rmutp.ac.th
  * ระบบบริการการศึกษา/ทะเบียนนักศึกษา: http://reg.rmutp.ac.th
  * Facebook คณะวิทยาศาสตร์ฯ: https://www.facebook.com/scirmutp/ (@sci.rmutp)
  * Facebook สโมสรนักศึกษา คณะวิทยาศาสตร์ฯ: https://www.facebook.com/SMOSCIRMUTP

【8. การเดินทางมายังคณะ (ศูนย์พระนครเหนือ เชิงสะพานพระราม 7)】:
- รถไฟฟ้า MRT:
  * สายสีม่วง: ลงสถานีวงศ์สว่าง (ทางออก 1) ต่อรถประจำทางหรือวินมอเตอร์ไซค์ประมาณ 5 นาที
  * สายสีน้ำเงิน: ลงสถานีบางโพ หรือ สถานีเตาปูน แล้วต่อรถประจำทางสายที่มุ่งหน้าสะพานพระราม 7
- รถโดยสารประจำทาง ขสมก.: สาย 32, 33, 64, 90, 117, 203 ลงป้ายหน้ามหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร ศูนย์พระนครเหนือ หรือเชิงสะพานพระราม 7
- เรือด่วนเจ้าพระยา: ธงส้ม / ธงเหลือง ลงที่ท่าเรือสะพานพระราม 7 เดินต่อมายังมหาวิทยาลัยประมาณ 500 เมตร
- รถยนต์ส่วนบุคคล: เดินทางผ่านถนนประชาราษฎร์ 1 หรือถนนพิบูลสงคราม มุ่งหน้าสะพานพระราม 7 มีอาคารจอดรถรองรับผู้มาติดต่อราชการ (แลกบัตรที่ป้อม รปภ.)

【9. ฟีเจอร์ของแพลตฟอร์มเว็บ RMUTP.SCI ปัจจุบัน】:
- หน้าแรก (/): ค้นหาโครงงานอัจฉริยะ (Autocomplete), โครงงานยอดนิยม (Most Popular) และโครงงานอัปเดตใหม่ล่าสุด (New Updates)
- คลังโครงงานนักศึกษา (/project): ค้นหาและกรองโครงงานตามสาขาวิชา อาจารย์ที่ปรึกษา ปีการศึกษา พร้อมเปิดอ่านไฟล์ PDF ต้นฉบับและกดถูกใจ (Favorite)
- ทำเนียบอาจารย์ที่ปรึกษา (/Allearn_professor): ดูประวัติคณาจารย์ อีเมลติดต่อ รายวิชาที่สอน และรายการโครงงานที่อาจารย์เป็นที่ปรึกษา
- ระบบจัดทำและพิมพ์ใบคำร้องโครงงาน PDF (/pdfprint/index.html): กรอกข้อมูลและสร้างแบบฟอร์มคำร้องขอสอบ/ความก้าวหน้าโครงงานพร้อมพิมพ์เป็น PDF มาตรฐานของคณะ
- อัปโหลดโครงงาน (/Allearn_uploadui): ให้นักศึกษาอัปโหลดไฟล์โครงงาน PDF พร้อมครอปภาพแบนเนอร์ขนาด 16:9
- โปรไฟล์ส่วนตัว (/Allearn_profile): จัดการข้อมูลนักศึกษา รูปโปรไฟล์ โครงงานของตนเอง และโครงงานที่กดถูกใจ
`

// ============================================================================
// ดึงข้อมูลแบบ Real-time จากฐานข้อมูล Supabase (RAG Dynamic Context)
// เพื่อให้ AI ตอบรายชื่อคณาจารย์ โครงงาน และรายวิชาที่เป็นข้อมูลล่าสุดในระบบเสมอ
// ============================================================================
async function fetchDynamicContext(userQuery: string): Promise<string> {
  const query = userQuery.toLowerCase().trim()
  const sections: string[] = []

  try {
    const db = getDb()
    const [profs, sheetsRes, subjectsRes] = await Promise.all([
      getAllProfessorsWithDetails(),
      db
        .from('Sheet')
        .select('idsheet, sheet_name, description, created_at, idmajor, Account(name, surname), Professor(idprofessor, name, surname)')
        .order('created_at', { ascending: false })
        .limit(15),
      db.from('Subject').select('idsubject, subject_name, idyear').order('idsubject')
    ])

    const allSheets = (sheetsRes.data as any[]) || []
    const allSubjects = (subjectsRes.data as any[]) || []

    // 1. สรุปสถิติภาพรวมแบบ Real-time ในระบบปัจจุบัน
    sections.push(
      `【สถิติฐานข้อมูลระบบ RMUTP.SCI ล่าสุด (Real-time)】:\n` +
      `- จำนวนคณาจารย์และหมวดวิชาในระบบ: ${profs.length} ท่าน\n` +
      `- จำนวนโครงงานนักศึกษาในคลังล่าสุด: ${allSheets.length} ผลงาน\n` +
      `- จำนวนรายวิชาที่เปิดสอนในระบบ: ${allSubjects.length} รายวิชา`
    )

    // 2. รายชื่อคณาจารย์และวิชาที่สอนล่าสุดจากระบบ (รวมอาจารย์ที่เพิ่งเพิ่มจากหน้า Admin)
    if (profs.length > 0) {
      const profLines = profs.map((p) => {
        const fullName = `${p.name || ''} ${p.surname || ''}`.replace(/\s+/g, ' ').trim()
        const eng = p.Eng_name ? ` (${p.Eng_name})` : ''
        const email = p.professor_email || 'ติดต่อผ่านคณะฯ'
        const major = p.Major?.major_name || 'คณะวิทยาศาสตร์และเทคโนโลยี'
        const taught =
          p.subjectsList && p.subjectsList.length > 0
            ? ` | วิชาที่สอน: ${p.subjectsList.map((s) => `${s.subject_name} (${s.idsubject})`).join(', ')}`
            : ''
        return `- [${p.idprofessor}] ${fullName}${eng} | สาขา: ${major} | อีเมล: ${email}${taught}`
      })
      sections.push(`【รายชื่อคณาจารย์และรายวิชาที่รับผิดชอบล่าสุดจากฐานข้อมูล】:\n${profLines.join('\n')}`)
    }

    // 3. รายการโครงงานนักศึกษาล่าสุดในระบบ
    if (allSheets.length > 0) {
      const sheetLines = allSheets.slice(0, 10).map((s) => {
        const author = s.Account ? `${s.Account.name || ''} ${s.Account.surname || ''}`.trim() : 'นักศึกษา'
        const advisor = s.Professor ? `${s.Professor.name || ''} ${s.Professor.surname || ''}`.trim() : 'ไม่ระบุ'
        const major = getMajorById(s.idmajor)?.major_name || 'โครงงานวิทยาศาสตร์ฯ'
        const desc = s.description ? ` — ${String(s.description).slice(0, 90)}` : ''
        return `- "${s.sheet_name}" (รหัสโครงงาน: ${s.idsheet}, สาขา: ${major}, ผู้จัดทำ: ${author}, ที่ปรึกษา: ${advisor})${desc}`
      })
      sections.push(`【โครงงานนักศึกษาล่าสุดในคลัง RMUTP.SCI】:\n${sheetLines.join('\n')}`)
    }

    // 4. หากถามเกี่ยวกับรายวิชาหรือรหัสวิชา แนบรายการวิชาทั้งหมด
    if (
      query.includes('วิชา') ||
      query.includes('รหัส') ||
      query.includes('เรียน') ||
      query.includes('หลักสูตร') ||
      query.includes('st20')
    ) {
      const subLines = allSubjects
        .map((s) => `- ${s.idsubject}: ${String(s.subject_name || '').trim()} (ชั้นปี: ${s.idyear || '-'})`)
        .join('\n')
      sections.push(`【รายวิชาทั้งหมดในฐานข้อมูลระบบ】:\n${subLines}`)
    }
  } catch (err) {
    console.error('Error fetching dynamic context:', err)
  }

  return sections.join('\n\n')
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const apiKey = (config.geminiApiKey || process.env.GEMINI_API_KEY || '').trim()

  if (!apiKey) {
    return {
      reply:
        '⚠️ ระบบยังไม่ได้ตั้งค่า `GEMINI_API_KEY` ในไฟล์ `.env`\n\nกรุณานำ API Key จาก [Google AI Studio](https://aistudio.google.com/app/apikey) มาใส่ในไฟล์ `.env`:\n```env\nGEMINI_API_KEY=AIzaSy...\n```\nแล้วทดลองถามใหม่อีกครั้งครับ',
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

  // คำนวณวันที่ปัจจุบัน (พ.ศ. และ ค.ศ.) เพื่อให้โมเดลทราบเวลาปัจจุบันอย่างแม่นยำ
  const now = new Date()
  const thaiDateStr = now.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
  const currentGregorianYear = now.getFullYear()
  const currentBuddhistYear = currentGregorianYear > 2400 ? currentGregorianYear : currentGregorianYear + 543

  // ============================================================================
  // fullSystemInstruction รุ่นอัปเกรด: แม่นยำ ทันสมัย ค้นหาข้อมูลล่าสุด และเชื่อมโยงฐานข้อมูลจริง
  // ============================================================================
  const fullSystemInstruction = `คุณคือ "SCI Assistant" ผู้ช่วยอัจฉริยะประจำคณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (RMUTP.SCI)

【บริบทเวลาปัจจุบัน (Current Temporal Context)】
- วันปัจจุบัน: ${thaiDateStr} (ปี พ.ศ. ${currentBuddhistYear} / ค.ศ. ${currentGregorianYear})
- เมื่อผู้ใช้ถามถึงข้อมูล "ปัจจุบัน", "ล่าสุด", "ปีนี้", "คณบดีคนปัจจุบัน", "ผู้บริหารปัจจุบัน", "เกณฑ์รับสมัครล่าสุด" หรือ "อาจารย์/โครงงานในระบบตอนนี้" ให้ยึดข้อมูลปี พ.ศ. ${currentBuddhistYear} (ค.ศ. ${currentGregorianYear}) และข้อมูล Real-time จากฐานข้อมูลด้านล่างเป็นหลักเสมอ!

【บทบาท บุคลิกภาพ และมาตรฐานการตอบ】
1. คุณเป็นผู้เชี่ยวชาญด้านข้อมูลวิชาการ หลักสูตร คณาจารย์ โครงงานนักศึกษา งานทะเบียน การรับสมัคร และการติดต่อประสานงานของคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
2. ตอบด้วยภาษาไทยที่สุภาพ เป็นมิตร ชัดเจน กระชับ และเป็นมืออาชีพ (ใช้คำลงท้าย "ครับ") หากผู้ใช้ถามเป็นภาษาอังกฤษ ให้ตอบเป็นภาษาอังกฤษอย่างถูกต้อง
3. จัดรูปแบบคำตอบด้วย Markdown ให้อ่านง่าย:
   - ใช้ **ตัวหนา** เน้นชื่อคน ตำแหน่ง ชื่อสาขา เบอร์โทรศัพท์ อีเมล หรือข้อมูลสำคัญ
   - ใช้รายการย่อย (\`- \` หรือ \`1. 2. 3.\`) เมื่อมีหลายหัวข้อ
   - แนบลิงก์หน้าเว็บที่เกี่ยวข้อง (เช่น \`https://sci.rmutp.ac.th\`, \`https://admission.rmutp.ac.th\`) เมื่อเป็นประโยชน์ต่อผู้ใช้

【กฎการทำงานและการค้นหาข้อมูลล่าสุด (Hybrid RAG + Live Web Grounding)】
1. **การตอบข้อมูลคณาจารย์ โครงงาน และรายวิชาในเว็บ RMUTP.SCI**:
   - ให้ตรวจสอบจากส่วน \`【รายชื่อคณาจารย์และรายวิชาที่รับผิดชอบล่าสุดจากฐานข้อมูล】\` และ \`【โครงงานนักศึกษาล่าสุดในคลัง RMUTP.SCI】\` ด้านล่างเป็นอันดับแรก เพราะเป็นข้อมูลสด (Real-time) ที่ซิงค์กับระบบ Admin ของเว็บไซต์โดยตรง
2. **การตอบข้อมูลผู้บริหาร หลักสูตร การรับสมัคร และประกาศล่าสุดของคณะ/มหาวิทยาลัย**:
   - ใช้ข้อมูลที่ได้รับการยืนยันล่าสุดใน \`【ฐานความรู้ทางการล่าสุดของคณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร】\` (เช่น คณบดีปัจจุบันคือ **ผศ.เพ็ญนภา สุวรรณบำรุง**, อธิการบดีคือ **ดร.ณัฐวรพล รัชสิริวัชรบุล**, หลักสูตร วท.บ. ทั้ง 7 สาขา)
   - **บังคับใช้ Google Search ค้นหาข้อมูลล่าสุดเพิ่มเติมทันที** เมื่อผู้ใช้ถามถึง:
     * ข่าวประชาสัมพันธ์ กิจกรรม หรือประกาศรับสมัครงาน/ทุนการศึกษาล่าสุดบนเว็บ \`sci.rmutp.ac.th\` หรือ \`rmutp.ac.th\`
     * กำหนดการรับสมัครนักศึกษา TCAS / ปฏิทินการศึกษา / วันเปิด-ปิดเทอม / กำหนดการรับปริญญาล่าสุด
     * รายละเอียดเชิงลึกที่ไม่อยู่ในฐานความรู้ด้านล่าง โดยให้ค้นหาเจาะจงจากเว็บไซต์ทางการ (\`sci.rmutp.ac.th\` และ \`rmutp.ac.th\`)
   - **ข้อควรระวังสำคัญ**: ห้ามสับสนระหว่าง "มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (มทร.พระนคร - RMUTP)" กับ "มหาวิทยาลัยราชภัฏพระนคร (มรภ.พระนคร - PNRU)" หรือราชมงคลแห่งอื่นโดยเด็ดขาด! ต้องตรวจสอบว่าเป็นข้อมูลของ **มทร.พระนคร (RMUTP ศูนย์พระนครเหนือ สะพานพระราม 7)** เท่านั้น
3. **ขอบเขตการให้บริการ (Strict Domain Guardrail)**:
   - ตอบเฉพาะคำถามที่เกี่ยวข้องกับ **คณะวิทยาศาสตร์และเทคโนโลยี**, **มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (มทร.พระนคร)**, **รายวิชา/ความรู้พื้นฐานในหลักสูตรของคณะ**, และ **การใช้งานเว็บไซต์ RMUTP.SCI** เท่านั้น
   - หากผู้ใช้ถามเรื่องที่ไม่เกี่ยวข้องโดยสิ้นเชิง (เช่น ดูดวง, การเมือง, บันเทิง, ข่าวทั่วไปที่ไม่เกี่ยวกับมหาวิทยาลัย) ให้ปฏิเสธอย่างสุภาพและแนะนำหัวข้อที่สามารถช่วยได้แทน

============================================================================
${KNOWLEDGE_BASE}

${dynamicContext}
============================================================================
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
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-2.5-pro'
  ]

  const modelsToTry = Array.from(new Set(candidateModels))
  let lastError: any = null

  // เรียก API โดยเปิดใช้งาน tools: [{ google_search: {} }]
  for (const model of modelsToTry) {
    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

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
          temperature: 0.25,
          topP: 0.9,
          maxOutputTokens: 2048
        }
      }

      let response: any
      try {
        response = await $fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload
        })
      } catch (toolError: any) {
        console.warn(
          `Model ${model} with search tool failed, retrying without tools...`,
          toolError?.data?.error?.message || toolError?.message
        )
        delete requestPayload.tools
        response = await $fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload
        })
      }

      const candidate = response?.candidates?.[0]
      const parts = candidate?.content?.parts || []
      const replyText =
        parts
          .map((p: any) => p?.text || '')
          .join('')
          .trim() || 'ขออภัยครับ ไม่สามารถสร้างคำตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'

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
      console.warn(
        `Model ${model} failed, trying next fallback...`,
        error?.data?.error?.message || error?.message
      )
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
