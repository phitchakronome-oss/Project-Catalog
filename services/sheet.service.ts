import type { Sheet } from '~/model'

export const sheetService = {
  async getRecommended(limit: number = 24): Promise<Sheet[]> {
    return await $fetch<Sheet[]>('/api/sheets', { query: { limit } })
  },

  async searchSuggestions(q: string, limit: number = 5): Promise<Sheet[]> {
    return await $fetch<Sheet[]>('/api/sheets', { query: { q, limit } })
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
    idprofessor?: string | number | null
    idmajor: string | number | undefined
    idacc?: string
  }): Promise<void> {
    try {
      await $fetch('/api/sheets', {
        method: 'POST',
        body: payload
      })
    } catch (err: any) {
      const msg = err?.data?.statusMessage || err?.statusMessage || err?.message || 'ไม่สามารถบันทึกข้อมูลโครงงานได้'
      throw new Error(msg)
    }
  },

  async delete(idsheet: string | number, _filePath?: string): Promise<void> {
    await $fetch(`/api/sheets/${encodeURIComponent(String(idsheet))}`, {
      method: 'DELETE'
    })
  },

  async update(idsheet: string | number, updates: Record<string, any>): Promise<void> {
    await $fetch(`/api/sheets/${encodeURIComponent(String(idsheet))}`, {
      method: 'PATCH',
      body: updates
    })
  },

  async getFavoriteStatus(idsheet: string | number, _idacc?: string | null): Promise<{ count: number; isFavorited: boolean }> {
    return await $fetch<{ count: number; isFavorited: boolean }>(
      `/api/sheets/${encodeURIComponent(String(idsheet))}/favorite`
    )
  },

  async toggleFavorite(idsheet: string | number, _idacc: string): Promise<{ isFavorited: boolean; count: number }> {
    return await $fetch<{ isFavorited: boolean; count: number }>(
      `/api/sheets/${encodeURIComponent(String(idsheet))}/favorite`,
      { method: 'POST' }
    )
  }
}
