<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Camera,
  Pencil,
  LogOut,
  Upload,
  Plus,
  ShieldCheck,
  FileText,
  ExternalLink,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Heart,
  Users
} from 'lucide-vue-next'
import { authService, sheetService } from '~/services'
import { useAuth } from '~/composables/useAuth'
import { useSheets } from '~/composables/useSheets'
import EditProfileModal from '~/components/EditProfileModal.vue'
import EditProjectModal from '~/components/EditProjectModal.vue'
import ManageCollaboratorsModal from '~/components/ManageCollaboratorsModal.vue'
import BannerCropperModal from '~/components/BannerCropperModal.vue'
import SheetGrid from '~/components/SheetGrid.vue'
import { parsePortfolioFromDescription, appendPortfolioToDescription } from '~/utils/portfolioMeta'
import type { Account, Sheet } from '~/model'

const getPosterUrl = (sheet: Sheet): string => {
  return parsePortfolioFromDescription(sheet?.description).posterUrl
}

const hasCustomPoster = (sheet: Sheet) => Boolean(getPosterUrl(sheet))

definePageMeta({
  middleware: 'auth'
})

const { currentUser, checkAuth, logout } = useAuth()
const { deleteSheet, updateSheetBanner } = useSheets()

const user = ref<Account | null>(null)
const mySheets = ref<Sheet[]>([])
const favSheets = ref<Sheet[]>([])
const loading = ref<boolean>(true)
const idAcc = ref<string>('')

// Edit Profile Modal State
const isProfileModalOpen = ref<boolean>(false)

// Edit Project Modal State
const isEditProjectModalOpen = ref<boolean>(false)
const selectedSheetForEdit = ref<Sheet | null>(null)
const isCollabModalOpen = ref<boolean>(false)
const selectedSheetForCollab = ref<Sheet | null>(null)
const showDeleteConfirmModal = ref<boolean>(false)
const sheetToDelete = ref<Sheet | null>(null)
const isDeletingSheet = ref<boolean>(false)

// Quick Poster / Banner Upload State for a Project
const posterInputRef = ref<HTMLInputElement | null>(null)
const targetSheetForPoster = ref<Sheet | null>(null)
const rawCropDataUrl = ref<string>('')
const showPosterCropperModal = ref<boolean>(false)
const isSavingPoster = ref<boolean>(false)

const formatYear = (yearVal?: string | number) => {
  if (!yearVal) return '2569'
  const str = String(yearVal).trim()
  if (str.startsWith('25') || str.startsWith('20')) return str
  return str.startsWith('ชั้นปี') ? str : `ชั้นปีที่ ${str}`
}

const firstProjectAdvisor = computed(() => {
  const sheetWithAdvisor = mySheets.value.find((s) => s.Professor?.name || s.Professor?.surname)
  if (sheetWithAdvisor?.Professor) {
    const prof = sheetWithAdvisor.Professor
    return `${prof.name || ''} ${prof.surname || ''}`.trim()
  }
  return 'อาจารย์ประจำสาขาวิชา'
})

const fetchData = async (id: string) => {
  loading.value = true
  try {
    const [freshUser, userSheets, userFavs] = await Promise.all([
      checkAuth(),
      sheetService.getUserSheets(id),
      sheetService.getUserFavoriteSheets(id)
    ])

    user.value = freshUser || currentUser.value
    mySheets.value = userSheets
    favSheets.value = userFavs
  } catch (err) {
    console.error('Fetch error:', err)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const acc = currentUser.value || (await checkAuth())
  if (!acc?.idacc) {
    navigateTo('/login?redirect=/Allearn_profile')
    return
  }
  idAcc.value = acc.idacc
  await fetchData(acc.idacc)
})

const handleLogout = () => {
  logout()
}

// Edit Project Handlers
const openEditProject = (sheet: Sheet) => {
  selectedSheetForEdit.value = sheet
  isEditProjectModalOpen.value = true
}

