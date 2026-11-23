import { professorService } from './professor.service'
import type { Major, Year, Subject } from '~/model'

export const academicService = {
  async getAll(): Promise<{ majors: Major[]; years: Year[]; subjects: Subject[] }> {
    return await $fetch<{ majors: Major[]; years: Year[]; subjects: Subject[] }>('/api/academic')
  },

  async getMajors(): Promise<Major[]> {
    const { majors } = await this.getAll()
    return majors
  },

  async getYears(): Promise<Year[]> {
    const { years } = await this.getAll()
    return years
  },

  async getSubjects(): Promise<Subject[]> {
    const { subjects } = await this.getAll()
    return subjects
  },

  async getProfessorsBySubject(idsubject: string | number): Promise<{ id: string | number; name: string }[]> {
    const allProfs = await professorService.getAllWithDetails()
    const matched = allProfs.filter((p) =>
      (p.subjectsList || []).some((s) => String(s.idsubject) === String(idsubject))
    )

    if (matched.length > 0) {
      return matched.map((p) => ({
        id: p.idprofessor,
        name: `${p.name || ''} ${p.surname || ''}`.trim() || 'ไม่ระบุชื่อ'
      }))
    }

    return allProfs.map((p) => ({
      id: p.idprofessor,
      name: `${p.name || ''} ${p.surname || ''}`.trim() || 'ไม่ระบุชื่อ'
    }))
  },

  async createSubject(subject_name: string): Promise<Subject> {
    return await $fetch<Subject>('/api/admin/subjects', {
      method: 'POST',
      body: { subject_name }
    })
  }
}
