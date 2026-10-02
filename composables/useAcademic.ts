import { ref } from 'vue'
import { academicService } from '~/services'
import type { Major, Year, Subject } from '~/types'

export function useAcademic() {
  const majors = ref<Major[]>([])
  const years = ref<Year[]>([])
  const subjects = ref<Subject[]>([])
  const subjectProfessors = ref<{ id: string | number; name: string }[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const fetchMajorsAndYears = async () => {
    loading.value = true
    error.value = null
    try {
      const [majorsData, yearsData] = await Promise.all([
        academicService.getMajors(),
        academicService.getYears()
      ])
      majors.value = majorsData
      years.value = yearsData
      return { majors: majorsData, years: yearsData }
    } catch (err: any) {
      error.value = err.message || 'Error fetching majors and years'
      console.error(err)
      return { majors: [], years: [] }
    } finally {
      loading.value = false
    }
  }

  const fetchSubjects = async () => {
    loading.value = true
    error.value = null
    try {
      const data = await academicService.getSubjects()
      subjects.value = data
      return data
    } catch (err: any) {
      error.value = err.message || 'Error fetching subjects'
      console.error(err)
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchProfessorsBySubject = async (idsubject: string | number) => {
    if (!idsubject) {
      subjectProfessors.value = []
      return []
    }

    try {
      const data = await academicService.getProfessorsBySubject(idsubject)
      subjectProfessors.value = data
      return data
    } catch (err: any) {
      console.error('Error fetching professors for subject:', err)
      return []
    }
  }

  return {
    majors,
    years,
    subjects,
    subjectProfessors,
    loading,
    error,
    fetchMajorsAndYears,
    fetchSubjects,
    fetchProfessorsBySubject
  }
}
