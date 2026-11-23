import type { Professor, ProfessorSubject } from '~/model'

export interface ProfessorUpsertPayload {
  idprofessor?: string
  name: string
  surname: string
  Eng_name?: string
  professor_email?: string
  idmajor?: string | number
  img_professor?: string | null
  subjectIds?: (string | number)[]
}

const cleanText = (val?: string | null): string => {
  if (!val) return ''
  return val.replace(/\s+/g, ' ').trim()
}

export const professorService = {
  async getAllWithDetails(): Promise<Professor[]> {
    return await $fetch<Professor[]>('/api/professors')
  },

  async getAll(): Promise<Professor[]> {
    return this.getAllWithDetails()
  },

  async getById(id: string | number): Promise<Professor | null> {
    const all = await this.getAllWithDetails()
    return all.find((p) => String(p.idprofessor) === String(id)) || null
  },

  async getSubjectsByProfessor(id: string | number): Promise<ProfessorSubject[]> {
    const prof = await this.getById(id)
    if (!prof || !prof.subjectsList) return []
    return prof.subjectsList.map((s) => ({
      idprofessor: prof.idprofessor,
      idsubject: s.idsubject,
      Subject: s
    }))
  },

  async getOtherProfessors(excludeId: string | number, limit: number = 10): Promise<Professor[]> {
    const all = await this.getAllWithDetails()
    return all
      .filter((p) => String(p.idprofessor) !== String(excludeId))
      .slice(0, limit)
  },

  async getNextProfessorId(): Promise<string> {
    const all = await this.getAllWithDetails()
    let maxNum = 14
    for (const p of all) {
      const num = parseInt(String(p.idprofessor).replace(/\D/g, ''), 10)
      if (!Number.isNaN(num) && num > maxNum) maxNum = num
    }
    const next = maxNum + 1
    return `P${String(next).padStart(2, '0')}`
  },

  async uploadPhoto(file: File, _idprofessor: string): Promise<string> {
    const { uploadViaSignedUrl } = await import('./upload.helper')
    const { publicUrl } = await uploadViaSignedUrl(file, 'professor')
    return publicUrl
  },

  async create(payload: ProfessorUpsertPayload): Promise<Professor> {
    const res = await $fetch<{ ok: boolean; professor: Professor }>('/api/admin/professors', {
      method: 'POST',
      body: payload
    })
    return res.professor
  },

  async update(idprofessor: string, payload: ProfessorUpsertPayload): Promise<Professor> {
    const pid = cleanText(idprofessor)
    const res = await $fetch<{ ok: boolean; professor: Professor }>(
      `/api/admin/professors/${encodeURIComponent(pid)}`,
      {
        method: 'PATCH',
        body: payload
      }
    )
    return res.professor
  },

  async delete(idprofessor: string): Promise<void> {
    const pid = cleanText(idprofessor)
    await $fetch(`/api/admin/professors/${encodeURIComponent(pid)}`, {
      method: 'DELETE'
    })
  }
}
