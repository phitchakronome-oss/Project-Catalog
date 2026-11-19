import { supabase } from '~/composables/useSupabase'
import type { Sheet } from '~/model'

const BUCKET = 'sheets'

export const sheetService = {
  async getRecommended(limit: number = 24): Promise<Sheet[]> {
    const { data, error } = await supabase
      .from('Sheet')
      .select('*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name)')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return (data as unknown as Sheet[]) || []
  },

  async getUserSheets(idacc: string): Promise<Sheet[]> {
    const { data, error } = await supabase
      .from('Sheet')
      .select('*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name)')
      .eq('idacc', idacc)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as Sheet[]) || []
  },

  async getUserFavoriteSheets(idacc: string): Promise<Sheet[]> {
    const { data, error } = await supabase
      .from('favsheet')
      .select('Sheet(*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name))')
      .eq('idacc', idacc)

    if (error) throw error

    return (
      (data?.map((f: any) => f.Sheet).filter(Boolean) as Sheet[]) || []
    )
  },

  async getById(idsheet: string | number): Promise<Sheet | null> {
    const { data, error } = await supabase
      .from('Sheet')
      .select('*, Account(name, surname, idyear), Subject(subject_name, idyear), Professor(idprofessor, name, surname), Major(idmajor, major_name)')
      .eq('idsheet', idsheet)
      .single()

    if (error) throw error
    return data as unknown as Sheet
  },

  async getAllForAdmin(): Promise<Sheet[]> {
    const { data, error } = await supabase
      .from('Sheet')
      .select('*, Account(name, surname), Subject(subject_name), Professor(idprofessor, name, surname), Major(idmajor, major_name)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as Sheet[]) || []
  },

  async uploadFile(file: File): Promise<{ fileName: string; publicUrl: string }> {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`

    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .upload(fileName, file, { upsert: false })

    if (storageError) {
      throw new Error(`อัปโหลดไฟล์ไม่สำเร็จ: ${storageError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(fileName)

    return {
      fileName,
      publicUrl: urlData.publicUrl
    }
  },

  async uploadBanner(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop() || 'jpg'
    const fileName = `banners/banner_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`

    try {
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(fileName, file, { upsert: true })

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(fileName)

        if (urlData?.publicUrl) {
          return urlData.publicUrl
        }
      } else {
        console.warn('Banner storage upload warning, using DataURL fallback:', uploadError.message)
      }
    } catch (err: any) {
      console.warn('Banner storage exception, using DataURL fallback:', err?.message || err)
    }

    // Fallback: convert cropped 1200x630 banner to DataURL so saving sheet_cover always succeeds
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(new Error('ไม่สามารถแปลงภาพแบนเนอร์ได้'))
      reader.readAsDataURL(file)
    })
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
    idacc: string
  }): Promise<void> {
    const { error: dbError } = await supabase.from('Sheet').insert([payload])

    if (dbError) {
      // Rollback file upload if database insert fails
      await supabase.storage.from(BUCKET).remove([payload.file_path])
      throw new Error(`บันทึกข้อมูลไม่สำเร็จ: ${dbError.message}`)
    }
  },

  async delete(idsheet: string | number, filePath?: string): Promise<void> {
    // Delete relational records first
    await supabase.from('comment').delete().eq('idsheet', idsheet)
    await supabase.from('favsheet').delete().eq('idsheet', idsheet)
    await supabase.from('Favorite').delete().eq('idsheet', idsheet)

    const { error } = await supabase.from('Sheet').delete().eq('idsheet', idsheet)
    if (error) throw error

    if (filePath) {
      await supabase.storage.from(BUCKET).remove([filePath])
    }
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

  async toggleFavorite(idsheet: string | number, idacc: string): Promise<{ isFavorited: boolean; count: number }> {
    const { data: existing, error: checkErr } = await supabase
      .from('favsheet')
      .select('idacc')
      .eq('idsheet', idsheet)
      .eq('idacc', idacc)
      .limit(1)

    if (checkErr) throw checkErr

    if (existing && existing.length > 0) {
      const { error: delErr } = await supabase
        .from('favsheet')
        .delete()
        .eq('idsheet', idsheet)
        .eq('idacc', idacc)
      if (delErr) throw delErr
    } else {
      const { error: insErr } = await supabase
        .from('favsheet')
        .insert([{ idsheet, idacc }])
      if (insErr) throw insErr
    }

    const updated = await this.getFavoriteStatus(idsheet, idacc)
    return updated
  }
}
