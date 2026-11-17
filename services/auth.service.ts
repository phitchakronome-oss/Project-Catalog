import { supabase } from '~/composables/useSupabase'
import type { Account, RegisterPayload } from '~/model'

const sanitizeFilterValue = (val: string): string => {
  return val.replace(/[,()"'\\]/g, '').trim()
}

export const authService = {
  async login(identifier: string, password: string): Promise<Account | null> {
    const cleanId = sanitizeFilterValue(identifier)
    if (!cleanId) return null
    const idNoHyphen = cleanId.replace(/-/g, '')
    const idWithHyphen = cleanId.includes('-')
      ? cleanId
      : (cleanId.length === 13 ? `${cleanId.slice(0, 12)}-${cleanId.slice(12)}` : cleanId)

    // 1. Try matching student_id and auser
    try {
      const { data, error } = await supabase
        .from('Account')
        .select('idacc, role, profile_img, auser, name, surname, student_id, idmajor, idyear')
        .or(`auser.eq.${cleanId},student_id.eq.${cleanId},student_id.eq.${idNoHyphen},student_id.eq.${idWithHyphen}`)
        .eq('apass', password)
        .limit(1)

      if (!error && data && data.length > 0) {
        return data[0] as unknown as Account
      }
    } catch {
      // Ignore if student_id column is missing
    }

    // 2. Fallback to auser
    const { data: userData, error: userError } = await supabase
      .from('Account')
      .select('idacc, role, profile_img, auser, name, surname, idmajor, idyear')
      .or(`auser.eq.${cleanId},auser.eq.${idNoHyphen},auser.eq.${idWithHyphen}`)
      .eq('apass', password)
      .limit(1)

    if (!userError && userData && userData.length > 0) {
      return userData[0] as unknown as Account
    }

    return null
  },

  async register(payload: RegisterPayload): Promise<void> {
    const baseData: any = {
      idacc: crypto.randomUUID(),
      auser: payload.username,
      apass: payload.password,
      name: payload.fname,
      surname: payload.lname,
      idmajor: payload.idmajor,
      idyear: payload.idyear,
      role: payload.role || 'user'
    }

    if (payload.studentId) {
      // Try insert with student_id column if present
      const { error: errWithStudentId } = await supabase.from('Account').insert({
        ...baseData,
        student_id: payload.studentId
      })
      if (!errWithStudentId) return
    }

    const { error } = await supabase.from('Account').insert(baseData)
    if (error) throw error
  },

  async getAccountById(idacc: string): Promise<Account | null> {
    try {
      const { data, error } = await supabase
        .from('Account')
        .select(`
          idacc,
          auser,
          name,
          surname,
          student_id,
          profile_img,
          role,
          idmajor,
          idyear,
          Major(major_name),
          Year(year)
        `)
        .eq('idacc', idacc)
        .single()

      if (error) {
        // Fallback without student_id in case column has not been added yet
        const fallback = await supabase
          .from('Account')
          .select(`
            idacc,
            auser,
            name,
            surname,
            profile_img,
            role,
            idmajor,
            idyear,
            Major(major_name),
            Year(year)
          `)
          .eq('idacc', idacc)
          .single()

        if (fallback.error || !fallback.data) return null
        return fallback.data as unknown as Account
      }

      return data as unknown as Account
    } catch {
      return null
    }
  },

  async uploadAvatar(file: File, idacc: string): Promise<string> {
    const fileExt = file.name.split('.').pop() || 'jpg'
    const fileName = `${idacc}_${Date.now()}.${fileExt}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('profile')
        .upload(fileName, file, { upsert: true })

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from('profile')
          .getPublicUrl(fileName)

        if (urlData?.publicUrl) {
          return urlData.publicUrl
        }
      } else {
        console.warn('Supabase Storage upload warning (e.g. bucket not found):', uploadError.message)
      }
    } catch (err: any) {
      console.warn('Supabase Storage exception, using Base64 fallback:', err?.message || err)
    }

    // Fallback: If bucket 'profile' does not exist yet or storage fails,
    // convert the cropped avatar (512x512) to a lightweight Base64 data URL so profile saving works seamlessly
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(new Error('ไม่สามารถแปลงรูปภาพได้'))
      reader.readAsDataURL(file)
    })
  },

  async updateProfile(
    idacc: string,
    data: {
      name: string
      surname: string
      student_id?: string
      profile_img?: string | null
      idmajor?: string | number
      idyear?: string | number
    }
  ): Promise<void> {
    const { error } = await supabase
      .from('Account')
      .update(data)
      .eq('idacc', idacc)

    if (error) {
      // If error occurred (e.g. column student_id doesn't exist), retry without student_id
      if ('student_id' in data) {
        const { student_id, ...rest } = data
        const retry = await supabase.from('Account').update(rest).eq('idacc', idacc)
        if (retry.error) throw retry.error
        return
      }
      throw error
    }
  },

  async getAllUsersForAdmin(): Promise<Account[]> {
    const { data, error } = await supabase
      .from('Account')
      .select('idacc, auser, name, surname, role, student_id, profile_img, idmajor, idyear, created_at, Sheet(count)')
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
