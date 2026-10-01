<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { supabase } from '~/composables/useSupabase'
import type { Account, Sheet, Subject } from '~/types'

Chart.register(...registerables)

const BUCKET = 'sheets'

type AdminPage = 'analytics' | 'users' | 'projects'
const activePage = ref<AdminPage>('analytics')

const allUsers = ref<Account[]>([])
const allProjects = ref<Sheet[]>([])
const allSubjects = ref<Subject[]>([])

const userSearch = ref<string>('')
const projectSearch = ref<string>('')

// Chart references
const chartSubjectCanvas = ref<HTMLCanvasElement | null>(null)
const chartRoleCanvas = ref<HTMLCanvasElement | null>(null)
let chartSubjectInstance: Chart | null = null
let chartRoleInstance: Chart | null = null

// Edit modal state
const isEditOpen = ref<boolean>(false)
const editForm = ref({
  idsheet: '',
  sheet_name: '',
  idacc: '',
  idsubject: '',
  description: '',
  file_path: ''
})
const isSaving = ref<boolean>(false)

// Stats
const totalUsers = computed(() => allUsers.value.length)
const totalProjects = computed(() => allProjects.value.length)
const totalAdmins = computed(() => allUsers.value.filter(u => u.role?.toLowerCase() === 'admin').length)
const totalSubjects = computed(() => {
  const set = new Set(allProjects.value.map(p => p.Subject?.subject_name).filter(Boolean))
  return set.size
})

// Top uploaders
const topUploaders = computed(() => {
  const counts: Record<string, { user: Account; count: number }> = {}
  allProjects.value.forEach(p => {
    if (p.idacc) {
      if (!counts[p.idacc]) {
        const found = allUsers.value.find(u => u.idacc === p.idacc)
        counts[p.idacc] = {
          user: found || { idacc: p.idacc, name: p.Account?.name || 'User', surname: p.Account?.surname || '', auser: '', role: 'user' },
          count: 0
        }
      }
      counts[p.idacc].count += 1
    }
  })
  return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 5)
})

// Recent projects
const recentProjects = computed(() => {
  return [...allProjects.value].slice(0, 5)
})

// Filtered lists
const filteredUsers = computed(() => {
  const q = userSearch.value.toLowerCase().trim()
  if (!q) return allUsers.value
  return allUsers.value.filter(u =>
    (u.auser || '').toLowerCase().includes(q) ||
    (u.name || '').toLowerCase().includes(q) ||
    (u.surname || '').toLowerCase().includes(q)
  )
})

const filteredProjects = computed(() => {
  const q = projectSearch.value.toLowerCase().trim()
  if (!q) return allProjects.value
  return allProjects.value.filter(p => {
    const owner = p.Account ? `${p.Account.name} ${p.Account.surname}` : ''
    return (
      (p.sheet_name || '').toLowerCase().includes(q) ||
      owner.toLowerCase().includes(q) ||
      (p.Subject?.subject_name || '').toLowerCase().includes(q)
    )
  })
})

const loadAllData = async () => {
  try {
    const [{ data: users }, { data: projects }, { data: subjects }] = await Promise.all([
      supabase.from('Account').select('*, Sheet(count)').order('role', { ascending: true }),
      supabase.from('Sheet').select('*, Account(name, surname), Subject(subject_name)').order('created_at', { ascending: false }),
      supabase.from('Subject').select('*').order('subject_name')
    ])

    allUsers.value = (users as unknown as Account[]) || []
    allProjects.value = (projects as unknown as Sheet[]) || []
    allSubjects.value = (subjects as unknown as Subject[]) || []

    await nextTick()
    renderCharts()
  } catch (err) {
    console.error('Error loading admin data:', err)
  }
}

