<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import {
  BarChart3,
  Users,
  FolderKanban,
  GraduationCap,
  Search,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Check,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Mail,
  Upload,
  RefreshCw,
  LogOut,
  Home,
  LayoutGrid,
  ListFilter,
  AlertTriangle,
  CheckCircle2,
  FileText,
  UserCheck,
  Camera,
  ArrowUpRight,
  Menu
} from 'lucide-vue-next'
import { authService, sheetService, academicService, professorService } from '~/services'
import { useAuth } from '~/composables/useAuth'
import type { Account, Sheet, Subject, Major, Professor } from '~/model'

definePageMeta({
  layout: false,
  middleware: 'admin'
})

Chart.register(...registerables)

type AdminPage = 'analytics' | 'professors' | 'projects' | 'users'
const activePage = ref<AdminPage>('analytics')
const isMobileSidebarOpen = ref<boolean>(false)

const { currentUser, checkAuth, logout } = useAuth()
const isCheckingAuth = ref<boolean>(true)
const isAuthorizedAdmin = ref<boolean>(false)

// ================= DATA STATE =================
const isLoadingData = ref<boolean>(true)
const allUsers = ref<Account[]>([])
const allProjects = ref<Sheet[]>([])
const allSubjects = ref<Subject[]>([])
const allMajors = ref<Major[]>([])
const allProfessors = ref<Professor[]>([])

// ================= SEARCH & FILTER STATE =================
const userSearch = ref<string>('')
const userRoleFilter = ref<'all' | 'admin' | 'user'>('all')

const projectSearch = ref<string>('')
const projectSubjectFilter = ref<string>('')

const profSearch = ref<string>('')
const profMajorFilter = ref<string>('')
const profCategoryFilter = ref<'all' | 'faculty' | 'general'>('all')
const profViewMode = ref<'grid' | 'table'>('grid')

// ================= TOAST NOTIFICATION =================
const toast = ref<{ show: boolean; type: 'success' | 'error'; message: string }>({
  show: false,
  type: 'success',
  message: ''
})
let toastTimer: ReturnType<typeof setTimeout> | null = null

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = { show: true, type, message }
  toastTimer = setTimeout(() => {
    toast.value.show = false
  }, 3800)
}

// ================= CONFIRM DELETE MODAL =================
const confirmDialog = ref<{
  open: boolean
  title: string
  subtitle: string
  confirmLabel: string
  loading: boolean
  onConfirm: (() => Promise<void>) | null
}>({
  open: false,
  title: '',
  subtitle: '',
  confirmLabel: 'ยืนยันการลบ',
  loading: false,
  onConfirm: null
})

const openConfirmDialog = (opts: {
  title: string
  subtitle: string
  confirmLabel?: string
  onConfirm: () => Promise<void>
}) => {
  confirmDialog.value = {
    open: true,
    title: opts.title,
    subtitle: opts.subtitle,
    confirmLabel: opts.confirmLabel || 'ยืนยันการลบ',
    loading: false,
    onConfirm: opts.onConfirm
  }
}

const handleConfirmAction = async () => {
  if (!confirmDialog.value.onConfirm) return
  confirmDialog.value.loading = true
  try {
    await confirmDialog.value.onConfirm()
    confirmDialog.value.open = false
  } finally {
    confirmDialog.value.loading = false
  }
}

// ================= CHART REFERENCES =================
const chartSubjectCanvas = ref<HTMLCanvasElement | null>(null)
const chartRoleCanvas = ref<HTMLCanvasElement | null>(null)
let chartSubjectInstance: Chart | null = null
let chartRoleInstance: Chart | null = null

// ================= PROJECT EDIT MODAL STATE =================
const isEditProjectOpen = ref<boolean>(false)
const editProjectForm = ref({
  idsheet: '',
  sheet_name: '',
  idacc: '',
  idsubject: '',
  idprofessor: '',
  idmajor: '',
  description: '',
  file_path: ''
})
const isSavingProject = ref<boolean>(false)

// ================= PROFESSOR ADD / EDIT MODAL STATE =================
const isProfModalOpen = ref<boolean>(false)
const isEditingProf = ref<boolean>(false)
const isSavingProf = ref<boolean>(false)
const profSubjectSearch = ref<string>('')
const newSubjectName = ref<string>('')
const isCreatingSubject = ref<boolean>(false)

// Photo upload & crop state for professor
const profFileInputRef = ref<HTMLInputElement | null>(null)
const rawProfImageSrc = ref<string>('')
const isCropperOpen = ref<boolean>(false)
const croppedProfFile = ref<File | null>(null)
const croppedProfPreview = ref<string>('')

const profForm = ref<{
  idprofessor: string
  name: string
  surname: string
  Eng_name: string
  professor_email: string
  idmajor: string
  img_professor: string
  subjectIds: string[]
}>({
  idprofessor: '',
  name: '',
  surname: '',
  Eng_name: '',
  professor_email: '',
  idmajor: 'M01',
  img_professor: '',
  subjectIds: []
})

const academicTitlePrefixes = [
  'อาจารย์',
  'อาจารย์ ดร.',
  'ผศ.',
  'ผศ.ดร.',
  'รศ.ดร.',
  'ศ.ดร.'
]

// ================= HELPERS =================
const cleanText = (str?: string | null): string => {
  if (!str) return ''
  return str.replace(/\s+/g, ' ').trim()
}

const fullProfName = (p?: Professor | null): string => {
  if (!p) return 'ไม่ระบุชื่ออาจารย์'
  return cleanText(`${p.name || ''} ${p.surname || ''}`)
}

const shortMajorName = (name?: string): string => {
  if (!name) return 'คณะวิทยาศาสตร์และเทคโนโลยี'
  return name.replace(/^วท\.บ\.\s*(สาขาวิชา|สาขา)?/i, '').trim() || name
}

const isGeneralGroupProf = (p: Professor): boolean => {
  const cName = cleanText(p.name)
  const cSurname = cleanText(p.surname)
  return cName === 'อาจารย์' && (cSurname.startsWith('หมวด') || cSurname === 'ที่ปรึกษา')
}

const handleProfImgError = (e: Event, profId?: string | number) => {
  const target = e.target as HTMLImageElement
  if (!target) return
  const localFallback = profId ? `/images/${profId}.jpg` : '/images/Exprofile.png'
  if (!target.src.endsWith(localFallback) && !target.src.endsWith('/images/Exprofile.png')) {
    target.src = localFallback
  } else if (!target.src.endsWith('/images/Exprofile.png')) {
    target.src = '/images/Exprofile.png'
  }
}

// ================= COMPUTED STATS =================
const totalUsers = computed(() => allUsers.value.length)
const totalProjects = computed(() => allProjects.value.length)
const totalProfessors = computed(() => allProfessors.value.length)
const facultyProfessorsCount = computed(() => allProfessors.value.filter((p) => !isGeneralGroupProf(p)).length)
const generalProfessorsCount = computed(() => allProfessors.value.filter((p) => isGeneralGroupProf(p)).length)
const totalAdmins = computed(() => allUsers.value.filter((u) => u.role?.toLowerCase() === 'admin').length)
const totalSubjects = computed(() => allSubjects.value.length)

// Enriched Professors with Project Counts
const enrichedProfessors = computed(() => {
  const projCountMap = new Map<string, number>()
  allProjects.value.forEach((s) => {
    const pid = String(s.idprofessor || s.Professor?.idprofessor || '')
    if (pid) {
      projCountMap.set(pid, (projCountMap.get(pid) || 0) + 1)
    }
  })

  return allProfessors.value.map((p) => ({
    ...p,
    projectCount: projCountMap.get(String(p.idprofessor)) || 0,
    isGeneralGroup: isGeneralGroupProf(p)
  }))
})

// Filtered Professors
const filteredProfessors = computed(() => {
  const q = profSearch.value.toLowerCase().trim()
  return enrichedProfessors.value.filter((p) => {
    if (profCategoryFilter.value === 'faculty' && p.isGeneralGroup) return false
    if (profCategoryFilter.value === 'general' && !p.isGeneralGroup) return false

    if (profMajorFilter.value) {
      const mId = String(p.idmajor || p.Major?.idmajor || '')
      if (mId !== profMajorFilter.value) return false
    }

    if (q) {
      const idMatch = String(p.idprofessor || '').toLowerCase().includes(q)
      const nameMatch = fullProfName(p).toLowerCase().includes(q)
      const engMatch = (p.Eng_name || '').toLowerCase().includes(q)
      const emailMatch = (p.professor_email || '').toLowerCase().includes(q)
      const subMatch = (p.subjectsList || []).some((s) =>
        (s.subject_name || '').toLowerCase().includes(q) ||
        String(s.idsubject || '').toLowerCase().includes(q)
      )
      if (!idMatch && !nameMatch && !engMatch && !emailMatch && !subMatch) return false
    }

    return true
  })
})

