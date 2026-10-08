import { supabase } from '~/composables/useSupabase'
import type { Professor, ProfessorSubject } from '~/model'

export const professorService = {
  async getAll(): Promise<Professor[]> {
    const { data, error } = await supabase
      .from('Professor')
      .select('*')
      .order('idprofessor')

    if (error) throw error
    return (data as Professor[]) || []
  },

  async getById(id: string | number): Promise<Professor | null> {
    const { data, error } = await supabase
      .from('Professor')
      .select('*, Major(major_name)')
      .eq('idprofessor', id)
      .single()

    if (error) throw error
    return data as Professor | null
  },

  async getSubjectsByProfessor(id: string | number): Promise<ProfessorSubject[]> {
    const { data, error } = await supabase
      .from('professor_subject')
      .select('Subject(idsubject, subject_name, idyear)')
      .eq('idprofessor', id)

    if (error) throw error
    return (data as  unknown as ProfessorSubject[]) || []
  },

  async getOtherProfessors(excludeId: string | number, limit: number = 10): Promise<Professor[]> {
    const { data, error } = await supabase
      .from('Professor')
      .select('idprofessor, name, surname, img_professor')
      .neq('idprofessor', excludeId)
      .limit(limit)

    if (error) throw error
    return (data as Professor[]) || []
  }
}
