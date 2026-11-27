import type { Account, RegisterPayload } from '~/model'

export type { RegisterPayload }
export type OtpPurpose = 'register' | 'verify_email' | 'reset_password'

const extractErrorMessage = (err: any, fallback: string): string => {
  return err?.data?.statusMessage || err?.statusMessage || err?.message || fallback
}

export function useAuth() {
  const currentUser = useState<Account | null>('auth_user', () => null)
  const isAuthenticated = computed(() => Boolean(currentUser.value))
  const isVerified = computed(() => Boolean(currentUser.value?.emailVerified))
  const isAdmin = computed(() => Boolean(currentUser.value?.emailVerified && currentUser.value?.role?.toLowerCase() === 'admin'))
  const isProfessor = computed(() => Boolean(currentUser.value?.emailVerified && currentUser.value?.role?.toLowerCase() === 'professor'))
  const isLoading = useState<boolean>('auth_loading', () => false)
  const error = useState<string | null>('auth_error', () => null)

  const checkAuth = async (): Promise<Account | null> => {
    try {
      isLoading.value = true
      error.value = null
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const res = await $fetch<{ user: Account | null }>('/api/auth/me', { headers })
      currentUser.value = res?.user ?? null
      return currentUser.value
    } catch (err: any) {
      currentUser.value = null
      error.value = extractErrorMessage(err, 'ไม่สามารถตรวจสอบสถานะเข้าสู่ระบบได้')
      return null
    } finally {
      isLoading.value = false
    }
  }

  const login = async (identifier: string, password: string): Promise<Account | null> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await $fetch<{ ok: boolean; user: Account | null }>('/api/auth/login', {
        method: 'POST',
        body: { identifier, password }
      })
      currentUser.value = res.user
      return res.user
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'อีเมล/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง')
      throw new Error(error.value)
    } finally {
      isLoading.value = false
    }
  }

  const sendOtp = async (email: string, purpose: OtpPurpose): Promise<{ ok: boolean; resendIn: number }> => {
    isLoading.value = true
    error.value = null
    try {
      return await $fetch<{ ok: boolean; resendIn: number }>('/api/auth/otp/send', {
        method: 'POST',
        body: { email, purpose }
      })
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'ไม่สามารถส่งรหัสยืนยันได้')
      throw new Error(error.value)
    } finally {
      isLoading.value = false
    }
  }

  const verifyOtp = async (
    email: string,
    purpose: OtpPurpose,
    code: string
  ): Promise<{ ok: boolean; user?: Account | null }> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await $fetch<{ ok: boolean; user?: Account | null }>('/api/auth/otp/verify', {
        method: 'POST',
        body: { email, purpose, code }
      })
      if (purpose === 'verify_email' && res.user) {
        currentUser.value = res.user
      }
      return res
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'รหัสยืนยันไม่ถูกต้อง')
      throw new Error(error.value)
    } finally {
      isLoading.value = false
    }
  }

  const register = async (payload: RegisterPayload): Promise<Account | null> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await $fetch<{ ok: boolean; user: Account | null }>('/api/auth/register', {
        method: 'POST',
        body: payload
      })
      currentUser.value = res.user
      return res.user
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'เกิดข้อผิดพลาดในการสมัครสมาชิก')
      throw new Error(error.value)
    } finally {
      isLoading.value = false
    }
  }

  const resetPassword = async (password: string): Promise<Account | null> => {
    isLoading.value = true
    error.value = null
    try {
      const res = await $fetch<{ ok: boolean; user: Account | null }>('/api/auth/password/reset', {
        method: 'POST',
        body: { password }
      })
      currentUser.value = res.user
      return res.user
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'ไม่สามารถตั้งรหัสผ่านใหม่ได้')
      throw new Error(error.value)
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Ignore logout network error
    }
    currentUser.value = null
    if (import.meta.client) {
      ['idacc', 'role', 'name', 'profile_img'].forEach((k) => {
        sessionStorage.removeItem(k)
        localStorage.removeItem(k)
      })
      await navigateTo('/login')
    }
  }

  return {
    currentUser,
    isAuthenticated,
    isVerified,
    isAdmin,
    isProfessor,
    isLoading,
    error,
    checkAuth,
    login,
    sendOtp,
    verifyOtp,
    register,
    resetPassword,
    logout
  }
}
