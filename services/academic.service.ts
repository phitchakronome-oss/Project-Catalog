import { ACADEMIC_YEARS, FACULTY_MAJORS } from '~/utils/academicConstants'
import { professorService } from './professor.service'
import type { Major, Year, Subject } from '~/model'

export const academicService = {
  async getAll(): Promise<{ majors: Major[]; years: Year[]; subjects: Subject[] }> {
    const res = await $fetch<{ majors: Major[]; years: Year[]; subjects: Subject[] }>('/api/academic')
    return {
      majors: FACULTY_MAJORS,
      years: ACADEMIC_YEARS,
      subjects: res.subjects || []
    }
  },

  async getMajors(): Promise<Major[]> {
    return FACULTY_MAJORS
  },

  async getYears(): Promise<Year[]> {
    return ACADEMIC_YEARS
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