const openManageCollaborators = (sheet: Sheet) => {
  selectedSheetForCollab.value = sheet
  isCollabModalOpen.value = true
}

const handleProjectSaved = async () => {
  if (idAcc.value) {
    await fetchData(idAcc.value)
  }
  useToast().success('บันทึกการแก้ไขโครงงานเรียบร้อยแล้ว')
}

const handleRequestDeleteFromModal = () => {
  sheetToDelete.value = selectedSheetForEdit.value
  isEditProjectModalOpen.value = false
  showDeleteConfirmModal.value = true
}

const confirmDeleteSheet = async () => {
  if (!sheetToDelete.value?.idsheet || isDeletingSheet.value) return
  isDeletingSheet.value = true
  try {
    await deleteSheet(sheetToDelete.value.idsheet, sheetToDelete.value.file_path)
    showDeleteConfirmModal.value = false
    useToast().success('ลบโครงงานเรียบร้อยแล้ว')
    if (idAcc.value) {
      await fetchData(idAcc.value)
    }
  } catch (err: any) {
    const msg = err?.data?.statusMessage || err?.message || 'ไม่สามารถลบโครงงานได้'
    useToast().error(msg)
  } finally {
    isDeletingSheet.value = false
  }
}

// Poster Upload Handlers
const triggerPosterSelect = (sheet: Sheet) => {
  targetSheetForPoster.value = sheet
  posterInputRef.value?.click()
}

const onPosterFileSelected = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      rawCropDataUrl.value = reader.result
      showPosterCropperModal.value = true
    }
  }
  reader.readAsDataURL(file)
  target.value = ''
}

const onPosterCropped = async (file: File, _previewUrl?: string) => {
  showPosterCropperModal.value = false
  if (!targetSheetForPoster.value?.idsheet || !file) return

  isSavingPoster.value = true
  try {
    const uploadedUrl = await sheetService.uploadBanner(file)
    const parsed = parsePortfolioFromDescription(targetSheetForPoster.value.description)
    const nextDescription = appendPortfolioToDescription(targetSheetForPoster.value.description, parsed.items, uploadedUrl)
    await sheetService.update(targetSheetForPoster.value.idsheet, { description: nextDescription })
    useToast().success('อัปเดตโปสเตอร์โครงงานเรียบร้อยแล้ว')
    if (idAcc.value) {
      await fetchData(idAcc.value)
    }
  } catch (err) {
    console.error('Failed to update poster:', err)
    useToast().error('ไม่สามารถอัปเดตโปสเตอร์ได้')
  } finally {
    isSavingPoster.value = false
    targetSheetForPoster.value = null
  }
}

useHead({
  title: 'โปรไฟล์ของฉัน — RMUTP.SCI'
})
</script>

