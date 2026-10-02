import { ref } from 'vue'
import { sheetService } from '~/services'
import type { Sheet, UploadSheetPayload } from '~/types'

export function useSheets() {
  const sheets = ref<Sheet[]>([])
  const mySheets = ref<Sheet[]>([])
  const favSheets = ref<Sheet[]>([])
  const currentSheet = ref<Sheet | null>(null)
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const fetchRecommendedSheets = async (limit = 6): Promise<Sheet[]> => {
    loading.value = true
    error.value = null
    try {
      const data = await sheetService.getRecommended(limit)
      sheets.value = data
      return data
    } catch (err: any) {
      error.value = err.message || 'Error fetching recommended sheets'
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchUserSheets = async (idacc: string): Promise<Sheet[]> => {
    if (!idacc) return []
    loading.value = true
    error.value = null
    try {
      const data = await sheetService.getUserSheets(idacc)
      mySheets.value = data
      return data
    } catch (err: any) {
      error.value = err.message || 'Error fetching user sheets'
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchUserFavoriteSheets = async (idacc: string): Promise<Sheet[]> => {
    if (!idacc) return []
    loading.value = true
    error.value = null
    try {
      const data = await sheetService.getUserFavoriteSheets(idacc)
      favSheets.value = data
      return data
    } catch (err: any) {
      error.value = err.message || 'Error fetching favorite sheets'
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchSheetDetail = async (idsheet: string | number): Promise<Sheet | null> => {
    if (!idsheet) return null
    loading.value = true
    error.value = null
    try {
      const data = await sheetService.getById(idsheet)
      currentSheet.value = data
      return data
    } catch (err: any) {
      error.value = err.message || 'Error fetching sheet detail'
      console.error(err)
      return null
    } finally {
      loading.value = false
    }
  }

  const uploadAndCreateSheet = async (payload: UploadSheetPayload): Promise<void> => {
    loading.value = true
    error.value = null
    try {
      // 1. Upload file
      const { fileName, publicUrl } = await sheetService.uploadFile(payload.file)

      // 2. Insert Sheet row
      await sheetService.create({
        sheet_name: payload.sheet_name.trim(),
        description: payload.description?.trim() || null,
        file_path: fileName,
        file_url: publicUrl,
        idsubject: payload.idsubject,
        idprofessor: payload.idprofessor || null,
        idmajor: payload.idmajor,
        idacc: payload.idacc
      })
    } catch (err: any) {
      error.value = err.message || 'Error uploading sheet'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteSheet = async (idsheet: string | number, filePath?: string): Promise<void> => {
    loading.value = true
    error.value = null
    try {
      await sheetService.delete(idsheet, filePath)
    } catch (err: any) {
      error.value = err.message || 'Error deleting sheet'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    sheets,
    mySheets,
    favSheets,
    currentSheet,
    loading,
    error,
    fetchRecommendedSheets,
    fetchUserSheets,
    fetchUserFavoriteSheets,
    fetchSheetDetail,
    uploadAndCreateSheet,
    deleteSheet
  }
}