// Filtered Subjects inside Professor Modal
const filteredModalSubjects = computed(() => {
  const q = profSubjectSearch.value.toLowerCase().trim()
  if (!q) return allSubjects.value
  return allSubjects.value.filter(
    (s) =>
      (s.subject_name || '').toLowerCase().includes(q) ||
      String(s.idsubject || '').toLowerCase().includes(q)
  )
})

// Top uploaders
const topUploaders = computed(() => {
  const counts: Record<string, { user: Account; count: number }> = {}
  allProjects.value.forEach((p) => {
    if (p.idacc) {
      if (!counts[p.idacc]) {
        const found = allUsers.value.find((u) => u.idacc === p.idacc)
        counts[p.idacc] = {
          user:
            found || {
              idacc: p.idacc,
              name: p.Account?.name || 'นักศึกษา',
              surname: p.Account?.surname || '',
              email: '',
              role: 'user'
            },
          count: 0
        }
      }
      counts[p.idacc].count += 1
    }
  })
  return Object.values(counts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})

// Recent projects
const recentProjects = computed(() => {
  return [...allProjects.value].slice(0, 5)
})

// Filtered Users
const filteredUsers = computed(() => {
  const q = userSearch.value.toLowerCase().trim()
  return allUsers.value.filter((u) => {
    if (userRoleFilter.value === 'admin' && u.role?.toLowerCase() !== 'admin') return false
    if (userRoleFilter.value === 'user' && u.role?.toLowerCase() === 'admin') return false

    if (q) {
      return (
        (u.email || '').toLowerCase().includes(q) ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.surname || '').toLowerCase().includes(q) ||
        (u.student_id || '').toLowerCase().includes(q)
      )
    }
    return true
  })
})

// Filtered Projects
const filteredProjects = computed(() => {
  const q = projectSearch.value.toLowerCase().trim()
  return allProjects.value.filter((p) => {
    if (projectSubjectFilter.value && String(p.idsubject) !== projectSubjectFilter.value) {
      return false
    }
    if (!q) return true
    const owner = p.Account ? `${p.Account.name} ${p.Account.surname}` : ''
    const advisor = p.Professor ? `${p.Professor.name} ${p.Professor.surname}` : ''
    return (
      (p.sheet_name || '').toLowerCase().includes(q) ||
      owner.toLowerCase().includes(q) ||
      advisor.toLowerCase().includes(q) ||
      (p.Subject?.subject_name || '').toLowerCase().includes(q)
    )
  })
})

// ================= LOAD ALL ADMIN DATA =================
const loadAllData = async () => {
  isLoadingData.value = true
  try {
    const [users, projects, subjects, majors, professors] = await Promise.all([
      authService.getAllUsersForAdmin(),
      sheetService.getAllForAdmin(),
      academicService.getSubjects(),
      academicService.getMajors(),
      professorService.getAllWithDetails()
    ])

    allUsers.value = users
    allProjects.value = projects
    allSubjects.value = subjects
    allMajors.value = majors
    allProfessors.value = professors

    await nextTick()
    renderCharts()
  } catch (err) {
    console.error('Error loading admin data:', err)
    showToast('โหลดข้อมูลบางส่วนไม่สำเร็จ กรุณาลองรีเฟรชอีกครั้ง', 'error')
  } finally {
    isLoadingData.value = false
  }
}

// ================= CHARTS =================
const renderCharts = () => {
  if (activePage.value !== 'analytics') return

  // 1. Subject Bar Chart
  if (chartSubjectCanvas.value) {
    const counts: Record<string, number> = {}
    allProjects.value.forEach((p) => {
      const n = cleanText(p.Subject?.subject_name) || 'ไม่ระบุรายวิชา'
      counts[n] = (counts[n] || 0) + 1
    })
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)

    if (chartSubjectInstance) chartSubjectInstance.destroy()
    chartSubjectInstance = new Chart(chartSubjectCanvas.value, {
      type: 'bar',
      data: {
        labels: sorted.map(([k]) => (k.length > 22 ? k.slice(0, 22) + '…' : k)),
        datasets: [
          {
            data: sorted.map(([, v]) => v),
            backgroundColor: '#F59E0B',
            hoverBackgroundColor: '#D97706',
            borderRadius: 8,
            maxBarThickness: 38
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'IBM Plex Sans Thai', size: 11 }, color: '#64748b' }
          },
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: { stepSize: 1, color: '#64748b' }
          }
        }
      }
    })
  }

  // 2. Role Doughnut Chart
  if (chartRoleCanvas.value) {
    const admin = allUsers.value.filter((u) => u.role?.toLowerCase() === 'admin').length
    const regular = Math.max(0, allUsers.value.length - admin)

    if (chartRoleInstance) chartRoleInstance.destroy()
    chartRoleInstance = new Chart(chartRoleCanvas.value, {
      type: 'doughnut',
      data: {
        labels: ['ผู้ดูแลระบบ (Admin)', 'นักศึกษา (Student)'],
        datasets: [
          {
            data: [admin, regular],
            backgroundColor: ['#582C83', '#F59E0B'],
            borderWidth: 0,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: { family: 'IBM Plex Sans Thai', size: 12 },
              padding: 16,
              usePointStyle: true
            }
          }
        }
      }
    })
  }
}

const switchTab = async (tab: AdminPage) => {
  activePage.value = tab
  isMobileSidebarOpen.value = false
  if (tab === 'analytics') {
    await nextTick()
    renderCharts()
  }
}

// ================= PROFESSOR CRUD HANDLERS =================
const openAddProfessorModal = async () => {
  isEditingProf.value = false
  croppedProfFile.value = null
  croppedProfPreview.value = ''
  profSubjectSearch.value = ''
  newSubjectName.value = ''

  let nextId = 'P15'
  try {
    nextId = await professorService.getNextProfessorId()
  } catch {
    nextId = `P${String(allProfessors.value.length + 1).padStart(2, '0')}`
  }

  profForm.value = {
    idprofessor: nextId,
    name: 'อาจารย์',
    surname: '',
    Eng_name: '',
    professor_email: '',
    idmajor: String(allMajors.value[0]?.idmajor || 'M01'),
    img_professor: '',
    subjectIds: []
  }

  isProfModalOpen.value = true
}

const openEditProfessorModal = (p: Professor) => {
  isEditingProf.value = true
  croppedProfFile.value = null
  croppedProfPreview.value = ''
  profSubjectSearch.value = ''
  newSubjectName.value = ''

  profForm.value = {
    idprofessor: String(p.idprofessor || ''),
    name: cleanText(p.name),
    surname: cleanText(p.surname),
    Eng_name: cleanText(p.Eng_name),
    professor_email: cleanText(p.professor_email),
    idmajor: String(p.idmajor || p.Major?.idmajor || 'M01'),
    img_professor: p.img_professor || `/images/${p.idprofessor}.jpg`,
    subjectIds: (p.subjectsList || []).map((s) => String(s.idsubject))
  }

  isProfModalOpen.value = true
}

const applyTitlePrefix = (prefix: string) => {
  const current = profForm.value.name.trim()
  const stripped = academicTitlePrefixes.reduce((acc, p) => {
    if (acc.startsWith(p)) return acc.slice(p.length).trim()
    return acc
  }, current)
  profForm.value.name = stripped ? `${prefix}${stripped}` : prefix
}

const toggleProfSubject = (idsubject: string | number) => {
  const id = String(idsubject)
  const idx = profForm.value.subjectIds.indexOf(id)
  if (idx >= 0) {
    profForm.value.subjectIds.splice(idx, 1)
  } else {
    profForm.value.subjectIds.push(id)
  }
}

const handleQuickCreateSubject = async () => {
  const name = newSubjectName.value.trim()
  if (!name) return
  isCreatingSubject.value = true
  try {
    const created = await academicService.createSubject(name)
    allSubjects.value.push(created)
    profForm.value.subjectIds.push(String(created.idsubject))
    newSubjectName.value = ''
    showToast(`เพิ่มรายวิชา "${name}" สำเร็จ`)
  } catch (err: any) {
    showToast('ไม่สามารถเพิ่มรายวิชาได้: ' + (err.message || ''), 'error')
  } finally {
    isCreatingSubject.value = false
  }
}

const triggerProfPhotoSelect = () => {
  profFileInputRef.value?.click()
}

const onProfPhotoSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    showToast('กรุณาเลือกไฟล์รูปภาพ (.jpg, .png, .webp)', 'error')
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      rawProfImageSrc.value = reader.result
      isCropperOpen.value = true
    }
  }
  reader.readAsDataURL(file)
  target.value = ''
}

const onProfPhotoCropped = (file: File, previewUrl: string) => {
  croppedProfFile.value = file
  croppedProfPreview.value = previewUrl
  isCropperOpen.value = false
}

