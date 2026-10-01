import { ref } from 'vue'
import { supabase } from '~/composables/useSupabase'
import type { Professor, ProfessorSubject } from '~/types'

export function useProfessors() {
  const professors = ref<Professor[]>([])
  const currentProfessor = ref<Professor | null>(null)
  const currentSubjects = ref<ProfessorSubject[]>([])
  const loading = ref<boolean>(false)

  const fetchAllProfessors = async (): Promise<Professor[]> => {
    loading.value = true
    try {
      const { data, error } = await supabase
        .from('Professor')
        .select('*')
        .order('idprofessor')

      if (error) throw error
      professors.value = (data as Professor[]) || []
      return professors.value
    } catch (err) {
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchProfessorDetail = async (id: string | number) => {
    loading.value = true
    try {
      const { data: profData, error: profError } = await supabase
        .from('Professor')
        .select('*, Major(major_name)')
        .eq('idprofessor', id)
        .single()

      if (profError) throw profError

      const { data: subData } = await supabase
        .from('professor_subject')
        .select('Subject(*)')
        .eq('idprofessor', id)

      currentProfessor.value = profData as Professor | null
      currentSubjects.value = (subData as ProfessorSubject[]) || []
    } catch (err) {
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  return {
    professors,
    currentProfessor,
    currentSubjects,
    loading,
    fetchAllProfessors,
    fetchProfessorDetail
  }
}
