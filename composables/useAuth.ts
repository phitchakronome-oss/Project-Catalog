import { ref } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Account } from '~/types'

export function useAuth() {
  const currentUser = ref<Account | null>(null)
  const isAuthenticated = ref<boolean>(false)
  const isLoading = ref<boolean>(false)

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
      const { data, error } = await supabase
        .from('Account')
        .select('*, Major(major_name), Year(year)')
        .eq('idacc', idacc)
        .single()

      if (error || !data) {
        logout()
        return null
      }

      currentUser.value = data as unknown as Account
      isAuthenticated.value = true
      return currentUser.value
    } catch (err) {
      console.error('Error verifying auth:', err)
      return null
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
    checkAuth,
    logout
  }
}