const saveProfessor = async () => {
  const name = profForm.value.name.trim()
  const surname = profForm.value.surname.trim()
  const idprof = profForm.value.idprofessor.trim()

  if (!idprof || !name || !surname) {
    showToast('กรุณากรอกรหัสอาจารย์ ชื่อ และนามสกุลให้ครบถ้วน', 'error')
    return
  }

  isSavingProf.value = true
  try {
    let finalImgUrl = profForm.value.img_professor.trim()

    if (croppedProfFile.value) {
      finalImgUrl = await professorService.uploadPhoto(croppedProfFile.value, idprof)
    } else if (!finalImgUrl) {
      finalImgUrl = `/images/Exprofile.png`
    }

    const payload = {
      idprofessor: idprof,
      name,
      surname,
      Eng_name: profForm.value.Eng_name.trim(),
      professor_email: profForm.value.professor_email.trim(),
      idmajor: profForm.value.idmajor || 'M01',
      img_professor: finalImgUrl,
      subjectIds: profForm.value.subjectIds
    }

    if (isEditingProf.value) {
      await professorService.update(idprof, payload)
      showToast(`อัปเดตข้อมูล "${name} ${surname}" เรียบร้อยแล้ว`)
    } else {
      await professorService.create(payload)
      showToast(`เพิ่มข้อมูลอาจารย์ "${name} ${surname}" เรียบร้อยแล้ว`)
    }

    isProfModalOpen.value = false
    await loadAllData()
  } catch (err: any) {
    showToast('บันทึกข้อมูลอาจารย์ไม่สำเร็จ: ' + (err.message || ''), 'error')
  } finally {
    isSavingProf.value = false
  }
}

const confirmDeleteProfessor = (p: Professor) => {
  openConfirmDialog({
    title: `ยืนยันการลบข้อมูลอาจารย์`,
    subtitle: `คุณต้องการลบข้อมูลของ "${fullProfName(p)}" (${p.idprofessor}) ออกจากระบบใช่หรือไม่?`,
    confirmLabel: 'ลบข้อมูลอาจารย์',
    onConfirm: async () => {
      try {
        await professorService.delete(String(p.idprofessor))
        showToast(`ลบข้อมูล "${fullProfName(p)}" เรียบร้อยแล้ว`)
        await loadAllData()
      } catch (err: any) {
        showToast('เกิดข้อผิดพลาดในการลบ: ' + (err.message || ''), 'error')
      }
    }
  })
}

// ================= USER & PROJECT HANDLERS =================
const updateRole = async (userId: string, newRole: string) => {
  try {
    await authService.updateUserRole(userId, newRole)
    showToast(`อัปเดตสิทธิ์ผู้ใช้งานเป็น "${newRole}" สำเร็จ`)
    await loadAllData()
  } catch (err: any) {
    showToast('อัปเดตบทบาทไม่สำเร็จ: ' + err.message, 'error')
  }
}

const confirmDeleteProject = (p: Sheet) => {
  openConfirmDialog({
    title: 'ยืนยันการลบโครงงาน',
    subtitle: `คุณต้องการลบโครงงาน "${p.sheet_name}" ออกจากระบบอย่างถาวรใช่หรือไม่?`,
    confirmLabel: 'ลบโครงงาน',
    onConfirm: async () => {
      try {
        if (p.idsheet) {
          await sheetService.delete(p.idsheet, p.file_path)
        }
        showToast(`ลบโครงงาน "${p.sheet_name}" สำเร็จ`)
        await loadAllData()
      } catch (err: any) {
        showToast('เกิดข้อผิดพลาด: ' + err.message, 'error')
      }
    }
  })
}

const openEditProjectModal = (p: Sheet) => {
  editProjectForm.value = {
    idsheet: String(p.idsheet || ''),
    sheet_name: p.sheet_name || '',
    idacc: p.idacc || '',
    idsubject: String(p.idsubject || ''),
    idprofessor: String(p.idprofessor || p.Professor?.idprofessor || ''),
    idmajor: String(p.idmajor || p.Major?.idmajor || ''),
    description: p.description || '',
    file_path: p.file_path || ''
  }
  isEditProjectOpen.value = true
}

const saveProject = async () => {
  isSavingProject.value = true
  try {
    const updates: Record<string, any> = {
      sheet_name: editProjectForm.value.sheet_name.trim(),
      idacc: editProjectForm.value.idacc || undefined,
      idsubject: editProjectForm.value.idsubject || undefined,
      idprofessor: editProjectForm.value.idprofessor || null,
      idmajor: editProjectForm.value.idmajor || undefined,
      description: editProjectForm.value.description.trim(),
      file_path: editProjectForm.value.file_path.trim()
    }

    Object.keys(updates).forEach((k) => {
      if (updates[k] === '' || updates[k] === undefined) delete updates[k]
    })

    await sheetService.update(editProjectForm.value.idsheet, updates)
    isEditProjectOpen.value = false
    showToast('บันทึกการแก้ไขโครงงานเรียบร้อยแล้ว')
    await loadAllData()
  } catch (err: any) {
    showToast('เกิดข้อผิดพลาด: ' + err.message, 'error')
  } finally {
    isSavingProject.value = false
  }
}

onMounted(async () => {
  isCheckingAuth.value = true
  try {
    const user = await checkAuth()
    if (!user) {
      await navigateTo('/login?redirect=/admin', { replace: true })
      return
    }
    if (user.role?.toLowerCase() !== 'admin') {
      await navigateTo('/', { replace: true })
      return
    }
    isAuthorizedAdmin.value = true
    await loadAllData()
  } finally {
    isCheckingAuth.value = false
  }
})

useHead({
  title: 'ระบบผู้ดูแล (Admin Console) — RMUTP.SCI'
})
</script>

