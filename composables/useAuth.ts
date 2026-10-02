import { supabase } from '~/composables/useSupabase'
import type { Account } from '~/types'

export interface RegisterPayload {
  username: string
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

  const login = async (username: string, password: string): Promise<Account | null> => {
    isLoading.value = true
    error.value = null
    try {
      const { data, error: err } = await supabase
        .from('Account')
        .select('idacc, role, name, surname, profile_img, auser')
        .eq('auser', username)
        .eq('apass', password)
        .single()

      if (err || !data) {
        error.value = 'Username หรือ Password ไม่ถูกต้อง'
        return null
      }

      const acc = data as unknown as Account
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
      const { error: err } = await supabase.from('Account').insert({
        idacc: crypto.randomUUID(),
        auser: payload.username,
        apass: payload.password,
        name: payload.fname,
        surname: payload.lname,
        idmajor: payload.idmajor,
        idyear: payload.idyear,
        role: 'user'
      })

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
