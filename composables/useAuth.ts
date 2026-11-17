import { authService } from '~/services'
import type { Account, RegisterPayload } from '~/model'

export type { RegisterPayload }

const getStoredItem = (key: string): string | null => {
  if (!import.meta.client) return null
  return sessionStorage.getItem(key) || localStorage.getItem(key)
}

const setStoredItem = (key: string, value: string) => {
  if (!import.meta.client) return
  sessionStorage.setItem(key, value)
  localStorage.setItem(key, value)
}

const clearStoredAuth = () => {
  if (!import.meta.client) return
  const keys = ['idacc', 'role', 'name', 'profile_img']
  keys.forEach((k) => {
    sessionStorage.removeItem(k)
    localStorage.removeItem(k)
  })
}

const syncAccountToStorage = (acc: Account) => {
  if (!import.meta.client) return
  setStoredItem('idacc', acc.idacc)
  if (acc.role) setStoredItem('role', acc.role)
  const fullName = `${acc.name || ''} ${acc.surname || ''}`.trim()
  if (fullName) setStoredItem('name', fullName)
  if (acc.profile_img) {
    setStoredItem('profile_img', acc.profile_img)
  }
}

export function useAuth() {
  // Shared state across all components in Nuxt
  const currentUser = useState<Account | null>('auth_user', () => null)
  const isAuthenticated = useState<boolean>('auth_is_authenticated', () => false)
  const isLoading = useState<boolean>('auth_loading', () => false)
  const error = useState<string | null>('auth_error', () => null)

  const checkAuth = async (): Promise<Account | null> => {
    if (!import.meta.client) return null
    const idacc = getStoredItem('idacc')
    if (!idacc) {
      isAuthenticated.value = false
      currentUser.value = null
      return null
    }

    try {
      isLoading.value = true
      error.value = null
      const account = await authService.getAccountById(idacc)

      if (!account) {
        clearStoredAuth()
        currentUser.value = null
        isAuthenticated.value = false
        return null
      }

      currentUser.value = account
      isAuthenticated.value = true
      syncAccountToStorage(account)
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

    try {
      const acc = await authService.login(identifier, password)
      if (!acc) {
        error.value = 'ชื่อผู้ใช้/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง'
        return null
      }

      currentUser.value = acc
      isAuthenticated.value = true
      syncAccountToStorage(acc)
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
      await authService.register(payload)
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
      clearStoredAuth()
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
