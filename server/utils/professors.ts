import type { Professor, Subject } from '~/model'
import { getMajorById } from '~/utils/academicConstants'
import { getDb } from './db'

const cleanText = (val?: string | null): string => {
  if (!val) return ''
  return val.replace(/\s+/g, ' ').trim()
}

const cleanEmail = (val?: string | null): string => {
  if (!val) return ''
  return val.trim().replace(/\.ac\.thh$/i, '.ac.th')
}

const sortProfessorIds = (a: Professor, b: Professor): number => {
  const idA = String(a.idprofessor || '')
  const idB = String(b.idprofessor || '')
  const numA = parseInt(idA.replace(/\D/g, ''), 10)
  const numB = parseInt(idB.replace(/\D/g, ''), 10)
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
    return numA - numB
  }
  return idA.localeCompare(idB)
}

export async function getAllProfessorsWithDetails(): Promise<Professor[]> {
  const db = getDb()
  const [profRes, profSubRes] = await Promise.all([
    db.from('Professor').select('*').order('idprofessor'),
    db.from('professor_subject').select('idprofessor, Subject(idsubject, subject_name, idyear)')
  ])

  if (profRes.error) {
    throw createError({ statusCode: 500, statusMessage: profRes.error.message })
  }

  const rawProfs = (profRes.data as any[]) || []
  const rawProfSubs = (profSubRes.data as any[]) || []

  const subByProfMap = new Map<string, Subject[]>()
  rawProfSubs.forEach((row) => {
    const pid = String(row.idprofessor || '')
    if (pid && row.Subject) {
      const list = subByProfMap.get(pid) || []
      if (!list.some((s) => String(s.idsubject) === String(row.Subject.idsubject))) {
        list.push(row.Subject)
      }
      subByProfMap.set(pid, list)
    }
  })

  const list: Professor[] = rawProfs
    .filter((p) => Boolean(p.idprofessor))
    .map((p) => {
      const pid = String(p.idprofessor)
      const idmajor = p.idmajor || 'M01'
      return {
        idprofessor: pid,
        name: cleanText(p.name),
        surname: cleanText(p.surname),
        Eng_name: cleanText(p.Eng_name),
        professor_email: cleanEmail(p.professor_email),
        idmajor,
        img_professor: p.img_professor || `/images/${pid}.jpg`,
        Major: getMajorById(idmajor),
        subjectsList: subByProfMap.get(pid) || []
      }
    })

  return list.sort(sortProfessorIds)
}

export async function syncProfessorSubjects(idprofessor: string, subjectIds: string[]): Promise<void> {
  const db = getDb()
  const { error: delErr } = await db
    .from('professor_subject')
    .delete()
    .eq('idprofessor', idprofessor)

  if (delErr) {
    throw createError({ statusCode: 500, statusMessage: `อัปเดตรายวิชาอาจารย์ไม่สำเร็จ: ${delErr.message}` })
  }

  const cleanIds = Array.from(new Set(subjectIds.map((s) => String(s).trim()).filter(Boolean)))
  if (cleanIds.length === 0) return

  const { data: maxRow } = await db
    .from('professor_subject')
    .select('idps')
    .order('idps', { ascending: false })
    .limit(1)
    .maybeSingle()

  let nextIdps = (Number(maxRow?.idps) || 0) + 1
  const rows = cleanIds.map((sid) => ({
    idps: nextIdps++,
    idprofessor,
    idsubject: sid
  }))

  const { error: insErr } = await db.from('professor_subject').insert(rows)
  if (insErr) {
    throw createError({ statusCode: 500, statusMessage: `บันทึกรายวิชาอาจารย์ไม่สำเร็จ: ${insErr.message}` })
  }
}
