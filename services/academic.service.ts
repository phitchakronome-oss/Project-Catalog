import { supabase } from '~/composables/useSupabase'
import { professorService } from './professor.service'
import type { Major, Year, Subject } from '~/model'

export const academicService = {
  async getMajors(): Promise<Major[]> {
    const { data, error } = await supabase
      .from('Major')
      .select('*')
      .order('major_name')

    if (error) throw error
    return (data as Major[]) || []
  },

  async getYears(): Promise<Year[]> {
    const { data, error } = await supabase
      .from('Year')
      .select('*')
      .order('year')

    if (error) throw error
    return (data as Year[]) || []
  },

  async getSubjects(): Promise<Subject[]> {
    const { data, error } = await supabase
      .from('Subject')
      .select('*')
      .order('subject_name')

    if (error) throw error
    return (data as Subject[]) || []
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

    // Fallback to all faculty advisors if subject has no explicit mapping yet
    return allProfs.map((p) => ({
      id: p.idprofessor,
      name: `${p.name || ''} ${p.surname || ''}`.trim() || 'ไม่ระบุชื่อ'
    }))
  },

  async createSubject(subject_name: string): Promise<Subject> {
    const { data, error } = await supabase
      .from('Subject')
      .insert({ subject_name })
      .select()
      .single()

    if (error) throw error
    return data as Subject
  }
}