const renderCharts = () => {
  if (activePage.value !== 'analytics') return

  // 1. Subject Chart
  if (chartSubjectCanvas.value) {
    const counts: Record<string, number> = {}
    allProjects.value.forEach(p => {
      const n = p.Subject?.subject_name || 'ไม่ระบุ'
      counts[n] = (counts[n] || 0) + 1
    })
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)

    if (chartSubjectInstance) chartSubjectInstance.destroy()
    chartSubjectInstance = new Chart(chartSubjectCanvas.value, {
      type: 'bar',
      data: {
        labels: sorted.map(([k]) => k),
        datasets: [{
          data: sorted.map(([, v]) => v),
          backgroundColor: '#F5C400',
          borderRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { family: 'Kanit', size: 11 }, color: '#737373' } },
          y: { beginAtZero: true, grid: { color: '#f0f0f0' }, ticks: { stepSize: 1, color: '#737373' } }
        }
      }
    })
  }

  // 2. Role Chart
  if (chartRoleCanvas.value) {
    const admin = allUsers.value.filter(u => u.role?.toLowerCase() === 'admin').length
    const regular = allUsers.value.length - admin

    if (chartRoleInstance) chartRoleInstance.destroy()
    chartRoleInstance = new Chart(chartRoleCanvas.value, {
      type: 'doughnut',
      data: {
        labels: ['Admin', 'User'],
        datasets: [{
          data: [admin, regular],
          backgroundColor: ['#F5C400', '#e0e0e0'],
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { position: 'bottom', labels: { font: { family: 'Kanit', size: 12 }, padding: 16 } } }
      }
    })
  }
}

const switchTab = async (tab: AdminPage) => {
  activePage.value = tab
  if (tab === 'analytics') {
    await nextTick()
    renderCharts()
  }
}

const updateRole = async (userId: string, newRole: string) => {
  try {
    const { error } = await supabase.from('Account').update({ role: newRole }).eq('idacc', userId)
    if (error) throw error
    await loadAllData()
  } catch (err: any) {
    alert('อัปเดตบทบาทไม่สำเร็จ: ' + err.message)
  }
}

const deleteProject = async (p: Sheet) => {
  if (!confirm(`ยืนยันการลบโปรเจค "${p.sheet_name}"?`)) return
  try {
    if (p.idsheet) {
      await supabase.from('comment').delete().eq('idsheet', p.idsheet)
      await supabase.from('favsheet').delete().eq('idsheet', p.idsheet)
      await supabase.from('Favorite').delete().eq('idsheet', p.idsheet)
      const { error } = await supabase.from('Sheet').delete().eq('idsheet', p.idsheet)
      if (error) throw error
    }
    if (p.file_path) {
      await supabase.storage.from(BUCKET).remove([p.file_path])
    }
    alert('ลบโปรเจคสำเร็จ')
    await loadAllData()
  } catch (err: any) {
    alert('เกิดข้อผิดพลาด: ' + err.message)
  }
}

const openEditModal = (p: Sheet) => {
  editForm.value = {
    idsheet: String(p.idsheet || ''),
    sheet_name: p.sheet_name || '',
    idacc: p.idacc || '',
    idsubject: String(p.idsubject || ''),
    description: p.description || '',
    file_path: p.file_path || ''
  }
  isEditOpen.value = true
}

const saveProject = async () => {
  isSaving.value = true
  try {
    const updates: Record<string, any> = {
      sheet_name: editForm.value.sheet_name.trim(),
      idacc: editForm.value.idacc,
      idsubject: editForm.value.idsubject,
      description: editForm.value.description.trim(),
      file_path: editForm.value.file_path.trim()
    }

    Object.keys(updates).forEach(k => {
      if (updates[k] === '') delete updates[k]
    })

    const { error } = await supabase
      .from('Sheet')
      .update(updates)
      .eq('idsheet', editForm.value.idsheet)

    if (error) throw error

    isEditOpen.value = false
    await loadAllData()
  } catch (err: any) {
    alert('เกิดข้อผิดพลาด: ' + err.message)
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  loadAllData()
})

