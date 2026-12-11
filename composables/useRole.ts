import { Home, FolderKanban, GraduationCap, Upload, Phone, FileCheck2, FileCode2, ShieldCheck, UserCircle2 } from 'lucide-vue-next'

export type AppRole = 'guest' | 'student' | 'professor' | 'admin'

export interface NavItem {
  key: string
  to: string
  icon: any
  external?: boolean
  match?: 'exact' | 'prefix'
  inNavbar?: boolean
}
export interface NavGroup {
  label: string
  items: NavItem[]
}

const PUBLIC: NavItem[] = [
  { key: 'sidebar.home', to: '/', icon: Home, match: 'exact', inNavbar: true },
  { key: 'sidebar.project', to: '/project', icon: FolderKanban, inNavbar: true },
  { key: 'sidebar.advisor', to: '/Allearn_professor', icon: GraduationCap, inNavbar: true },
  { key: 'sidebar.contact', to: '/contact', icon: Phone, inNavbar: true }
]

const STUDENT_TOOLS: NavItem[] = [
  { key: 'sidebar.upload', to: '/Allearn_uploadui', icon: Upload },
  { key: 'sidebar.latexStudio', to: '/latex-studio', icon: FileCode2 },
  { key: 'sidebar.pdfprint', to: '/pdfprint/index.html', icon: FileCheck2, external: true }
]

export function useRole() {
  const { currentUser } = useAuth()

  const role = computed<AppRole>(() => {
    const u = currentUser.value
    if (!u) return 'guest'
    const r = u.role?.toLowerCase()
    if (r === 'admin' && u.emailVerified) return 'admin'
    if (r === 'professor' && u.emailVerified) return 'professor'
    return 'student'
  })

  const roleMeta = computed(() => ({
    guest: { th: 'ผู้เยี่ยมชม', en: 'Guest', home: '/' },
    student: { th: 'พื้นที่นักศึกษา', en: 'Student workspace', home: '/Allearn_profile' },
    professor: { th: 'พื้นที่อาจารย์', en: 'Faculty workspace', home: '/Allearn_profile' },
    admin: { th: 'ผู้ดูแลระบบ', en: 'Administrator', home: '/admin' }
  }[role.value]))

    const groups = computed<{ label: string; labelEn: string; items: NavItem[] }[]>(() => {
    const result = [
      { label: 'สำรวจ', labelEn: 'Browse', items: PUBLIC },
      { label: 'เครื่องมือ', labelEn: 'Tools', items: STUDENT_TOOLS }
    ]
    if (role.value !== 'guest') {
      const account: NavItem[] = [{ key: 'sidebar.profile', to: '/Allearn_profile', icon: UserCircle2 }]
      if (role.value === 'admin') account.push({ key: 'sidebar.admin', to: '/admin', icon: ShieldCheck })
      result.push({ label: 'บัญชี', labelEn: 'Account', items: account })
    }
    return result
  })
return { role, roleMeta, groups }
}
