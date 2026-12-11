import { ref, computed, watch, onMounted } from 'vue'

export type Lang = 'th' | 'en'

const translations: Record<Lang, Record<string, string>> = {
  th: {
    // Navbar
    'nav.brand.title': 'Science and Technology',
    'nav.brand.subtitle': 'วิทยาศาสตร์และเทคโนโลยี',
    'nav.home': 'หน้าแรก',
    'nav.project': 'คลังโครงงาน',
    'nav.advisor': 'อาจารย์ที่ปรึกษา',
    'nav.contact': 'ติดต่อเรา',
    'nav.login': 'เข้าสู่ระบบ',
    'nav.profile': 'โปรไฟล์ส่วนตัว',
    'nav.logout': 'ออกจากระบบ',
    'nav.allProjectsTooltip': 'คลังโปรเจกต์และผลงาน',
    'nav.switchLang': 'เปลี่ยนเป็นภาษาอังกฤษ (Switch to English)',

    // Sidebar
    'sidebar.home': 'หน้าแรก (Home)',
    'sidebar.project': 'คลังโครงงาน (Project)',
    'sidebar.advisor': 'อาจารย์ที่ปรึกษา (Advisor)',
    'sidebar.pdfprint': 'จัดทำคำร้อง (PDF Print)',
    'sidebar.latexStudio': 'สร้างเล่มโครงงาน (LaTeX)',
    'sidebar.upload': 'อัปโหลดผลงาน',
    'sidebar.contact': 'ติดต่อคณะ (Contact)',
    'sidebar.profile': 'โปรไฟล์ของฉัน',
    'sidebar.admin': 'แผงควบคุมระบบ',

    // Hero
    'hero.badge': 'คณะวิทยาศาสตร์และเทคโนโลยี • มทร.พระนคร',
    'hero.title': 'คลังโครงงานและผลงานวิจัยนักศึกษา',
    'hero.subtitle': 'สืบค้นเล่มโปรเจกต์ วิทยานิพนธ์ และเอกสารวิชาการ คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร',
    'hero.searchPlaceholder': 'ค้นหาชื่อโปรเจกต์, หัวข้องานวิจัย, รายวิชา...',
    'hero.clearSearch': 'ล้างข้อความ',
    'hero.searchButton': 'ค้นหาโปรเจกต์',
    'hero.matchingHeader': 'โปรเจกต์ที่ตรงกับคำค้นหา',
    'hero.foundItems': 'พบ {count} รายการ',
    'hero.noResults': 'ไม่พบผลงานที่ตรงกับคำค้นหา',
    'hero.seeAllResults': 'ดูผลการค้นหาทั้งหมดสำหรับ "{query}"',
    'hero.quickFilterLabel': 'สาขาวิชา:',
    'hero.tag.cs': 'วิทยาการคอมพิวเตอร์',
    'hero.tag.ds': 'วิทยาการข้อมูล & IT',
    'hero.tag.env': 'สิ่งแวดล้อม',
    'hero.tag.mat': 'วัสดุศาสตร์ฯ',
    'hero.stat.projects': 'โปรเจกต์',
    'hero.stat.advisors': 'อาจารย์',
    'hero.stat.students': 'นักศึกษา',
    'hero.stat.users': 'บัญชีผู้ใช้',

    // Showcase sections (Index)
    'home.popular.title': 'โครงงานยอดนิยม',
    'home.popular.subtitle': 'ผลงานที่ได้รับความสนใจและคะแนนรีวิวระดับยอดเยี่ยม',
    'home.popular.seeAll': 'ดูทั้งหมด',
    'home.newUpdates.title': 'อัปเดตล่าสุด',
    'home.newUpdates.subtitle': 'ผลงานและเอกสารวิชาการที่เพิ่งเผยแพร่เข้าสู่คลัง',
    'home.score': 'คะแนน',
    'home.seeOriginal': 'ดูรายละเอียด',
    'home.by': 'โดย',
    'home.advisor': 'อาจารย์ที่ปรึกษา',
    'home.unknownAdvisor': 'คณาจารย์ประจำสาขาวิชา',
    'home.unknownAuthor': 'นักศึกษาคณะวิทยาศาสตร์ฯ',

    // Quick Access cards
    'home.quick.title': 'ทางลัดระบบบริการ',
    'home.quick.subtitle': 'เข้าถึงฟีเจอร์หลักของระบบคลังผลงานได้อย่างรวดเร็ว',
    'home.quick.catalogTitle': 'คลังผลงานทั้งหมด',
    'home.quick.catalogDesc': 'สืบค้นและดาวน์โหลดเอกสารโครงงานนักศึกษาทุกสาขาวิชา',
    'home.quick.advisorTitle': 'ทำเนียบคณาจารย์',
    'home.quick.advisorDesc': 'ค้นหาอาจารย์ที่ปรึกษา หัวข้องานวิจัย และข้อมูลติดต่อ',
    'home.quick.uploadTitle': 'ส่งเล่มโครงงาน',
    'home.quick.uploadDesc': 'ระบบอัปโหลดเล่มผลงานและเอกสารสำหรับนักศึกษา',
    'home.quick.btn': 'เข้าสู่ระบบ',

    // Faculty Banner
    'home.banner.title': 'ศูนย์รวมผลงานทางวิชาการและนวัตกรรม',
    'home.banner.desc': 'ส่งเสริมศักยภาพทางวิทยาศาสตร์ เทคโนโลยี และการวิจัย เพื่อสร้างสรรค์นวัตกรรมสู่อนาคต',
    'home.banner.btn': 'เยี่ยมชมเว็บไซต์คณะ',

    // Project Catalog Page
    'project.title': 'คลังโครงงานทั้งหมด',
    'project.subtitle': 'สืบค้นโครงงาน วิทยานิพนธ์ และผลงานวิจัย คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร',
    'project.searchPlaceholder': 'ค้นหาชื่อโครงงาน, หัวข้องานวิจัย, บทคัดย่อ...',
    'project.filterMajor': 'ทุกสาขาวิชา',
    'project.filterAdvisor': 'อาจารย์ที่ปรึกษาทั้งหมด',
    'project.filterYear': 'ทุกปีการศึกษา',
    'project.sortLatest': 'ล่าสุด',
    'project.sortPopular': 'ยอดนิยม',
    'project.sortName': 'ตามชื่อ ก-ฮ',
    'project.foundCount': 'พบ {count} โครงงาน',
    'project.resetFilters': 'รีเซ็ตตัวกรอง',
    'project.emptyTitle': 'ไม่พบโครงงานที่ตรงกับเงื่อนไข',
    'project.emptySubtitle': 'ลองเปลี่ยนคำค้นหา หรือรีเซ็ตตัวกรองด้านบนเพื่อดูรายการทั้งหมด',
    'project.viewDetails': 'เปิดอ่านเล่ม',
    'project.viewOriginal': 'ดูต้นฉบับ',

    // Contact Page
    'contact.title': 'ติดต่อเรา คณะวิทยาศาสตร์และเทคโนโลยี',
    'contact.subtitle': 'ศูนย์ข้อมูลการติดต่อ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร (ศูนย์พระนครเหนือ) พร้อมให้บริการ ให้คำปรึกษา และตอบข้อซักถามด้านวิชาการ การศึกษา และกิจกรรมนักศึกษา',
    'contact.btnDirections': 'แผนที่และการเดินทาง',
    'contact.btnCall': '0 2836 3000',
    'contact.hoursPill': 'จันทร์ – ศุกร์: 08:30 – 16:30 น.',
    'contact.cardLocation': 'ที่ตั้งคณะ',
    'contact.cardPhone': 'เบอร์โทรศัพท์',
    'contact.cardEmail': 'อีเมลติดต่อ',
    'contact.cardHours': 'เวลาทำการ',
    'contact.locationDetail': 'คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร (ศูนย์พระนครเหนือ) 1381 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพฯ 10800',
    'contact.phoneDetail1': 'ต่อ 4117-4118 (งานบริการการศึกษา)',
    'contact.phoneDetail2': 'ต่อ 4115-4116 (งานบริหารทั่วไป)',
    'contact.hoursDetail': 'วันจันทร์ – วันศุกร์: 08:30 – 16:30 น.',
    'contact.hoursClosed': 'หยุดวันเสาร์-อาทิตย์ และวันหยุดนักขัตฤกษ์',
    'contact.travelHeading': 'การเดินทางมายังคณะ',
    'contact.travelSub': 'สะดวกทุกรูปแบบการเดินทาง ทั้งรถไฟฟ้า รถประจำทาง เรือด่วน และรถยนต์ส่วนบุคคล',
    'contact.faqHeading': 'คำถามที่พบบ่อย (FAQs)',
    'contact.faqSub': 'รวบรวมข้อสงสัยและคำถามที่พบบ่อยเกี่ยวกับการติดต่อและบริการทางการศึกษา',

    // Footer
    'footer.brandTitle': 'RMUTP.SCI',
    'footer.facultyName': 'คณะวิทยาศาสตร์และเทคโนโลยี',
    'footer.desc': 'ศูนย์รวมชีทสรุปบทเรียน เอกสารการเรียน และคลังความรู้สำหรับนักศึกษา คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
    'footer.address': '1381 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง เขตบางซื่อ กรุงเทพฯ 10800 (ศูนย์พระนครเหนือ)',
    'footer.phone': '0 2836 3000 ต่อ 4117-4118',
    'footer.servicesTitle': 'ระบบบริการนักศึกษา',
    'footer.externalTitle': 'ลิงก์ภายนอกที่เกี่ยวข้อง',
    'footer.officialWeb': 'เว็บไซต์ทางการ คณะวิทยาศาสตร์และเทคโนโลยี',
    'footer.universityWeb': 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
    'footer.contactSupport': 'ช่องทางติดต่อและแจ้งปัญหา',
    'footer.copyright': '© 2026 คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร สงวนลิขสิทธิ์'
  },

  en: {
    // Navbar
    'nav.brand.title': 'Science and Technology',
    'nav.brand.subtitle': 'RMUTP Faculty of Science and Technology',
    'nav.home': 'Home',
    'nav.project': 'Projects',
    'nav.advisor': 'Advisors',
    'nav.contact': 'Contact',
    'nav.login': 'Sign In',
    'nav.profile': 'My Profile',
    'nav.logout': 'Sign Out',
    'nav.allProjectsTooltip': 'Project Catalog & Archive',
    'nav.switchLang': 'สลับเป็นภาษาไทย (Switch to Thai)',

    // Sidebar
    'sidebar.home': 'Home',
    'sidebar.project': 'Projects',
    'sidebar.advisor': 'Advisors',
    'sidebar.pdfprint': 'Generate Form (PDF Print)',
    'sidebar.latexStudio': 'LaTeX Thesis Studio',
    'sidebar.upload': 'Upload Work',
    'sidebar.contact': 'Contact Us',
    'sidebar.profile': 'My profile',
    'sidebar.admin': 'Admin console',

    // Hero
    'hero.badge': 'FACULTY OF SCIENCE & TECHNOLOGY • RMUTP',
    'hero.title': 'Student Project & Research Archive',
    'hero.subtitle': 'Explore student projects, theses, and academic archives from Faculty of Science and Technology, RMUTP',
    'hero.searchPlaceholder': 'Search project title, research topic, course...',
    'hero.clearSearch': 'Clear search',
    'hero.searchButton': 'Search projects',
    'hero.matchingHeader': 'Matching Projects',
    'hero.foundItems': 'Found {count} items',
    'hero.noResults': 'No matching projects found',
    'hero.seeAllResults': 'See all results for "{query}"',
    'hero.quickFilterLabel': 'Departments:',
    'hero.tag.cs': 'Computer Science',
    'hero.tag.ds': 'Data Science & IT',
    'hero.tag.env': 'Environment',
    'hero.tag.mat': 'Materials Science',
    'hero.stat.projects': 'Projects',
    'hero.stat.advisors': 'Advisors',
    'hero.stat.students': 'Students',
    'hero.stat.users': 'Accounts',

    // Showcase sections (Index)
    'home.popular.title': 'Most Popular',
    'home.popular.subtitle': 'Highly recognized student projects with excellent ratings',
    'home.popular.seeAll': 'See All',
    'home.newUpdates.title': 'New Updates',
    'home.newUpdates.subtitle': 'Recently published research projects and academic archives',
    'home.score': 'Score',
    'home.seeOriginal': 'View Details',
    'home.by': 'By',
    'home.advisor': 'Advisor',
    'home.unknownAdvisor': 'Faculty Member',
    'home.unknownAuthor': 'Science & Tech Student',

    // Quick Access cards
    'home.quick.title': 'Quick Services',
    'home.quick.subtitle': 'Direct shortcuts to key portal services and features',
    'home.quick.catalogTitle': 'All Projects Catalog',
    'home.quick.catalogDesc': 'Explore and download student projects and documentation from all majors',
    'home.quick.advisorTitle': 'Faculty Directory',
    'home.quick.advisorDesc': 'Connect with project advisors, research topics, and department faculty',
    'home.quick.uploadTitle': 'Submit Project',
    'home.quick.uploadDesc': 'Upload portal for student project reports and documentation',
    'home.quick.btn': 'Explore Now',

    // Faculty Banner
    'home.banner.title': 'Academic & Innovation Excellence',
    'home.banner.desc': 'Fostering excellence in science, technology, and research to inspire innovation for the future',
    'home.banner.btn': 'Visit Faculty Website',

    // Project Catalog Page
    'project.title': 'Project Catalog',
    'project.subtitle': 'Search student projects, senior theses, and academic archives — RMUTP.SCI',
    'project.searchPlaceholder': 'Search by project title, abstract, keywords...',
    'project.filterMajor': 'All Departments',
    'project.filterAdvisor': 'All Advisors',
    'project.filterYear': 'All Academic Years',
    'project.sortLatest': 'Latest',
    'project.sortPopular': 'Popular',
    'project.sortName': 'A-Z',
    'project.foundCount': 'Found {count} projects',
    'project.resetFilters': 'Reset Filters',
    'project.emptyTitle': 'No projects matched your filters',
    'project.emptySubtitle': 'Try modifying your search keywords or resetting filters above',
    'project.viewDetails': 'Read Document',
    'project.viewOriginal': 'View Original',

    // Contact Page
    'contact.title': 'Contact Us — Faculty of Science and Technology',
    'contact.subtitle': 'Official Contact Center, RMUTP (North Bangkok Center). Providing academic consultation, educational information, and student services.',
    'contact.btnDirections': 'Directions & Map',
    'contact.btnCall': '0 2836 3000',
    'contact.hoursPill': 'Mon – Fri: 08:30 AM – 04:30 PM',
    'contact.cardLocation': 'Faculty Location',
    'contact.cardPhone': 'Telephone',
    'contact.cardEmail': 'Email Contact',
    'contact.cardHours': 'Office Hours',
    'contact.locationDetail': 'Faculty of Science and Technology, RMUTP (North Bangkok Center) 1381 Pracharat 1 Rd, Wongsawang, Bang Sue, Bangkok 10800',
    'contact.phoneDetail1': 'Ext. 4117-4118 (Academic Services)',
    'contact.phoneDetail2': 'Ext. 4115-4116 (General Administration)',
    'contact.hoursDetail': 'Monday – Friday: 08:30 AM – 04:30 PM',
    'contact.hoursClosed': 'Closed on weekends and public holidays',
    'contact.travelHeading': 'How to Get Here',
    'contact.travelSub': 'Easily accessible via MRT, public buses, Chao Phraya Express boats, and personal vehicles',
    'contact.faqHeading': 'Frequently Asked Questions (FAQs)',
    'contact.faqSub': 'Common answers regarding faculty contact, academic records, and student affairs',

    // Footer
    'footer.brandTitle': 'RMUTP.SCI',
    'footer.facultyName': 'Faculty of Science and Technology',
    'footer.desc': 'Student project archive, academic course materials, and knowledge hub for the Faculty of Science and Technology, RMUTP.',
    'footer.address': '1381 Pracharat 1 Rd, Wongsawang, Bang Sue, Bangkok 10800 (North Bangkok Center)',
    'footer.phone': '0 2836 3000 Ext. 4117-4118',
    'footer.servicesTitle': 'Student Services',
    'footer.externalTitle': 'Official Links',
    'footer.officialWeb': 'Official Website — Faculty of Science and Technology',
    'footer.universityWeb': 'Rajamangala University of Technology Phra Nakhon',
    'footer.contactSupport': 'Support & Feedback',
    'footer.copyright': '© 2026 Faculty of Science and Technology, RMUTP. All rights reserved.'
  }
}

export const useLanguage = () => {
  const currentLang = useState<Lang>('app_lang', () => 'th')

  const initLanguage = () => {
    if (import.meta.client) {
      const saved = localStorage.getItem('app_lang') as Lang | null
      if (saved === 'th' || saved === 'en') {
        currentLang.value = saved
      }
    }
  }

  const setLanguage = (lang: Lang) => {
    currentLang.value = lang
    if (import.meta.client) {
      localStorage.setItem('app_lang', lang)
    }
  }

  const toggleLanguage = () => {
    const nextLang = currentLang.value === 'th' ? 'en' : 'th'
    setLanguage(nextLang)
  }

  const t = (key: string, params?: Record<string, string | number>): string => {
    const lang = currentLang.value || 'th'
    let text = translations[lang]?.[key] || translations.th?.[key] || key
    if (params) {
      Object.entries(params).forEach(([paramKey, paramVal]) => {
        text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal))
      })
    }
    return text
  }

  const isTh = computed(() => currentLang.value === 'th')
  const isEn = computed(() => currentLang.value === 'en')

  return {
    currentLang,
    isTh,
    isEn,
    setLanguage,
    toggleLanguage,
    t,
    initLanguage
  }
}
