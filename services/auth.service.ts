import type { Account } from '~/model'
import { uploadViaSignedUrl } from './upload.helper'

export const authService = {
  async getAccountById(_idacc: string): Promise<Account | null> {
    const res = await $fetch<{ user: Account | null }>('/api/auth/me')
    return res?.user ?? null
  },

  async uploadAvatar(file: File, _idacc: string): Promise<string> {
    const { publicUrl } = await uploadViaSignedUrl(file, 'avatar')
    return publicUrl
  },

  async updateProfile(
    _idacc: string,
    data: {
      name: string
      surname: string
      student_id?: string
      profile_img?: string | null
      idmajor?: string | number
      idyear?: string | number
    }
  ): Promise<void> {
    await $fetch('/api/profile', {
      method: 'PATCH',
      body: data
    })
  },

  async getAllUsersForAdmin(): Promise<Account[]> {
    return await $fetch<Account[]>('/api/admin/users')
  },

  async updateUserRole(idacc: string, role: string): Promise<void> {
    await $fetch(`/api/admin/users/${encodeURIComponent(idacc)}/role`, {
      method: 'PATCH',
      body: { role }
    })
  }
}
