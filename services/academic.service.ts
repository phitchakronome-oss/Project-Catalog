import { supabase } from '~/composables/useSupabase'
import type { Major, Year, Subject } from '~/types'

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
    const { data, error } = await supabase
      .from('professor_subject')
      .select('idprofessor, Professor(name, surname)')
      .eq('idsubject', idsubject)

    if (error) throw error

    return (
      data?.map((p: any) => ({
        id: p.idprofessor,
        name: p.Professor ? `${p.Professor.name} ${p.Professor.surname}` : 'ไม่ระบุชื่อ'
      })) || []
    )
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
