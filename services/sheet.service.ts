import { supabase } from '~/composables/useSupabase'
import type { Sheet } from '~/model'

const BUCKET = 'sheets'

export const sheetService = {
  async getRecommended(limit: number = 24): Promise<Sheet[]> {
    return await $fetch<Sheet[]>('/api/sheets', { query: { limit } })
  },

  async getUserSheets(idacc: string): Promise<Sheet[]> {
    return await $fetch<Sheet[]>('/api/sheets', { query: { owner: idacc } })
  },

  async getUserFavoriteSheets(idacc: string): Promise<Sheet[]> {
    return await $fetch<Sheet[]>('/api/sheets', { query: { favoritesOf: idacc } })
  },

  async getById(idsheet: string | number): Promise<Sheet | null> {
    return await $fetch<Sheet>(`/api/sheets/${encodeURIComponent(String(idsheet))}`)
  },

  async getAllForAdmin(): Promise<Sheet[]> {
    return await $fetch<Sheet[]>('/api/sheets')
  },

  async uploadFile(file: File): Promise<{ fileName: string; publicUrl: string }> {
    const { uploadViaSignedUrl } = await import('./upload.helper')
    const { path, publicUrl } = await uploadViaSignedUrl(file, 'sheet')
    return {
      fileName: path,
      publicUrl
    }
  },

  async uploadBanner(file: File): Promise<string> {
    const { uploadViaSignedUrl } = await import('./upload.helper')
    const { publicUrl } = await uploadViaSignedUrl(file, 'banner')
    return publicUrl
  },

  async create(payload: {
    sheet_name: string
    description?: string | null
    file_path: string
    file_url: string
    sheet_cover?: string | null
    idsubject?: string | number | null
    idprofessor?: string | number | null
    idmajor: string | number | undefined
    idacc?: string
  }): Promise<void> {
    await $fetch('/api/sheets', {
      method: 'POST',
      body: payload
    })
  },

  async delete(idsheet: string | number, _filePath?: string): Promise<void> {
    await $fetch(`/api/sheets/${encodeURIComponent(String(idsheet))}`, {
      method: 'DELETE'
    })
  },

  async update(idsheet: string | number, updates: Record<string, any>): Promise<void> {
    const { error } = await supabase
      .from('Sheet')
      .update(updates)
      .eq('idsheet', idsheet)

    if (error) throw error
  },

  async getFavoriteStatus(idsheet: string | number, idacc?: string | null): Promise<{ count: number; isFavorited: boolean }> {
    const { data, error } = await supabase
      .from('favsheet')
      .select('idacc')
      .eq('idsheet', idsheet)

    if (error) throw error
    const rows = data || []
    return {
      count: rows.length,
      isFavorited: idacc ? rows.some((r: any) => String(r.idacc) === String(idacc)) : false
    }
  },

  async toggleFavorite(idsheet: string | number, _idacc: string): Promise<{ isFavorited: boolean; count: number }> {
    return await $fetch<{ isFavorited: boolean; count: number }>(
      `/api/sheets/${encodeURIComponent(String(idsheet))}/favorite`,
      { method: 'POST' }
    )
  }
}
