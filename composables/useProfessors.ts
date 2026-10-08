import { ref } from 'vue'
import { professorService } from '~/services'
import type { Professor, ProfessorSubject } from '~/model'

export function useProfessors() {
  const professors = ref<Professor[]>([])
  const currentProfessor = ref<Professor | null>(null)
  const currentSubjects = ref<ProfessorSubject[]>([])
  const otherProfessors = ref<Professor[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const fetchAllProfessors = async (): Promise<Professor[]> => {
    loading.value = true
    error.value = null
    try {
      const data = await professorService.getAll()
      professors.value = data
      return data
    } catch (err: any) {
      error.value = err.message || 'Error fetching professors'
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchProfessorDetail = async (id: string | number) => {
    if (!id) return
    loading.value = true
    error.value = null
    try {
      const [profData, subData, others] = await Promise.all([
        professorService.getById(id),
        professorService.getSubjectsByProfessor(id),
        professorService.getOtherProfessors(id, 10)
      ])

      currentProfessor.value = profData
      currentSubjects.value = subData
      otherProfessors.value = others
    } catch (err: any) {
      error.value = err.message || 'Error fetching professor detail'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  return {
    professors,
    currentProfessor,
    currentSubjects,
    otherProfessors,
    loading,
    error,
    fetchAllProfessors,
    fetchProfessorDetail
  }
}