<template>
  <div class="bg-white min-h-screen font-sans pb-24 text-slate-900">
    <!-- Loading State -->
    <div v-if="loading" class="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-slate-500 font-bold">
      <div class="w-9 h-9 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
      <span class="text-xs sm:text-sm">กำลังโหลดข้อมูลโปรไฟล์...</span>
    </div>

    <main v-else class="max-w-6xl mx-auto pt-8 sm:pt-12 px-4 sm:px-8">
      <!-- ================= 1. USER PROFILE HEADER (MATCHING REFERENCE UI) ================= -->
      <section class="pb-10 border-b border-slate-200/80 mb-10">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <!-- Left: Avatar + Details -->
          <div class="flex items-center gap-5 sm:gap-6 min-w-0">
            <!-- Round Avatar -->
            <div
              @click="isProfileModalOpen = true"
              class="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-slate-200/90 shadow-sm shrink-0 group cursor-pointer bg-slate-100"
              title="คลิกเพื่อเปลี่ยนรูปโปรไฟล์หรือแก้ไขข้อมูล"
            >
              <img
                :src="user?.profile_img || '/images/Exprofile.png'"
                alt="Profile"
                class="w-full h-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-[1px]">
                <Camera class="w-6 h-6 text-amber-400" />
              </div>
            </div>

            <!-- Profile Info Text -->
            <div class="min-w-0">
              <!-- Name & Verified Badge -->
              <div class="flex items-center gap-2.5 flex-wrap mb-1.5">
                <h1 class="font-heading text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {{ user?.name ? `${user.name} ${user.surname || ''}`.trim() : 'นักศึกษา มทร.พระนคร' }}
                </h1>

                <!-- Verified Student Badge -->
                <span
                  v-if="user?.role?.toLowerCase() === 'admin'"
                  class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-[#582C83] border border-purple-200"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-[#582C83]"></span>
                  <span>ผู้ดูแลระบบ (Admin)</span>
                </span>
                <span
                  v-else-if="user?.role?.toLowerCase() === 'professor'"
                  class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  <span>อาจารย์ / ที่ปรึกษา (Verified)</span>
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>นักศึกษาปัจจุบัน (Verified)</span>
                </span>
              </div>

              <!-- Subtitle 1: Department & Faculty -->
              <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                สาขาวิชา{{ user?.Major?.major_name || 'วิทยาการคอมพิวเตอร์' }} คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร
              </p>

              <!-- Subtitle 2: Student ID · Advisor · Academic Year (Students only) -->
              <p
                v-if="user?.role?.toLowerCase() !== 'professor'"
                class="text-xs text-slate-400 font-normal mt-1 flex items-center gap-1.5 flex-wrap"
              >
                <span>รหัสนักศึกษา: <strong class="text-slate-600 font-mono font-semibold">{{ user?.student_id || 'ยังไม่ระบุ' }}</strong></span>
                <span>·</span>
                <span>อ.ที่ปรึกษา: <span class="text-slate-600">{{ firstProjectAdvisor }}</span></span>
                <span>·</span>
                <span>ปีการศึกษา {{ formatYear(user?.Year?.year) }}</span>
              </p>
            </div>
          </div>

          <!-- Right: Action Buttons -->
          <div class="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
            <button
              type="button"
              @click="isProfileModalOpen = true"
              class="px-5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs sm:text-sm transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>แก้ไขโปรไฟล์</span>
            </button>

            <NuxtLink
              v-if="user?.role?.toLowerCase() === 'admin'"
              to="/admin"
              class="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-xs transition shadow-2xs flex items-center gap-1"
              title="Admin Panel"
            >
              <ShieldCheck class="w-4 h-4" />
              <span>ADMIN</span>
            </NuxtLink>

            <button
              type="button"
              @click="handleLogout"
              class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
              title="ออกจากระบบ"
            >
              <LogOut class="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <!-- ================= 2. MY PROJECTS SECTION (MATCHING REFERENCE UI) ================= -->
      <section class="mb-14">
        <!-- Section Header -->
        <div class="flex items-center justify-between mb-6">
          <h2 class="font-heading text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            โครงงานของฉัน (My Projects)
          </h2>

          <NuxtLink
            to="/Allearn_uploadui"
            class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs sm:text-sm transition shadow-sm inline-flex items-center gap-1.5 active:scale-95"
          >
            <Plus class="w-4 h-4" />
            <span>อัปโหลดโครงงาน</span>
          </NuxtLink>
        </div>

        <!-- Project Cards List (Horizontal Layout matching reference) -->
        <div v-if="mySheets.length > 0" class="space-y-4">
          <div
            v-for="sheet in mySheets"
            :key="sheet.idsheet"
            class="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:border-slate-300 transition flex flex-col sm:flex-row gap-5 sm:gap-6 items-start sm:items-center"
          >
            <!-- Left: Poster / Cover Thumbnail Box -->
            <div
              class="w-32 h-44 sm:w-36 sm:h-48 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-50 relative group select-none cursor-pointer"
              @click="triggerPosterSelect(sheet)"
              title="คลิกเพื่ออัปโหลดหรือเปลี่ยนโปสเตอร์"
            >
              <!-- Saving Overlay -->
              <div
                v-if="isSavingPoster && targetSheetForPoster?.idsheet === sheet.idsheet"
                class="absolute inset-0 z-20 bg-slate-950/70 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center p-2"
              >
                <div class="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mb-1.5" />
                <span class="text-[11px] font-bold">กำลังอัปโหลด...</span>
              </div>

              <!-- Case A: Sheet has dedicated poster -->
              <template v-if="hasCustomPoster(sheet)">
                <img
                  :src="getPosterUrl(sheet)"
                  alt="Poster"
                  class="w-full h-full object-cover transition group-hover:scale-105"
                />
                <span class="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-extrabold shadow-xs">
                  โปสเตอร์
                </span>
                <div class="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-center p-2 backdrop-blur-[1px]">
                  <Camera class="w-5 h-5 text-amber-400 mb-1" />
                  <span class="text-[11px] font-bold">เปลี่ยนโปสเตอร์</span>
                </div>
              </template>

              <!-- Case B: No poster yet (Render exact dashed mockup box from reference image) -->
              <template v-else>
                <div class="w-full h-full border-2 border-dashed border-sky-200 bg-sky-50/40 rounded-xl flex flex-col items-center justify-center p-3 text-center transition group-hover:bg-sky-50/70">
                  <div class="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center mb-1.5 shadow-2xs">
                    <Upload class="w-4 h-4" />
                  </div>
                  <span class="text-xs font-bold text-slate-700 leading-tight">
                    อัปโหลดโปสเตอร์
                  </span>
                  <span class="text-[10px] text-slate-400 mt-1 uppercase font-medium">
                    PNG, JPG, WEBP
                  </span>
                </div>
              </template>
            </div>

            <!-- Right: Content & Actions -->
            <div class="flex-1 min-w-0 flex flex-col justify-between self-stretch py-1">
              <div>
                <!-- Project Title (Links to detail page) -->
                <NuxtLink
                  :to="`/content/${sheet.idsheet}`"
                  class="font-heading text-base sm:text-lg font-bold text-slate-900 hover:text-amber-600 transition leading-snug line-clamp-2 block mb-2"
                >
                  {{ sheet.sheet_name }}
                </NuxtLink>

                <!-- Project Department / Advisor Info -->
                <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                  {{
                    parsePortfolioFromDescription(sheet.description).cleanDescription ||
                    `โครงงานสาขาวิชา${sheet.Major?.major_name || 'วิทยาการคอมพิวเตอร์'} อาจารย์ที่ปรึกษา: ${sheet.Professor ? `${sheet.Professor.name || ''} ${sheet.Professor.surname || ''}`.trim() : 'อาจารย์ประจำสาขา'}`
                  }}
                </p>
              </div>

              <!-- Action Buttons Row (Matching reference buttons!) -->
              <div class="flex items-center gap-2.5 flex-wrap pt-2">
                <!-- Button 1: แก้ไขข้อมูล -->
                <button
                  type="button"
                  @click="openEditProject(sheet)"
                  class="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs sm:text-sm transition shadow-2xs cursor-pointer flex items-center gap-1.5"
                >
                  <Pencil class="w-3.5 h-3.5 text-amber-500" />
                  <span>แก้ไขข้อมูล</span>
                </button>

                <!-- Button 2: จัดการสิทธิ์ผู้ร่วมโครงงาน -->
                <button
                  type="button"
                  @click="openManageCollaborators(sheet)"
                  class="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#582C83] border border-purple-200/80 font-semibold text-xs sm:text-sm transition shadow-2xs cursor-pointer flex items-center gap-1.5"
                >
                  <Users class="w-3.5 h-3.5" />
                  <span>จัดการสิทธิ์</span>
                </button>

                <!-- View Project Link Button -->
                <NuxtLink
                  :to="`/content/${sheet.idsheet}`"
                  class="px-3 py-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs font-medium transition inline-flex items-center gap-1"
                >
                  <span>ดูหน้ารายละเอียด</span>
                  <ExternalLink class="w-3.5 h-3.5" />
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div
          v-else
          class="rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center bg-slate-50/50"
        >
          <FileText class="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 class="font-heading text-base font-bold text-slate-700">
            คุณยังไม่มีโครงงานที่อัปโหลด
          </h3>
          <p class="text-xs text-slate-500 mt-1 mb-4">
            เริ่มต้นนำเสนอผลงานของคุณสู่คลังโครงงานวิทยาศาสตร์และเทคโนโลยี
          </p>
          <NuxtLink
            to="/Allearn_uploadui"
            class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>อัปโหลดโครงงานแรกของคุณ</span>
          </NuxtLink>
        </div>
      </section>

      <!-- ================= 3. FAVORITE PROJECTS SECTION ================= -->
      <section v-if="favSheets.length > 0" class="pt-6 border-t border-slate-200/80">
        <SheetGrid
          title="โครงงานที่บันทึกไว้ (ถูกใจ)"
          :data="favSheets"
          emptyMsg="ยังไม่มีโครงงานที่กดถูกใจ"
        />
      </section>
    </main>

    <!-- Hidden Poster File Input -->
    <input
      ref="posterInputRef"
      type="file"
      class="hidden"
      accept="image/jpeg,image/png,image/webp"
      @change="onPosterFileSelected"
    />

    <!-- Edit Profile Modal -->
    <EditProfileModal
      v-if="isProfileModalOpen"
      :user="user"
      :idAcc="idAcc"
      @close="isProfileModalOpen = false"
      @save="fetchData(idAcc)"
    />

    <!-- Edit Project Modal (Tabbed Navigation) -->
    <EditProjectModal
      :sheet="selectedSheetForEdit"
      :is-open="isEditProjectModalOpen"
      :can-delete="true"
      @close="isEditProjectModalOpen = false"
      @saved="handleProjectSaved"
      @request-delete="handleRequestDeleteFromModal"
    />

    <!-- Delete Confirmation Modal -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showDeleteConfirmModal && sheetToDelete"
        @click="!isDeletingSheet && (showDeleteConfirmModal = false)"
        class="fixed inset-0 z-[130] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <div
          @click.stop
          class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200"
        >
          <div class="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
            <Trash2 class="w-6 h-6" />
          </div>
          <h3 class="font-heading text-lg font-extrabold text-slate-900 mb-1.5">
            ยืนยันการลบโครงงาน
          </h3>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
            คุณต้องการลบโครงงาน "{{ sheetToDelete.sheet_name }}" และไฟล์ PDF ออกจากระบบอย่างถาวรใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
          </p>
          <div class="flex items-center justify-end gap-2.5">
            <button
              type="button"
              :disabled="isDeletingSheet"
              @click="showDeleteConfirmModal = false"
              class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              :disabled="isDeletingSheet"
              @click="confirmDeleteSheet"
              class="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>{{ isDeletingSheet ? 'กำลังลบ...' : 'ยืนยันการลบ' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Portrait Poster Cropper Modal (3:4) -->
    <BannerCropperModal
      v-if="showPosterCropperModal && rawCropDataUrl"
      :image-src="rawCropDataUrl"
      :output-width="900"
      :output-height="1200"
      @crop="onPosterCropped"
      @cancel="showPosterCropperModal = false"
    />

    <!-- Manage Collaborators Modal -->
    <ManageCollaboratorsModal
      :is-open="isCollabModalOpen"
      :sheet="selectedSheetForCollab"
      @close="isCollabModalOpen = false"
    />
  </div>
</template>
