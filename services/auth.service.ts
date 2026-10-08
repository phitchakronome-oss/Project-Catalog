import { supabase } from '~/composables/useSupabase'
import type { Account, RegisterPayload } from '~/model'

export const authService = {
  async login(username: string, password: string): Promise<Account | null> {
    const { data, error } = await supabase
      .from('Account')
      .select('idacc, role, profile_img, auser, name, surname')
      .eq('auser', username)
      .eq('apass', password)
      .single()

    if (error || !data) return null
    return data as unknown as Account
  },

  async register(payload: RegisterPayload): Promise<void> {
    const { error } = await supabase.from('Account').insert({
      idacc: crypto.randomUUID(),
      auser: payload.username,
      apass: payload.password,
      name: payload.fname,
      surname: payload.lname,
      idmajor: payload.idmajor,
      idyear: payload.idyear,
      role: payload.role || 'user'
    })

    if (error) throw error
  },

  async getAccountById(idacc: string): Promise<Account | null> {
    const { data, error } = await supabase
      .from('Account')
      .select(`
        idacc,
        auser,
        name,
        surname,
        profile_img,
        role,
        Major(major_name),
        Year(year)
      `)
      .eq('idacc', idacc)
      .single()

    if (error || !data) return null
    return data as unknown as Account
  },

  async uploadAvatar(file: File, idacc: string): Promise<string> {
    const fileExt = file.name.split('.').pop()
    const fileName = `${idacc}_${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('profile')
      .upload(fileName, file, { upsert: true })

    if (uploadError) {
      throw new Error(`อัปโหลดรูปไม่สำเร็จ: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('profile')
      .getPublicUrl(fileName)

    return urlData.publicUrl
  },

  async updateProfile(
    idacc: string,
    data: { name: string; surname: string; profile_img?: string | null }
  ): Promise<void> {
    const { error } = await supabase
      .from('Account')
      .update(data)
      .eq('idacc', idacc)

    if (error) throw error
  },

  async getAllUsersForAdmin(): Promise<Account[]> {
    const { data, error } = await supabase
      .from('Account')
      .select('*, Sheet(count)')
      .order('role', { ascending: true })

    if (error) throw error
    return (data as unknown as Account[]) || []
  },

  async updateUserRole(idacc: string, role: string): Promise<void> {
    const { error } = await supabase
      .from('Account')
      .update({ role })
      .eq('idacc', idacc)

    if (error) throw error
  }
}
