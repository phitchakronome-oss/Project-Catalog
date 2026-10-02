import { ref } from 'vue'
import { authService } from '~/services'
import type { Account, RegisterPayload } from '~/types'

export function useAuth() {
  const currentUser = ref<Account | null>(null)
  const isAuthenticated = ref<boolean>(false)
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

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
      const data = await authService.getAccountById(idacc)

      if (!data) {
        logout()
        return null
      }

      currentUser.value = data
      isAuthenticated.value = true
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
      const data = await authService.login(username, password)
      if (!data) {
        error.value = 'Username หรือ Password ไม่ถูกต้อง'
        return null
      }

      currentUser.value = data
      isAuthenticated.value = true

      if (import.meta.client) {
        sessionStorage.setItem('idacc', data.idacc)
        sessionStorage.setItem('role', data.role)
        if (data.profile_img) {
          sessionStorage.setItem('profile_img', data.profile_img)
        }
      }

      return data
    } catch (err: any) {
      error.value = err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ'
      console.error(err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  const register = async (payload: RegisterPayload): Promise<void> => {
    isLoading.value = true
    error.value = null
    try {
      await authService.register(payload)
    } catch (err: any) {
      error.value = err.message || 'Error registering account'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const updateProfile = async (
    idacc: string,
    data: { name: string; surname: string; profile_img?: string | null }
  ): Promise<void> => {
    isLoading.value = true
    error.value = null
    try {
      await authService.updateProfile(idacc, data)
      if (currentUser.value && currentUser.value.idacc === idacc) {
        currentUser.value.name = data.name
        currentUser.value.surname = data.surname
        if (data.profile_img !== undefined) {
          currentUser.value.profile_img = data.profile_img
        }
      }
    } catch (err: any) {
      error.value = err.message || 'Error updating profile'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const uploadAvatar = async (file: File, idacc: string): Promise<string> => {
    isLoading.value = true
    error.value = null
    try {
      const url = await authService.uploadAvatar(file, idacc)
      if (import.meta.client) {
        sessionStorage.setItem('profile_img', url)
      }
      return url
    } catch (err: any) {
      error.value = err.message || 'Error uploading avatar'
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
    updateProfile,
    uploadAvatar,
    logout
  }
}
