import { ref } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Sheet } from '~/types'

export function useSheets() {
  const sheets = ref<Sheet[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const fetchRecommendedSheets = async (limit = 6): Promise<Sheet[]> => {
    loading.value = true
    error.value = null
    try {
      const { data, error: err } = await supabase
        .from('Sheet')
        .select('created_at, file_url, sheet_cover, sheet_name')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (err) throw err
      sheets.value = (data as Sheet[]) || []
      return sheets.value
    } catch (err: any) {
      error.value = err.message || 'Error fetching sheets'
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchUserSheets = async (idacc: string): Promise<Sheet[]> => {
    loading.value = true
    try {
      const { data, error: err } = await supabase
        .from('Sheet')
        .select('created_at, file_url, sheet_cover, sheet_name')
        .eq('idacc', idacc)
        .order('created_at', { ascending: false })

      if (err) throw err
      return (data as Sheet[]) || []
    } catch (err) {
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  return {
    sheets,
    loading,
    error,
    fetchRecommendedSheets,
    fetchUserSheets
  }
}
