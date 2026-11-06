import { supabase } from '~/composables/useSupabase'
import type { Account } from '~/model'

export interface RegisterPayload {
  username: string
  studentId?: string
  password: string
  fname: string
  lname: string
  idmajor: string | number
  idyear: string | number
}

export function useAuth() {
  // Shared state across all components in Nuxt
  const currentUser = useState<Account | null>('auth_user', () => null)
  const isAuthenticated = useState<boolean>('auth_is_authenticated', () => false)
  const isLoading = useState<boolean>('auth_loading', () => false)
  const error = useState<string | null>('auth_error', () => null)

  const checkAuth = async (): Promise<Account | null> => {
    if (!import.meta.client) return null
    const idacc = sessionStorage.getItem('idacc')
    if (!idacc) {
      isAuthenticated.value = false
      currentUser.value = null
      return null
    }

    try {
      isLoading.value = true
      error.value = null
      const { data, error: err } = await supabase
        .from('Account')
        .select('*, Major(major_name), Year(year)')
        .eq('idacc', idacc)
        .single()

      if (err || !data) {
        logout()
        return null
      }

      currentUser.value = data as unknown as Account
      isAuthenticated.value = true
      if (data.profile_img) {
        sessionStorage.setItem('profile_img', data.profile_img)
      }
      return currentUser.value
    } catch (err: any) {
      error.value = err.message || 'Error verifying auth'
      console.error('Error verifying auth:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  // เข้าสู่ระบบด้วย Username หรือ รหัสนักศึกษา (Student ID)
  const login = async (identifier: string, password: string): Promise<Account | null> => {
    isLoading.value = true
    error.value = null

    const cleanId = identifier.trim()
    const idNoHyphen = cleanId.replace(/-/g, '')
    const idWithHyphen = cleanId.includes('-')
      ? cleanId
      : (cleanId.length === 13 ? `${cleanId.slice(0, 12)}-${cleanId.slice(12)}` : cleanId)

    try {
      // 1. ลองค้นหาด้วยทั้ง auser และ student_id (กรณีตารางมีคอลัมน์ student_id)
      try {
        const { data: accountsWithStudentId, error: studentIdErr } = await supabase
          .from('Account')
          .select('idacc, role, name, surname, profile_img, auser')
          .or(`auser.eq.${cleanId},student_id.eq.${cleanId},student_id.eq.${idNoHyphen},student_id.eq.${idWithHyphen}`)
          .eq('apass', password)
          .limit(1)

        if (!studentIdErr && accountsWithStudentId && accountsWithStudentId.length > 0) {
          const acc = accountsWithStudentId[0] as unknown as Account
          currentUser.value = acc
          isAuthenticated.value = true

          if (import.meta.client) {
            sessionStorage.setItem('idacc', acc.idacc)
            sessionStorage.setItem('role', acc.role)
            if (acc.profile_img) {
              sessionStorage.setItem('profile_img', acc.profile_img)
            }
          }
          return acc
        }
      } catch {
        // ข้ามหากคอลัมน์ student_id ยังไม่ได้สร้างในฐานข้อมูล
      }

      // 2. ค้นหาด้วย auser (รองรับทั้งแบบมีขีดและไม่มีขีด)
      const { data: accountsByUser, error: userErr } = await supabase
        .from('Account')
        .select('idacc, role, name, surname, profile_img, auser')
        .or(`auser.eq.${cleanId},auser.eq.${idNoHyphen},auser.eq.${idWithHyphen}`)
        .eq('apass', password)
        .limit(1)

      if (!userErr && accountsByUser && accountsByUser.length > 0) {
        const acc = accountsByUser[0] as unknown as Account
        currentUser.value = acc
        isAuthenticated.value = true

        if (import.meta.client) {
          sessionStorage.setItem('idacc', acc.idacc)
          sessionStorage.setItem('role', acc.role)
          if (acc.profile_img) {
            sessionStorage.setItem('profile_img', acc.profile_img)
          }
        }
        return acc
      }

      error.value = 'ชื่อผู้ใช้/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง'
      return null
    } catch (err: any) {
      error.value = err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ'
      console.error(err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  const register = async (payload: RegisterPayload): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const baseData: any = {
        idacc: crypto.randomUUID(),
        auser: payload.username,
        apass: payload.password,
        name: payload.fname,
        surname: payload.lname,
        idmajor: payload.idmajor,
        idyear: payload.idyear,
        role: 'user'
      }

      if (payload.studentId) {
        // Try insert with student_id column if present in table
        const { error: errWithStudentId } = await supabase.from('Account').insert({
          ...baseData,
          student_id: payload.studentId
        })
        if (!errWithStudentId) {
          return true
        }
      }

      const { error: err } = await supabase.from('Account').insert(baseData)

      if (err) {
        error.value = err.message
        throw err
      }

      return true
    } catch (err: any) {
      error.value = err.message || 'Error registering account'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    if (import.meta.client) {
      sessionStorage.clear()
      currentUser.value = null
      isAuthenticated.value = false
      navigateTo('/login')
    }
  }

  return {
    currentUser,
    isAuthenticated,
    isLoading,
    error,
    checkAuth,
    login,
    register,
    logout
  }
}