useHead({
  title: 'Admin Dashboard — RMUTP.SCI'
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex font-sans">
    <!-- Sidebar -->
    <aside class="fixed top-0 left-0 w-60 h-screen bg-[#111111] border-r-4 border-yellow-400 flex flex-col z-50">
      <div class="p-6 border-b border-neutral-800">
        <div class="text-white font-bold text-xl tracking-tight">
          RMUTP<span class="text-yellow-400">.SCI</span>
        </div>
        <div class="text-[10px] text-neutral-500 font-mono tracking-widest mt-1 uppercase">
          Admin Panel
        </div>
      </div>

      <nav class="flex-1 py-4">
        <div class="text-[10px] text-neutral-500 font-mono uppercase tracking-widest px-6 py-2">
          Overview
        </div>
        <button
          type="button"
          @click="switchTab('analytics')"
          :class="[
            'w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition text-left',
            activePage === 'analytics'
              ? 'text-yellow-400 bg-neutral-900 border-l-4 border-yellow-400'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          ]"
        >
          📊 <span>Analytics</span>
        </button>

        <div class="text-[10px] text-neutral-500 font-mono uppercase tracking-widest px-6 py-2 mt-4">
          จัดการ
        </div>
        <button
          type="button"
          @click="switchTab('users')"
          :class="[
            'w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition text-left',
            activePage === 'users'
              ? 'text-yellow-400 bg-neutral-900 border-l-4 border-yellow-400'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          ]"
        >
          👤 <span>ผู้ใช้งาน</span>
        </button>
        <button
          type="button"
          @click="switchTab('projects')"
          :class="[
            'w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition text-left',
            activePage === 'projects'
              ? 'text-yellow-400 bg-neutral-900 border-l-4 border-yellow-400'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          ]"
        >
          📁 <span>โปรเจค</span>
        </button>

        <div class="text-[10px] text-neutral-500 font-mono uppercase tracking-widest px-6 py-2 mt-4">
          ระบบ
        </div>
        <NuxtLink
          to="/"
          class="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium text-neutral-400 hover:text-white hover:bg-neutral-900 transition"
        >
          🏠 <span>หน้าหลัก</span>
        </NuxtLink>
      </nav>

      <div class="p-6 border-t border-neutral-800 flex items-center gap-3">
        <div class="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center font-black text-black">
          A
        </div>
        <div>
          <div class="text-white text-xs font-bold">Administrator</div>
          <div class="text-yellow-400 font-mono text-[10px]">ADMIN ROLE</div>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="ml-60 flex-1 flex flex-col min-h-screen">
      <!-- Topbar -->
      <header class="bg-white border-b border-slate-200 h-16 px-8 flex items-center justify-between sticky top-0 z-40">
        <h1 class="text-lg font-bold text-slate-800 capitalize">
          {{ activePage }}
        </h1>
        <span class="bg-yellow-400 text-black text-[11px] font-mono font-bold px-3 py-1 rounded">
          ADMIN
        </span>
      </header>

      <!-- Content -->
      <div class="p-8 flex-1">
        <!-- ═══ ANALYTICS TAB ═══ -->
        <div v-show="activePage === 'analytics'">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div class="bg-white p-5 rounded-xl border border-slate-200 relative overflow-hidden">
              <div class="absolute top-0 left-0 right-0 h-1 bg-yellow-400" />
              <div class="text-[10px] text-slate-400 font-mono uppercase">ผู้ใช้งานทั้งหมด</div>
              <div class="text-3xl font-bold font-mono mt-1 text-slate-900">{{ totalUsers }}</div>
              <div class="text-xs text-slate-400 mt-1">registered accounts</div>
            </div>

            <div class="bg-white p-5 rounded-xl border border-slate-200 relative overflow-hidden">
              <div class="absolute top-0 left-0 right-0 h-1 bg-yellow-400" />
              <div class="text-[10px] text-slate-400 font-mono uppercase">โปรเจคทั้งหมด</div>
              <div class="text-3xl font-bold font-mono mt-1 text-slate-900">{{ totalProjects }}</div>
              <div class="text-xs text-slate-400 mt-1">submitted projects</div>
            </div>

            <div class="bg-white p-5 rounded-xl border border-slate-200 relative overflow-hidden">
              <div class="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
              <div class="text-[10px] text-slate-400 font-mono uppercase">Admin Users</div>
              <div class="text-3xl font-bold font-mono mt-1 text-slate-900">{{ totalAdmins }}</div>
              <div class="text-xs text-slate-400 mt-1">with admin role</div>
            </div>

            <div class="bg-white p-5 rounded-xl border border-slate-200 relative overflow-hidden">
              <div class="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
              <div class="text-[10px] text-slate-400 font-mono uppercase">วิชา / สาขา</div>
              <div class="text-3xl font-bold font-mono mt-1 text-slate-900">{{ totalSubjects }}</div>
              <div class="text-xs text-slate-400 mt-1">active subjects</div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 class="font-bold text-sm text-slate-800 mb-1">โปรเจคแยกตามวิชา</h3>
              <p class="text-xs text-slate-400 mb-4">จำนวนโปรเจคในแต่ละวิชา/สาขา</p>
              <div class="h-56 relative">
                <canvas ref="chartSubjectCanvas" />
              </div>
            </div>

            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 class="font-bold text-sm text-slate-800 mb-1">สัดส่วนบทบาทผู้ใช้</h3>
              <p class="text-xs text-slate-400 mb-4">Admin vs User</p>
              <div class="h-56 relative">
                <canvas ref="chartRoleCanvas" />
              </div>
            </div>

            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 class="font-bold text-sm text-slate-800 mb-1">Top Uploaders</h3>
              <p class="text-xs text-slate-400 mb-4">ผู้ใช้ที่อัปโหลดโปรเจคมากที่สุด</p>
              <ul class="space-y-3">
                <li
                  v-for="(item, idx) in topUploaders"
                  :key="idx"
                  class="flex items-center gap-3 border-b border-slate-100 pb-2"
                >
                  <div
                    :class="[
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold',
                      idx === 0 ? 'bg-yellow-400 text-black' : 'bg-slate-100 text-slate-600'
                    ]"
                  >
                    {{ idx + 1 }}
                  </div>
                  <div class="flex-1 truncate">
                    <div class="text-xs font-bold text-slate-800">{{ item.user.name }} {{ item.user.surname }}</div>
                  </div>
                  <div class="text-xs font-mono font-bold text-slate-500">{{ item.count }} โปรเจค</div>
                </li>
              </ul>
            </div>

            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 class="font-bold text-sm text-slate-800 mb-1">โปรเจคล่าสุด</h3>
              <p class="text-xs text-slate-400 mb-4">5 โปรเจคที่เพิ่งเพิ่มเข้ามา</p>
              <ul class="space-y-3">
                <li
                  v-for="(p, idx) in recentProjects"
                  :key="idx"
                  class="flex items-center gap-3 border-b border-slate-100 pb-2"
                >
                  <div class="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-mono font-bold">
                    {{ idx + 1 }}
                  </div>
                  <div class="flex-1 truncate">
                    <div class="text-xs font-bold text-slate-800">{{ p.sheet_name }}</div>
                    <div class="text-[10px] text-slate-400">
                      {{ p.Account ? `${p.Account.name} ${p.Account.surname}` : '-' }}
                    </div>
                  </div>
                  <span class="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded font-medium">
                    {{ p.Subject?.subject_name || '-' }}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- ═══ USERS TAB ═══ -->
        <div v-show="activePage === 'users'">
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex justify-between items-center flex-wrap gap-4">
              <div class="flex items-center gap-3">
                <h3 class="font-bold text-base text-slate-800">รายชื่อผู้ใช้งาน</h3>
                <span class="bg-slate-100 text-slate-500 text-xs px-2.5 py-0.5 rounded-full font-mono">
                  {{ filteredUsers.length }}
                </span>
              </div>
              <input
                v-model="userSearch"
                type="text"
                placeholder="ค้นหาผู้ใช้..."
                class="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-xs outline-none focus:border-yellow-400 w-64"
              />
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-200">
                    <th class="p-4">Username</th>
                    <th class="p-4">ชื่อ-นามสกุล</th>
                    <th class="p-4 text-center">โปรเจค</th>
                    <th class="p-4 text-right">บทบาท</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  <tr v-for="u in filteredUsers" :key="u.idacc" class="hover:bg-slate-50 transition">
                    <td class="p-4 font-mono text-slate-500">@{{ u.auser || '-' }}</td>
                    <td class="p-4 font-bold text-slate-800">{{ u.name }} {{ u.surname }}</td>
                    <td class="p-4 text-center">
                      <span class="bg-yellow-50 text-yellow-800 font-mono font-bold px-2 py-0.5 rounded-full text-xs">
                        {{ u.Sheet?.[0]?.count || 0 }}
                      </span>
                    </td>
                    <td class="p-4 text-right">
                      <select
                        :value="u.role"
                        @change="updateRole(u.idacc, ($event.target as HTMLSelectElement).value)"
                        class="bg-white border border-slate-200 text-xs rounded px-2 py-1 outline-none font-sans"
                      >
                        <option value="Admin">Admin</option>
                        <option value="user">user</option>
                      </select>
                    </td>
                  </tr>
                  <tr v-if="filteredUsers.length === 0">
                    <td colspan="4" class="p-12 text-center text-slate-400">ไม่พบผู้ใช้งาน</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- ═══ PROJECTS TAB ═══ -->
        <div v-show="activePage === 'projects'">
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex justify-between items-center flex-wrap gap-4">
              <div class="flex items-center gap-3">
                <h3 class="font-bold text-base text-slate-800">รายการโปรเจค</h3>
                <span class="bg-slate-100 text-slate-500 text-xs px-2.5 py-0.5 rounded-full font-mono">
                  {{ filteredProjects.length }}
                </span>
              </div>
              <input
                v-model="projectSearch"
                type="text"
                placeholder="ค้นหาโปรเจค..."
                class="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-xs outline-none focus:border-yellow-400 w-64"
              />
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-200">
                    <th class="p-4">เจ้าของ</th>
                    <th class="p-4">ชื่อโปรเจค</th>
                    <th class="p-4">วิชา/สาขา</th>
                    <th class="p-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs">
                  <tr v-for="p in filteredProjects" :key="p.idsheet" class="hover:bg-slate-50 transition">
                    <td class="p-4 font-bold text-slate-800">
                      {{ p.Account ? `${p.Account.name} ${p.Account.surname}` : '-' }}
                    </td>
                    <td class="p-4 text-slate-700 font-medium">{{ p.sheet_name }}</td>
                    <td class="p-4">
                      <span class="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-[11px]">
                        {{ p.Subject?.subject_name || '-' }}
                      </span>
                    </td>
                    <td class="p-4 text-right space-x-2">
                      <a
                        :href="p.file_url"
                        target="_blank"
                        class="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:bg-yellow-400 text-xs font-medium transition"
                      >
                        ดูไฟล์
                      </a>
                      <button
                        type="button"
                        @click="openEditModal(p)"
                        class="px-2.5 py-1 rounded bg-white border border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white text-xs font-medium transition"
                      >
                        แก้ไข
                      </button>
                      <button
                        type="button"
                        @click="deleteProject(p)"
                        class="px-2.5 py-1 rounded bg-white border border-red-200 text-red-600 hover:bg-red-600 hover:text-white text-xs font-medium transition"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                  <tr v-if="filteredProjects.length === 0">
                    <td colspan="4" class="p-12 text-center text-slate-400">ไม่พบโปรเจค</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ EDIT MODAL ═══ -->
    <div
      v-if="isEditOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
    >
      <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-bold text-base text-slate-800">แก้ไขข้อมูลโปรเจค</h3>
          <button type="button" @click="isEditOpen = false" class="text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-[11px] font-mono text-slate-400 uppercase mb-1">ID โปรเจค</label>
            <input
              v-model="editForm.idsheet"
              readonly
              class="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label class="block text-[11px] font-mono text-slate-400 uppercase mb-1">ชื่อโปรเจค</label>
            <input
              v-model="editForm.sheet_name"
              class="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-yellow-400 font-sans"
            />
          </div>

          <div>
            <label class="block text-[11px] font-mono text-slate-400 uppercase mb-1">เจ้าของ (ผู้ใช้งาน)</label>
            <select
              v-model="editForm.idacc"
              class="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-yellow-400 font-sans"
            >
              <option v-for="u in allUsers" :key="u.idacc" :value="u.idacc">
                {{ u.name }} {{ u.surname }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-mono text-slate-400 uppercase mb-1">วิชา / สาขา</label>
            <select
              v-model="editForm.idsubject"
              class="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-yellow-400 font-sans"
            >
              <option v-for="s in allSubjects" :key="s.idsubject" :value="s.idsubject">
                {{ s.subject_name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-mono text-slate-400 uppercase mb-1">คำอธิบาย</label>
            <textarea
              v-model="editForm.description"
              rows="3"
              class="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-yellow-400 font-sans resize-none"
            />
          </div>

          <div>
            <label class="block text-[11px] font-mono text-slate-400 uppercase mb-1">File Path (PDF)</label>
            <input
              v-model="editForm.file_path"
              class="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-yellow-400 font-mono"
            />
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button
            type="button"
            @click="isEditOpen = false"
            class="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            :disabled="isSaving"
            @click="saveProject"
            class="px-4 py-2 bg-yellow-400 rounded-lg text-xs font-bold text-slate-900 hover:bg-yellow-500 disabled:opacity-50"
          >
            {{ isSaving ? 'กำลังบันทึก...' : 'บันทึก' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