<template>
  <div v-if="isCheckingAuth" class="min-h-screen bg-[#FAFAF9] flex flex-col items-center justify-center gap-3 text-slate-500 font-sans">
    <div class="w-10 h-10 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
    <p class="text-xs sm:text-sm font-bold">กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...</p>
  </div>

  <div v-else-if="isAuthorizedAdmin" class="min-h-screen bg-[#FAFAF9] text-slate-900 font-sans flex flex-col">
    <!-- ================= TOP NAVBAR (MATCHING MAIN WEBSITE) ================= -->
    <header class="fixed top-0 inset-x-0 h-[62px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-50 px-4 sm:px-6 flex items-center justify-between gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <!-- Left: Mobile Menu + Brand Logo -->
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          @click="isMobileSidebarOpen = !isMobileSidebarOpen"
          class="lg:hidden p-2 rounded-xl text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
          aria-label="Toggle admin menu"
        >
          <X v-if="isMobileSidebarOpen" class="w-5 h-5 text-amber-600" />
          <Menu v-else class="w-5 h-5" />
        </button>

        <NuxtLink to="/" class="flex items-center gap-2.5 group min-w-0">
          <div class="w-9 h-9 rounded-full overflow-hidden ring-2 ring-amber-400 shadow-sm shrink-0 bg-white">
            <img src="/images/logosci.jpg" alt="RMUTP.SCI" class="w-full h-full object-cover" />
          </div>
          <div class="flex flex-col min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-heading font-extrabold text-sm sm:text-base tracking-tight text-slate-900 truncate">
                RMUTP<span class="text-amber-500">.SCI</span>
              </span>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200/80 text-[#582C83] text-[10px] font-extrabold uppercase tracking-wider">
                <ShieldCheck class="w-3 h-3 text-amber-500" />
                <span>Admin</span>
              </span>
            </div>
            <span class="text-[11px] text-slate-400 font-medium hidden sm:block truncate">
              คณะวิทยาศาสตร์และเทคโนโลยี มทร.พระนคร
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- Right: Quick Website Links & Admin Profile -->
      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          @click="loadAllData"
          :disabled="isLoadingData"
          class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-700 border border-slate-200/80 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          title="รีเฟรชข้อมูลล่าสุด"
        >
          <RefreshCw :class="['w-3.5 h-3.5', isLoadingData ? 'animate-spin text-amber-500' : '']" />
          <span class="hidden md:inline">รีเฟรชข้อมูล</span>
        </button>

        <NuxtLink
          to="/Allearn_professor"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-slate-600 hover:text-[#582C83] border border-slate-200/80 text-xs font-bold transition"
        >
          <GraduationCap class="w-3.5 h-3.5 text-[#582C83]" />
          <span>หน้าทำเนียบอาจารย์</span>
        </NuxtLink>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold transition shadow-sm"
        >
          <Home class="w-3.5 h-3.5" />
          <span>กลับหน้าเว็บหลัก</span>
        </NuxtLink>

        <div class="h-5 w-px bg-slate-200 hidden sm:block" />

        <!-- Admin User Info + Logout -->
        <div class="flex items-center gap-2">
          <div class="hidden md:flex flex-col text-right">
            <span class="text-xs font-extrabold text-slate-800 leading-tight">
              {{ currentUser ? `${currentUser.name} ${currentUser.surname}` : 'ผู้ดูแลระบบ' }}
            </span>
            <span class="text-[10px] font-mono text-amber-600 font-bold">
              {{ currentUser?.email || 'admin' }}
            </span>
          </div>
          <button
            type="button"
            @click="logout"
            class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="ออกจากระบบ"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>

    <!-- ================= MAIN LAYOUT BELOW TOPBAR ================= -->
    <div class="pt-[62px] flex-1 flex">
      <!-- Mobile Backdrop -->
      <div
        v-if="isMobileSidebarOpen"
        @click="isMobileSidebarOpen = false"
        class="fixed inset-0 top-[62px] bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden"
      />

      <!-- ================= SIDEBAR NAVIGATION ================= -->
      <aside
        :class="[
          'w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between z-40 transition-transform duration-300 select-none',
          'fixed lg:sticky top-[62px] h-[calc(100vh-62px)] left-0',
          isMobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        ]"
      >
        <div class="p-4 space-y-6 overflow-y-auto">
          <!-- Decorative Faculty Banner Card in Sidebar -->
          <div class="relative rounded-2xl bg-gradient-to-br from-[#582C83] via-purple-900 to-slate-900 p-4 text-white overflow-hidden shadow-md">
            <div class="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />
            <div class="flex items-center gap-2 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-1">
              <Sparkles class="w-3.5 h-3.5" />
              <span>Management System</span>
            </div>
            <p class="font-heading font-extrabold text-sm leading-snug">
              ระบบจัดการฐานข้อมูลคณะวิทย์ฯ
            </p>
            <p class="text-[11px] text-white/75 mt-1">
              จัดการคณาจารย์ โครงงาน และสิทธิ์ผู้ใช้งาน
            </p>
          </div>

          <!-- Menu Items -->
          <nav class="space-y-1.5">
            <p class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              เมนูผู้ดูแลระบบ
            </p>

            <button
              type="button"
              @click="switchTab('analytics')"
              :class="[
                'w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer',
                activePage === 'analytics'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              ]"
            >
              <span class="flex items-center gap-3">
                <BarChart3 :class="['w-4 h-4', activePage === 'analytics' ? 'text-amber-600' : 'text-slate-400']" />
                <span>ภาพรวมระบบ (Analytics)</span>
              </span>
            </button>

            <button
              type="button"
              @click="switchTab('professors')"
              :class="[
                'w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer',
                activePage === 'professors'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              ]"
            >
              <span class="flex items-center gap-3">
                <GraduationCap :class="['w-4 h-4', activePage === 'professors' ? 'text-amber-600' : 'text-slate-400']" />
                <span>จัดการข้อมูลอาจารย์</span>
              </span>
              <span
                :class="[
                  'text-[11px] font-mono font-bold px-2 py-0.5 rounded-full',
                  activePage === 'professors' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-500'
                ]"
              >
                {{ totalProfessors }}
              </span>
            </button>

            <button
              type="button"
              @click="switchTab('projects')"
              :class="[
                'w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer',
                activePage === 'projects'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              ]"
            >
              <span class="flex items-center gap-3">
                <FolderKanban :class="['w-4 h-4', activePage === 'projects' ? 'text-amber-600' : 'text-slate-400']" />
                <span>จัดการโครงงานนักศึกษา</span>
              </span>
              <span
                :class="[
                  'text-[11px] font-mono font-bold px-2 py-0.5 rounded-full',
                  activePage === 'projects' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-500'
                ]"
              >
                {{ totalProjects }}
              </span>
            </button>

            <button
              type="button"
              @click="switchTab('users')"
              :class="[
                'w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer',
                activePage === 'users'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              ]"
            >
              <span class="flex items-center gap-3">
                <Users :class="['w-4 h-4', activePage === 'users' ? 'text-amber-600' : 'text-slate-400']" />
                <span>จัดการบัญชีผู้ใช้งาน</span>
              </span>
              <span
                :class="[
                  'text-[11px] font-mono font-bold px-2 py-0.5 rounded-full',
                  activePage === 'users' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-500'
                ]"
              >
                {{ totalUsers }}
              </span>
            </button>
          </nav>
        </div>

        <!-- Sidebar Bottom Footer -->
        <div class="p-4 border-t border-slate-100 bg-slate-50/60">
          <div class="flex items-center justify-between text-xs text-slate-500">
            <span class="font-medium">สถานะระบบ</span>
            <span class="inline-flex items-center gap-1.5 text-emerald-600 font-bold">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              ออนไลน์
            </span>
          </div>
        </div>
      </aside>

      <!-- ================= MAIN CONTENT AREA ================= -->
      <main class="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        <!-- Page Header Banner -->
        <section class="relative bg-white rounded-[28px] border border-slate-200/85 p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.035)] overflow-hidden mb-8">
          <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#582C83] via-amber-500 to-amber-400" />

          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200/70 text-[#582C83] text-[11px] font-bold mb-2.5">
                <Sparkles class="w-3.5 h-3.5 text-amber-500" />
                <span>RMUTP.SCI ADMINISTRATION</span>
              </div>

              <h1 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                <template v-if="activePage === 'analytics'">ภาพรวมระบบและสถิติ (Analytics Overview)</template>
                <template v-else-if="activePage === 'professors'">จัดการข้อมูลคณาจารย์และอาจารย์ที่ปรึกษา</template>
                <template v-else-if="activePage === 'projects'">จัดการคลังโครงงานและผลงานนักศึกษา</template>
                <template v-else>จัดการบัญชีผู้ใช้งานและสิทธิ์การเข้าถึง</template>
              </h1>
              <p class="text-xs sm:text-sm text-slate-500 mt-1">
                <template v-if="activePage === 'analytics'">
                  ติดตามจำนวนโครงงาน ข้อมูลคณาจารย์ที่ปรึกษา และสถิติการใช้งานระบบคลังผลงานวิชาการคณะวิทยาศาสตร์และเทคโนโลยี
                </template>
                <template v-else-if="activePage === 'professors'">
                  เพิ่ม ลบ และแก้ไขข้อมูลอาจารย์ รูปโปรไฟล์ สาขาวิชา และรายวิชาที่รับผิดชอบสอน เชื่อมต่อกับหน้าทำเนียบอาจารย์โดยตรง
                </template>
                <template v-else-if="activePage === 'projects'">
                  ตรวจสอบ แก้ไขรายละเอียด อาจารย์ที่ปรึกษา หรือลบโครงงานที่อัปโหลดเข้าสู่ระบบ
                </template>
                <template v-else>
                  ค้นหาผู้ใช้งาน ตรวจสอบจำนวนผลงาน และกำหนดสิทธิ์ผู้ดูแลระบบ (Admin / Student)
                </template>
              </p>
            </div>

            <!-- Context Action Button -->
            <div class="flex items-center gap-2.5 self-start md:self-auto shrink-0">
              <button
                v-if="activePage === 'professors'"
                type="button"
                @click="openAddProfessorModal"
                class="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-amber-500/20 flex items-center gap-2 transition active:scale-95 cursor-pointer"
              >
                <Plus class="w-4 h-4" />
                <span>เพิ่มข้อมูลอาจารย์</span>
              </button>

              <button
                v-else
                type="button"
                @click="switchTab('professors')"
                class="px-4 py-2.5 rounded-2xl bg-purple-50 hover:bg-[#582C83] text-[#582C83] hover:text-white border border-purple-200/80 font-extrabold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <GraduationCap class="w-4 h-4" />
                <span>ไปที่หน้าจัดการอาจารย์ ({{ totalProfessors }})</span>
              </button>
            </div>
          </div>
        </section>

        <!-- ============================================================================
             TAB 1: ANALYTICS OVERVIEW
             ============================================================================ -->
        <div v-show="activePage === 'analytics'" class="space-y-8">
          <!-- KPI Stat Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <!-- Card 1: Professors -->
            <div
              @click="switchTab('professors')"
              class="group bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] hover:border-amber-300 hover:shadow-md transition cursor-pointer relative overflow-hidden"
            >
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-slate-500">คณาจารย์ทั้งหมด</span>
                <div class="w-10 h-10 rounded-2xl bg-purple-50 text-[#582C83] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <GraduationCap class="w-5 h-5" />
                </div>
              </div>
              <div class="font-heading text-3xl font-extrabold text-slate-900">
                {{ totalProfessors }}
                <span class="text-xs font-bold text-slate-400 ml-1">ท่าน</span>
              </div>
              <p class="text-[11px] text-amber-600 font-bold mt-2 flex items-center gap-1">
                <span>คลิกเพื่อเพิ่ม/แก้ไขข้อมูลอาจารย์</span>
                <ArrowUpRight class="w-3.5 h-3.5" />
              </p>
            </div>

            <!-- Card 2: Projects -->
            <div
              @click="switchTab('projects')"
              class="group bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] hover:border-amber-300 hover:shadow-md transition cursor-pointer relative overflow-hidden"
            >
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-slate-500">โครงงานในระบบ</span>
                <div class="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <FolderKanban class="w-5 h-5" />
                </div>
              </div>
              <div class="font-heading text-3xl font-extrabold text-slate-900">
                {{ totalProjects }}
                <span class="text-xs font-bold text-slate-400 ml-1">ผลงาน</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-2">
                เอกสารโครงงานและผลงานนักศึกษา
              </p>
            </div>

            <!-- Card 3: Users -->
            <div
              @click="switchTab('users')"
              class="group bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] hover:border-amber-300 hover:shadow-md transition cursor-pointer relative overflow-hidden"
            >
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-slate-500">บัญชีผู้ใช้งาน</span>
                <div class="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Users class="w-5 h-5" />
                </div>
              </div>
              <div class="font-heading text-3xl font-extrabold text-slate-900">
                {{ totalUsers }}
                <span class="text-xs font-bold text-slate-400 ml-1">บัญชี</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-2">
                ผู้ดูแลระบบ {{ totalAdmins }} บัญชี
              </p>
            </div>

            <!-- Card 4: Subjects -->
            <div class="bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] relative overflow-hidden">
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-slate-500">รายวิชาในหลักสูตร</span>
                <div class="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <BookOpen class="w-5 h-5" />
                </div>
              </div>
              <div class="font-heading text-3xl font-extrabold text-slate-900">
                {{ totalSubjects }}
                <span class="text-xs font-bold text-slate-400 ml-1">วิชา</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-2">
                ครอบคลุม {{ allMajors.length || 4 }} สาขาวิชาหลัก
              </p>
            </div>
          </div>

          <!-- Charts & Lists Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Subject Bar Chart -->
            <div class="bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="font-heading font-extrabold text-base text-slate-900">โครงงานแยกตามรายวิชา</h3>
                  <p class="text-xs text-slate-400">จำนวนโครงงานที่อัปโหลดในแต่ละรายวิชาสูงสุด</p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold">
                  Top Subjects
                </span>
              </div>
              <div class="h-60 relative">
                <canvas ref="chartSubjectCanvas" />
              </div>
            </div>

            <!-- User Role Doughnut Chart -->
            <div class="bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="font-heading font-extrabold text-base text-slate-900">สัดส่วนบทบาทผู้ใช้งาน</h3>
                  <p class="text-xs text-slate-400">ผู้ดูแลระบบ (Admin) และนักศึกษา (Student)</p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-purple-50 text-[#582C83] text-[11px] font-bold">
                  {{ totalUsers }} บัญชี
                </span>
              </div>
              <div class="h-60 relative">
                <canvas ref="chartRoleCanvas" />
              </div>
            </div>

            <!-- Top Uploaders -->
            <div class="bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <h3 class="font-heading font-extrabold text-base text-slate-900 mb-1">นักศึกษาที่ร่วมแบ่งปันผลงานสูงสุด</h3>
              <p class="text-xs text-slate-400 mb-4">5 อันดับผู้ใช้งานที่อัปโหลดโครงงานมากที่สุด</p>

              <ul class="space-y-3">
                <li
                  v-for="(item, idx) in topUploaders"
                  :key="idx"
                  class="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 border border-slate-100"
                >
                  <div
                    :class="[
                      'w-7 h-7 rounded-xl flex items-center justify-center text-xs font-mono font-extrabold shrink-0',
                      idx === 0 ? 'bg-amber-500 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600'
                    ]"
                  >
                    {{ idx + 1 }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-xs font-extrabold text-slate-800 truncate">
                      {{ item.user.name }} {{ item.user.surname }}
                    </p>
                    <p class="text-[11px] text-slate-400 font-mono truncate">
                      {{ item.user.email || '-' }}
                    </p>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-xs font-mono font-bold">
                    {{ item.count }} ผลงาน
                  </span>
                </li>
              </ul>
            </div>

            <!-- Recent Projects -->
            <div class="bg-white p-6 rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="font-heading font-extrabold text-base text-slate-900">โครงงานที่อัปโหลดล่าสุด</h3>
                  <p class="text-xs text-slate-400">5 โครงงานล่าสุดในคลังผลงานคณะวิทย์ฯ</p>
                </div>
                <button
                  type="button"
                  @click="switchTab('projects')"
                  class="text-xs font-bold text-amber-600 hover:underline cursor-pointer"
                >
                  ดูทั้งหมด →
                </button>
              </div>

              <ul class="space-y-3">
                <li
                  v-for="(p, idx) in recentProjects"
                  :key="p.idsheet || idx"
                  class="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 border border-slate-100"
                >
                  <div class="w-8 h-8 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                    <FileText class="w-4 h-4" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-xs font-extrabold text-slate-800 truncate">{{ p.sheet_name }}</p>
                    <p class="text-[11px] text-slate-400 truncate">
                      โดย {{ p.Account ? `${p.Account.name} ${p.Account.surname}` : 'นักศึกษา' }}
                    </p>
                  </div>
                  <span class="text-[10px] bg-purple-50 text-[#582C83] border border-purple-200/60 px-2.5 py-1 rounded-full font-bold truncate max-w-[130px]">
                    {{ p.Subject?.subject_name || 'โครงงาน' }}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- ============================================================================
             TAB 2: PROFESSORS MANAGEMENT (เพิ่ม / ลบ / แก้ไขข้อมูลอาจารย์)
             ============================================================================ -->
        <div v-show="activePage === 'professors'" class="space-y-6">
          <!-- Filter & Search Controls Card -->
          <div class="bg-white rounded-[24px] border border-slate-200/85 p-5 shadow-[0_6px_24px_rgba(15,23,42,0.03)] space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <!-- Category Filter Pills -->
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  @click="profCategoryFilter = 'all'"
                  :class="[
                    'px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border',
                    profCategoryFilter === 'all'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400'
                  ]"
                >
                  ทั้งหมด ({{ totalProfessors }})
                </button>
                <button
                  type="button"
                  @click="profCategoryFilter = 'faculty'"
                  :class="[
                    'px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border',
                    profCategoryFilter === 'faculty'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400'
                  ]"
                >
                  คณาจารย์ประจำสาขา ({{ facultyProfessorsCount }})
                </button>
                <button
                  type="button"
                  @click="profCategoryFilter = 'general'"
                  :class="[
                    'px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border',
                    profCategoryFilter === 'general'
                      ? 'bg-[#582C83] text-white border-[#582C83] shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-purple-400'
                  ]"
                >
                  หมวดวิชาศึกษาทั่วไป ({{ generalProfessorsCount }})
                </button>
              </div>

              <!-- View Mode Switcher + Add Button -->
              <div class="flex items-center gap-2">
                <div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
                  <button
                    type="button"
                    @click="profViewMode = 'grid'"
                    :class="[
                      'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5',
                      profViewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    ]"
                  >
                    <LayoutGrid class="w-3.5 h-3.5" />
                    <span>การ์ด</span>
                  </button>
                  <button
                    type="button"
                    @click="profViewMode = 'table'"
                    :class="[
                      'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5',
                      profViewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    ]"
                  >
                    <ListFilter class="w-3.5 h-3.5" />
                    <span>ตาราง</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Search Input & Major Dropdown -->
            <div class="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div class="md:col-span-8 relative">
                <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  v-model="profSearch"
                  type="text"
                  placeholder="ค้นหารหัสอาจารย์ (เช่น P01), ชื่อ-นามสกุล (ไทย/อังกฤษ), อีเมล หรือวิชาที่สอน..."
                  class="w-full pl-10 pr-9 py-2.5 bg-slate-50/80 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition"
                />
                <button
                  v-if="profSearch"
                  type="button"
                  @click="profSearch = ''"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>

              <div class="md:col-span-4">
                <select
                  v-model="profMajorFilter"
                  class="w-full px-3.5 py-2.5 bg-slate-50/80 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-amber-500 cursor-pointer transition"
                >
                  <option value="">ทุกสาขาวิชาในคณะ</option>
                  <option v-for="m in allMajors" :key="m.idmajor" :value="String(m.idmajor)">
                    {{ shortMajorName(m.major_name) }}
                  </option>
                </select>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div
            v-if="filteredProfessors.length === 0"
            class="bg-white rounded-[28px] border border-dashed border-slate-200 py-16 px-6 text-center"
          >
            <GraduationCap class="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 class="font-heading text-base font-extrabold text-slate-800">
              ไม่พบข้อมูลอาจารย์ที่ตรงกับเงื่อนไขการค้นหา
            </h3>
            <p class="text-xs text-slate-400 mt-1 mb-5">
              คุณสามารถเปลี่ยนคำค้นหา หรือกดปุ่มด้านล่างเพื่อเพิ่มข้อมูลอาจารย์ท่านใหม่
            </p>
            <button
              type="button"
              @click="openAddProfessorModal"
              class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Plus class="w-4 h-4" />
              <span>เพิ่มอาจารย์ท่านใหม่</span>
            </button>
          </div>

          <!-- VIEW MODE 1: PROFESSOR CARDS GRID (MATCHING MAIN WEBSITE) -->
          <div
            v-else-if="profViewMode === 'grid'"
            class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            <article
              v-for="p in filteredProfessors"
              :key="p.idprofessor"
              class="group bg-white rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] hover:border-amber-300/85 transition-all duration-300 flex flex-col justify-between overflow-hidden"
            >
              <div class="p-6">
                <!-- Card Top: Photo + Info -->
                <div class="flex items-start gap-4 mb-5">
                  <div class="relative w-20 h-24 rounded-2xl overflow-hidden border border-slate-200 shadow-xs shrink-0 bg-slate-100">
                    <img
                      :src="p.img_professor || `/images/${p.idprofessor}.jpg`"
                      :alt="fullProfName(p)"
                      class="w-full h-full object-cover object-top"
                      @error="(e) => handleProfImgError(e, p.idprofessor)"
                    />
                    <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-amber-300 font-mono text-[10px] font-bold">
                      {{ p.idprofessor }}
                    </span>
                  </div>

                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span class="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-[#582C83] border border-purple-200/60 text-[10px] font-bold truncate max-w-full">
                        {{ shortMajorName(p.Major?.major_name) }}
                      </span>
                    </div>

                    <h3 class="font-heading font-extrabold text-base text-slate-900 leading-snug">
                      {{ fullProfName(p) }}
                    </h3>

                    <p v-if="p.Eng_name" class="text-xs text-slate-400 font-medium truncate mt-0.5">
                      {{ p.Eng_name }}
                    </p>

                    <p v-if="p.professor_email" class="text-[11px] text-slate-500 flex items-center gap-1 mt-2 truncate">
                      <Mail class="w-3 h-3 text-amber-500 shrink-0" />
                      <span class="truncate">{{ p.professor_email }}</span>
                    </p>
                    <p v-else class="text-[11px] text-slate-300 italic mt-2">
                      ไม่ได้ระบุอีเมลติดต่อ
                    </p>
                  </div>
                </div>

                <!-- Subjects Taught Preview -->
                <div class="pt-3.5 border-t border-slate-100">
                  <div class="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
                    <span>รายวิชาที่สอน</span>
                    <span class="font-mono text-slate-600">
                      {{ (p.subjectsList || []).length }} วิชา • ที่ปรึกษา {{ p.projectCount || 0 }} โครงงาน
                    </span>
                  </div>

                  <div v-if="p.subjectsList && p.subjectsList.length > 0" class="flex flex-wrap gap-1.5">
                    <span
                      v-for="sub in p.subjectsList.slice(0, 2)"
                      :key="sub.idsubject"
                      class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] font-medium text-slate-600 truncate max-w-full"
                    >
                      {{ sub.subject_name }}
                    </span>
                    <span
                      v-if="p.subjectsList.length > 2"
                      class="px-2 py-1 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold"
                    >
                      +{{ p.subjectsList.length - 2 }} วิชา
                    </span>
                  </div>
                  <p v-else class="text-xs text-slate-400 italic">
                    ยังไม่ได้ผูกรายวิชา (คลิกแก้ไขเพื่อเลือกวิชา)
                  </p>
                </div>
              </div>

              <!-- Card Footer Action Buttons -->
              <div class="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                <NuxtLink
                  :to="`/Allearn_professor?id=${p.idprofessor}`"
                  target="_blank"
                  class="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#582C83] transition"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  <span>ดูหน้าเว็บ</span>
                </NuxtLink>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="openEditProfessorModal(p)"
                    class="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-500 text-slate-700 hover:text-white border border-slate-200 hover:border-amber-500 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    @click="confirmDeleteProfessor(p)"
                    class="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                    <span>ลบ</span>
                  </button>
                </div>
              </div>
            </article>
          </div>

          <!-- VIEW MODE 2: PROFESSOR TABLE VIEW -->
          <div
            v-else
            class="bg-white rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] overflow-hidden"
          >
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200/80">
                    <th class="p-4">รหัส / รูป</th>
                    <th class="p-4">ชื่อ-นามสกุล (ไทย / อังกฤษ)</th>
                    <th class="p-4">สาขาวิชา</th>
                    <th class="p-4">อีเมลติดต่อ</th>
                    <th class="p-4 text-center">รายวิชา / โครงงาน</th>
                    <th class="p-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  <tr
                    v-for="p in filteredProfessors"
                    :key="p.idprofessor"
                    class="hover:bg-amber-50/30 transition"
                  >
                    <td class="p-4">
                      <div class="flex items-center gap-3">
                        <img
                          :src="p.img_professor || `/images/${p.idprofessor}.jpg`"
                          :alt="fullProfName(p)"
                          class="w-10 h-12 rounded-xl object-cover object-top border border-slate-200 bg-slate-100 shrink-0"
                          @error="(e) => handleProfImgError(e, p.idprofessor)"
                        />
                        <span class="font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {{ p.idprofessor }}
                        </span>
                      </div>
                    </td>
                    <td class="p-4">
                      <p class="font-bold text-slate-900 text-sm">{{ fullProfName(p) }}</p>
                      <p class="text-slate-400 text-xs">{{ p.Eng_name || '-' }}</p>
                    </td>
                    <td class="p-4">
                      <span class="px-2.5 py-1 rounded-full bg-purple-50 text-[#582C83] border border-purple-200/60 text-[11px] font-bold">
                        {{ shortMajorName(p.Major?.major_name) }}
                      </span>
                    </td>
                    <td class="p-4 font-mono text-slate-600">
                      {{ p.professor_email || '-' }}
                    </td>
                    <td class="p-4 text-center">
                      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-bold text-[11px]">
                        {{ (p.subjectsList || []).length }} วิชา • {{ p.projectCount || 0 }} โครงงาน
                      </span>
                    </td>
                    <td class="p-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        @click="openEditProfessorModal(p)"
                        class="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-500 text-slate-700 hover:text-white border border-slate-200 hover:border-amber-500 text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Pencil class="w-3.5 h-3.5" />
                        <span>แก้ไข</span>
                      </button>
                      <button
                        type="button"
                        @click="confirmDeleteProfessor(p)"
                        class="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                        <span>ลบ</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- ============================================================================
             TAB 3: PROJECTS MANAGEMENT
             ============================================================================ -->
        <div v-show="activePage === 'projects'" class="space-y-6">
          <div class="bg-white rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
              <div class="flex items-center gap-3">
                <h3 class="font-heading font-extrabold text-base text-slate-900">รายการโครงงานนักศึกษา</h3>
                <span class="bg-amber-50 text-amber-700 border border-amber-200/70 text-xs px-3 py-0.5 rounded-full font-mono font-bold">
                  {{ filteredProjects.length }} รายการ
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <select
                  v-model="projectSubjectFilter"
                  class="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="">ทุกรายวิชา</option>
                  <option v-for="s in allSubjects" :key="s.idsubject" :value="String(s.idsubject)">
                    {{ s.subject_name }}
                  </option>
                </select>

                <div class="relative w-full sm:w-64">
                  <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    v-model="projectSearch"
                    type="text"
                    placeholder="ค้นหาชื่อโครงงาน, ผู้จัดทำ..."
                    class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200/80">
                    <th class="p-4">ชื่อโครงงาน</th>
                    <th class="p-4">ผู้จัดทำ</th>
                    <th class="p-4">อาจารย์ที่ปรึกษา</th>
                    <th class="p-4">รายวิชา</th>
                    <th class="p-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  <tr
                    v-for="p in filteredProjects"
                    :key="p.idsheet"
                    class="hover:bg-amber-50/30 transition"
                  >
                    <td class="p-4 max-w-xs">
                      <p class="font-bold text-slate-900 truncate">{{ p.sheet_name }}</p>
                      <p v-if="p.description" class="text-[11px] text-slate-400 truncate mt-0.5">
                        {{ p.description }}
                      </p>
                    </td>
                    <td class="p-4 font-semibold text-slate-700 whitespace-nowrap">
                      {{ p.Account ? `${p.Account.name} ${p.Account.surname}` : '-' }}
                    </td>
                    <td class="p-4 text-slate-600 whitespace-nowrap">
                      {{ p.Professor ? `${p.Professor.name} ${p.Professor.surname}` : 'ไม่ระบุ' }}
                    </td>
                    <td class="p-4">
                      <span class="bg-amber-50 text-amber-800 border border-amber-200/60 px-2.5 py-1 rounded-full text-[11px] font-bold">
                        {{ p.Subject?.subject_name || '-' }}
                      </span>
                    </td>
                    <td class="p-4 text-right space-x-2 whitespace-nowrap">
                      <a
                        :href="p.file_url"
                        target="_blank"
                        class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1 transition"
                      >
                        <ExternalLink class="w-3.5 h-3.5" />
                        <span>ดูไฟล์ PDF</span>
                      </a>
                      <button
                        type="button"
                        @click="openEditProjectModal(p)"
                        class="px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-500 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Pencil class="w-3.5 h-3.5" />
                        <span>แก้ไข</span>
                      </button>
                      <button
                        type="button"
                        @click="confirmDeleteProject(p)"
                        class="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                        <span>ลบ</span>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="filteredProjects.length === 0">
                    <td colspan="5" class="p-12 text-center text-slate-400">ไม่พบรายการโครงงานที่ค้นหา</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- ============================================================================
             TAB 4: USERS MANAGEMENT
             ============================================================================ -->
        <div v-show="activePage === 'users'" class="space-y-6">
          <div class="bg-white rounded-[24px] border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.03)] overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
              <div class="flex items-center gap-3">
                <h3 class="font-heading font-extrabold text-base text-slate-900">รายชื่อบัญชีผู้ใช้งาน</h3>
                <span class="bg-purple-50 text-[#582C83] border border-purple-200/60 text-xs px-3 py-0.5 rounded-full font-mono font-bold">
                  {{ filteredUsers.length }} บัญชี
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <!-- Role Filter Pills -->
                <div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80 text-xs font-bold">
                  <button
                    type="button"
                    @click="userRoleFilter = 'all'"
                    :class="[
                      'px-3 py-1 rounded-lg transition cursor-pointer',
                      userRoleFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                    ]"
                  >
                    ทั้งหมด
                  </button>
                  <button
                    type="button"
                    @click="userRoleFilter = 'admin'"
                    :class="[
                      'px-3 py-1 rounded-lg transition cursor-pointer',
                      userRoleFilter === 'admin' ? 'bg-white text-[#582C83] shadow-2xs' : 'text-slate-500'
                    ]"
                  >
                    Admin ({{ totalAdmins }})
                  </button>
                  <button
                    type="button"
                    @click="userRoleFilter = 'user'"
                    :class="[
                      'px-3 py-1 rounded-lg transition cursor-pointer',
                      userRoleFilter === 'user' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                    ]"
                  >
                    นักศึกษา
                  </button>
                </div>

                <div class="relative w-full sm:w-64">
                  <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    v-model="userSearch"
                    type="text"
                    placeholder="ค้นหาอีเมล, ชื่อ-นามสกุล, รหัสนักศึกษา..."
                    class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200/80">
                    <th class="p-4">อีเมล (@rmutp.ac.th)</th>
                    <th class="p-4">ชื่อ-นามสกุล</th>
                    <th class="p-4">รหัสนักศึกษา</th>
                    <th class="p-4 text-center">โครงงานที่อัปโหลด</th>
                    <th class="p-4 text-right">สิทธิ์การใช้งาน (Role)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  <tr
                    v-for="u in filteredUsers"
                    :key="u.idacc"
                    class="hover:bg-amber-50/30 transition"
                  >
                    <td class="p-4">
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full overflow-hidden bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0 border border-amber-200">
                          <img
                            v-if="u.profile_img"
                            :src="u.profile_img"
                            :alt="u.name"
                            class="w-full h-full object-cover"
                          />
                          <span v-else>{{ (u.name || u.email || 'U').charAt(0).toUpperCase() }}</span>
                        </div>
                        <div class="min-w-0">
                          <p class="font-mono font-bold text-slate-700 truncate">{{ u.email || 'ยังไม่ยืนยันอีเมล' }}</p>
                          <span v-if="u.email_verified_at" class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full">✓ ยืนยันแล้ว</span>
                          <span v-else class="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-full">ยังไม่ยืนยัน</span>
                        </div>
                      </div>
                    </td>
                    <td class="p-4 font-bold text-slate-900">
                      {{ u.name }} {{ u.surname }}
                    </td>
                    <td class="p-4 font-mono text-slate-500">
                      {{ u.student_id || '-' }}
                    </td>
                    <td class="p-4 text-center">
                      <span class="bg-amber-50 text-amber-800 border border-amber-200/60 font-mono font-bold px-2.5 py-0.5 rounded-full text-xs">
                        {{ u.Sheet?.[0]?.count || 0 }}
                      </span>
                    </td>
                    <td class="p-4 text-right">
                      <select
                        :value="u.role?.toLowerCase() === 'admin' ? 'Admin' : 'user'"
                        @change="updateRole(u.idacc, ($event.target as HTMLSelectElement).value)"
                        :class="[
                          'border text-xs font-bold rounded-xl px-3 py-1.5 outline-none cursor-pointer transition',
                          u.role?.toLowerCase() === 'admin'
                            ? 'bg-purple-50 text-[#582C83] border-purple-200'
                            : 'bg-white text-slate-700 border-slate-200'
                        ]"
                      >
                        <option value="Admin">ผู้ดูแลระบบ (Admin)</option>
                        <option value="user">นักศึกษา (user)</option>
                      </select>
                    </td>
                  </tr>
                  <tr v-if="filteredUsers.length === 0">
                    <td colspan="5" class="p-12 text-center text-slate-400">ไม่พบบัญชีผู้ใช้งานที่ค้นหา</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- ============================================================================
         MODAL 1: ADD / EDIT PROFESSOR MODAL
         ============================================================================ -->
    <div
      v-if="isProfModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
    >
      <div
        class="bg-white rounded-[28px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 max-h-[92vh] overflow-y-auto"
        @click.stop
      >
        <!-- Modal Header -->
        <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 text-[#582C83] text-[10px] font-bold mb-1">
              <GraduationCap class="w-3.5 h-3.5" />
              <span>{{ isEditingProf ? 'EDIT ADVISOR PROFILE' : 'NEW ADVISOR PROFILE' }}</span>
            </div>
            <h3 class="font-heading text-xl font-extrabold text-slate-900">
              {{ isEditingProf ? 'แก้ไขข้อมูลอาจารย์ที่ปรึกษา' : 'เพิ่มข้อมูลอาจารย์ท่านใหม่' }}
            </h3>
          </div>
          <button
            type="button"
            @click="isProfModalOpen = false"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Body Form -->
        <form @submit.prevent="saveProfessor" class="mt-6 space-y-5">
          <!-- Photo Upload + ID & Major Row -->
          <div class="flex flex-col sm:flex-row gap-6 items-center sm:items-start bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70">
            <!-- Portrait Preview + Upload Button -->
            <div class="flex flex-col items-center shrink-0">
              <div
                @click="triggerProfPhotoSelect"
                class="relative w-28 h-34 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-md bg-white group cursor-pointer"
                title="คลิกเพื่ออัปโหลดและครอปรูปอาจารย์"
              >
                <img
                  :src="croppedProfPreview || profForm.img_professor || `/images/${profForm.idprofessor}.jpg`"
                  alt="Professor preview"
                  class="w-full h-full object-cover object-top"
                  @error="(e) => handleProfImgError(e, profForm.idprofessor)"
                />
                <div class="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white text-center p-2">
                  <Camera class="w-6 h-6 text-amber-400 mb-1" />
                  <span class="text-[10px] font-bold leading-tight">อัปโหลด / ครอปรูป</span>
                </div>
              </div>
              <input
                ref="profFileInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onProfPhotoSelected"
              />
              <button
                type="button"
                @click="triggerProfPhotoSelect"
                class="mt-2.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <Upload class="w-3 h-3" />
                <span>อัปโหลดรูปภาพ</span>
              </button>
            </div>

            <!-- Professor ID, Major & Image URL -->
            <div class="flex-1 w-full space-y-3.5">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">
                    รหัสอาจารย์ (Professor ID) <span class="text-rose-500">*</span>
                  </label>
                  <input
                    v-model="profForm.idprofessor"
                    :readonly="isEditingProf"
                    required
                    placeholder="เช่น P15"
                    :class="[
                      'w-full px-3.5 py-2 rounded-xl border text-xs font-mono font-bold outline-none transition',
                      isEditingProf
                        ? 'bg-slate-200/70 border-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-white border-slate-200 focus:border-amber-500 text-slate-900'
                    ]"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">
                    สาขาวิชาสังกัด <span class="text-rose-500">*</span>
                  </label>
                  <select
                    v-model="profForm.idmajor"
                    class="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:border-amber-500 text-xs font-medium text-slate-800 outline-none cursor-pointer"
                  >
                    <option v-for="m in allMajors" :key="m.idmajor" :value="String(m.idmajor)">
                      {{ shortMajorName(m.major_name) }}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">
                  ลิงก์รูปภาพ (Image URL) <span class="text-[11px] font-normal text-slate-400">(หรืออัปโหลดจากปุ่มด้านซ้าย)</span>
                </label>
                <input
                  v-model="profForm.img_professor"
                  type="text"
                  placeholder="เช่น /images/P01.jpg หรือ https://..."
                  class="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 focus:border-amber-500 text-xs text-slate-700 outline-none"
                />
              </div>
            </div>
          </div>

          <!-- Quick Academic Title Prefix Chips -->
          <div>
            <div class="flex flex-wrap items-center gap-1.5 mb-2">
              <span class="text-[11px] font-bold text-slate-400 mr-1">คำนำหน้าตำแหน่งวิชาการ:</span>
              <button
                v-for="prefix in academicTitlePrefixes"
                :key="prefix"
                type="button"
                @click="applyTitlePrefix(prefix)"
                class="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 text-[11px] font-bold transition cursor-pointer"
              >
                + {{ prefix }}
              </button>
            </div>

            <!-- Thai Name & Surname -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">
                  ตำแหน่งและชื่อ (ภาษาไทย) <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="profForm.name"
                  type="text"
                  required
                  placeholder="เช่น ผศ.ดร.วีรวรรณ หรือ อาจารย์ศิริชัย"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 text-xs sm:text-sm font-medium text-slate-900 outline-none transition"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">
                  นามสกุล (ภาษาไทย) <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="profForm.surname"
                  type="text"
                  required
                  placeholder="เช่น จันทนะทรัพย์"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 text-xs sm:text-sm font-medium text-slate-900 outline-none transition"
                />
              </div>
            </div>
          </div>

          <!-- English Name & Email -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                ชื่อ-นามสกุล (ภาษาอังกฤษ)
              </label>
              <input
                v-model="profForm.Eng_name"
                type="text"
                placeholder="เช่น Asst.Prof.Dr.Veerawan Janthanasub"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 text-xs sm:text-sm font-medium text-slate-900 outline-none transition"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                อีเมลติดต่อ (@rmutp.ac.th)
              </label>
              <input
                v-model="profForm.professor_email"
                type="email"
                placeholder="เช่น name.s@rmutp.ac.th"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 text-xs sm:text-sm font-medium text-slate-900 outline-none transition"
              />
            </div>
          </div>

          <!-- Subjects Taught Multi-Select Section -->
          <div class="pt-2 border-t border-slate-100">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <label class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <BookOpen class="w-4 h-4 text-amber-500" />
                <span>รายวิชาที่รับผิดชอบสอน</span>
                <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-mono text-[11px]">
                  เลือกแล้ว {{ profForm.subjectIds.length }} วิชา
                </span>
              </label>

              <input
                v-model="profSubjectSearch"
                type="text"
                placeholder="กรองชื่อวิชาหรือรหัสวิชา..."
                class="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-amber-500 w-48"
              />
            </div>

            <!-- Scrollable Subject Checkboxes -->
            <div class="max-h-44 overflow-y-auto p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                v-for="sub in filteredModalSubjects"
                :key="sub.idsubject"
                type="button"
                @click="toggleProfSubject(sub.idsubject)"
                :class="[
                  'flex items-center gap-2.5 p-2 rounded-xl border text-left text-xs transition cursor-pointer',
                  profForm.subjectIds.includes(String(sub.idsubject))
                    ? 'bg-amber-50 border-amber-400 text-slate-900 font-bold shadow-2xs'
                    : 'bg-white border-slate-200/70 text-slate-600 hover:border-amber-300'
                ]"
              >
                <div
                  :class="[
                    'w-4 h-4 rounded flex items-center justify-center shrink-0 transition',
                    profForm.subjectIds.includes(String(sub.idsubject))
                      ? 'bg-amber-500 text-white'
                      : 'border border-slate-300 bg-white'
                  ]"
                >
                  <Check v-if="profForm.subjectIds.includes(String(sub.idsubject))" class="w-3 h-3" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate">{{ sub.subject_name }}</p>
                  <p class="text-[10px] font-mono text-slate-400">{{ sub.idsubject }}</p>
                </div>
              </button>
            </div>

            <!-- Quick Add New Subject Inline -->
            <div class="mt-2.5 flex items-center gap-2">
              <input
                v-model="newSubjectName"
                type="text"
                placeholder="เพิ่มรายวิชาใหม่เข้าสู่ระบบ (พิมพ์ชื่อวิชา)..."
                class="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-xs outline-none focus:border-amber-500"
                @keydown.enter.prevent="handleQuickCreateSubject"
              />
              <button
                type="button"
                :disabled="!newSubjectName.trim() || isCreatingSubject"
                @click="handleQuickCreateSubject"
                class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 transition cursor-pointer shrink-0"
              >
                + เพิ่มวิชาใหม่
              </button>
            </div>
          </div>

          <!-- Modal Footer Actions -->
          <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              @click="isProfModalOpen = false"
              class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="isSavingProf"
              class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-extrabold shadow-md shadow-amber-500/20 disabled:opacity-50 flex items-center gap-2 transition cursor-pointer"
            >
              <Check class="w-4 h-4" />
              <span>{{ isSavingProf ? 'กำลังบันทึกข้อมูล...' : isEditingProf ? 'บันทึกการแก้ไข' : 'เพิ่มข้อมูลอาจารย์' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Image Cropper Modal for Professor Portrait -->
    <ImageCropperModal
      v-if="isCropperOpen"
      :imageSrc="rawProfImageSrc"
      :outputSize="512"
      @crop="onProfPhotoCropped"
      @cancel="isCropperOpen = false"
    />

    <!-- ============================================================================
         MODAL 2: EDIT PROJECT MODAL
         ============================================================================ -->
    <div
      v-if="isEditProjectOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div class="bg-white rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100" @click.stop>
        <div class="flex justify-between items-center pb-4 border-b border-slate-100 mb-5">
          <div>
            <span class="text-[10px] font-bold text-amber-600 uppercase tracking-wider">EDIT PROJECT</span>
            <h3 class="font-heading font-extrabold text-lg text-slate-900">แก้ไขข้อมูลโครงงาน</h3>
          </div>
          <button
            type="button"
            @click="isEditProjectOpen = false"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">ชื่อโครงงาน</label>
            <input
              v-model="editProjectForm.sheet_name"
              class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ผู้จัดทำ (ผู้ใช้งาน)</label>
              <select
                v-model="editProjectForm.idacc"
                class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-amber-500"
              >
                <option v-for="u in allUsers" :key="u.idacc" :value="u.idacc">
                  {{ u.name }} {{ u.surname }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">อาจารย์ที่ปรึกษา</label>
              <select
                v-model="editProjectForm.idprofessor"
                class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-amber-500"
              >
                <option value="">-- ไม่ระบุ --</option>
                <option v-for="prof in allProfessors" :key="prof.idprofessor" :value="String(prof.idprofessor)">
                  {{ fullProfName(prof) }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">รายวิชา</label>
              <select
                v-model="editProjectForm.idsubject"
                class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-amber-500"
              >
                <option v-for="s in allSubjects" :key="s.idsubject" :value="String(s.idsubject)">
                  {{ s.subject_name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">สาขาวิชา</label>
              <select
                v-model="editProjectForm.idmajor"
                class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-amber-500"
              >
                <option value="">-- เลือกสาขาวิชา --</option>
                <option v-for="m in allMajors" :key="m.idmajor" :value="String(m.idmajor)">
                  {{ shortMajorName(m.major_name) }}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">คำอธิบาย / บทคัดย่อ</label>
            <textarea
              v-model="editProjectForm.description"
              rows="3"
              class="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl p-3 text-xs outline-none focus:border-amber-500 resize-none"
            />
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            @click="isEditProjectOpen = false"
            class="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            :disabled="isSavingProject"
            @click="saveProject"
            class="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 rounded-xl text-xs font-extrabold text-white disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {{ isSavingProject ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================================
         MODAL 3: CONFIRMATION DIALOG
         ============================================================================ -->
    <div
      v-if="confirmDialog.open"
      class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div class="bg-white rounded-[26px] max-w-md w-full p-6 shadow-2xl border border-slate-100 text-center" @click.stop>
        <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <h3 class="font-heading font-extrabold text-lg text-slate-900">
          {{ confirmDialog.title }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
          {{ confirmDialog.subtitle }}
        </p>

        <div class="mt-6 flex items-center gap-3">
          <button
            type="button"
            @click="confirmDialog.open = false"
            class="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            :disabled="confirmDialog.loading"
            @click="handleConfirmAction"
            class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {{ confirmDialog.loading ? 'กำลังดำเนินการ...' : confirmDialog.confirmLabel }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================================
         FLOATING TOAST NOTIFICATION
         ============================================================================ -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-3 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-3 scale-95"
    >
      <div
        v-if="toast.show"
        :class="[
          'fixed bottom-6 right-6 z-[70] px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs sm:text-sm font-bold max-w-md',
          toast.type === 'success'
            ? 'bg-slate-900 text-white border-slate-800'
            : 'bg-rose-600 text-white border-rose-500'
        ]"
      >
        <CheckCircle2 v-if="toast.type === 'success'" class="w-4 h-4 text-amber-400 shrink-0" />
        <AlertTriangle v-else class="w-4 h-4 text-white shrink-0" />
        <span>{{ toast.message }}</span>
      </div>
    </Transition>
  </div>
</template>
