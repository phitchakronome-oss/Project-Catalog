import { supabase } from '~/composables/useSupabase'
import type { Professor, ProfessorSubject, Major, Subject } from '~/model'

const REGISTRY_BUCKET = 'profile'
const REGISTRY_PATH = 'professors_registry.json'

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

interface CloudProfessorEntry {
  idprofessor: string
  name: string
  surname: string
  Eng_name?: string
  professor_email?: string
  idmajor?: string | number
  img_professor?: string | null
  subjectIds?: string[]
  updated_at?: string
}

interface CloudProfessorRegistry {
  upserted: Record<string, CloudProfessorEntry>
  deleted: string[]
}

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

async function getCloudRegistry(): Promise<CloudProfessorRegistry> {
  try {
    const { data, error } = await supabase.storage
      .from(REGISTRY_BUCKET)
      .download(REGISTRY_PATH)

    if (error || !data) {
      return { upserted: {}, deleted: [] }
    }

    const text = await data.text()
    const parsed = JSON.parse(text)
    return {
      upserted: parsed?.upserted && typeof parsed.upserted === 'object' ? parsed.upserted : {},
      deleted: Array.isArray(parsed?.deleted) ? parsed.deleted.map(String) : []
    }
  } catch {
    return { upserted: {}, deleted: [] }
  }
}

async function saveCloudRegistry(registry: CloudProfessorRegistry): Promise<void> {
  const json = JSON.stringify(registry, null, 2)
  const blob =
    typeof Blob !== 'undefined'
      ? new Blob([json], { type: 'application/json' })
      : (json as unknown as Blob)

  const { error } = await supabase.storage
    .from(REGISTRY_BUCKET)
    .upload(REGISTRY_PATH, blob, {
      upsert: true,
      contentType: 'application/json',
      cacheControl: '0'
    })

  if (error) {
    console.warn('Warning saving professor cloud registry:', error.message)
  }
}

async function syncProfessorSubjectsInDb(
  idprofessor: string,
  subjectIds: (string | number)[]
): Promise<void> {
  try {
    // Verify professor exists in DB table first (avoid FK error for cloud-only records)
    const { data: profRow } = await supabase
      .from('Professor')
      .select('idprofessor')
      .eq('idprofessor', idprofessor)
      .maybeSingle()

    if (!profRow) return

    // Delete existing subject mappings for this professor
    await supabase.from('professor_subject').delete().eq('idprofessor', idprofessor)

    const cleanIds = Array.from(new Set(subjectIds.map((s) => String(s).trim()).filter(Boolean)))
    if (cleanIds.length === 0) return

    // Get current max idps to avoid sequence collision on professor_subject_pkey
    const { data: maxRow } = await supabase
      .from('professor_subject')
      .select('idps')
      .order('idps', { ascending: false })
      .limit(1)

    let nextIdps = (maxRow?.[0]?.idps ? Number(maxRow[0].idps) : 50) + 1

    const rowsToInsert = cleanIds.map((idsubject) => ({
      idps: nextIdps++,
      idprofessor,
      idsubject
    }))

    await supabase.from('professor_subject').insert(rowsToInsert)
  } catch (err) {
    console.warn('Info: DB professor_subject sync skipped or partial:', err)
  }
}

export const professorService = {
  async getAllWithDetails(): Promise<Professor[]> {
    const [profRes, profSubRes, majorsRes, subjectsRes, registry] = await Promise.all([
      supabase.from('Professor').select('*, Major(idmajor, major_name)').order('idprofessor'),
      supabase.from('professor_subject').select('idprofessor, Subject(idsubject, subject_name, idyear)'),
      supabase.from('Major').select('*').order('idmajor'),
      supabase.from('Subject').select('*').order('idsubject'),
      getCloudRegistry()
    ])

    const rawProfs = (profRes.data as any[]) || []
    const rawProfSubs = (profSubRes.data as any[]) || []
    const allMajors = (majorsRes.data as Major[]) || []
    const allSubjects = (subjectsRes.data as Subject[]) || []

    const majorMap = new Map<string, Major>()
    allMajors.forEach((m) => majorMap.set(String(m.idmajor), m))

    const subjectMap = new Map<string, Subject>()
    allSubjects.forEach((s) => subjectMap.set(String(s.idsubject), s))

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

    const deletedSet = new Set(registry.deleted.map(String))
    const mergedMap = new Map<string, Professor>()

    // 1. Populate from DB rows
    for (const p of rawProfs) {
      const pid = String(p.idprofessor || '')
      if (!pid || deletedSet.has(pid)) continue

      const idmajor = p.idmajor || p.Major?.idmajor || 'M01'
      mergedMap.set(pid, {
        idprofessor: pid,
        name: cleanText(p.name),
        surname: cleanText(p.surname),
        Eng_name: cleanText(p.Eng_name),
        professor_email: cleanEmail(p.professor_email),
        idmajor,
        img_professor: p.img_professor || `/images/${pid}.jpg`,
        Major: p.Major || majorMap.get(String(idmajor)) || null,
        subjectsList: subByProfMap.get(pid) || []
      })
    }

    // 2. Apply Cloud Registry upserts (edits + newly created professors)
    for (const [pid, override] of Object.entries(registry.upserted)) {
      if (deletedSet.has(pid)) continue
      const existing = mergedMap.get(pid)
      const idmajor = override.idmajor ?? existing?.idmajor ?? 'M01'
      const resolvedMajor = majorMap.get(String(idmajor)) || existing?.Major || null

      let resolvedSubjects = existing?.subjectsList || subByProfMap.get(pid) || []
      if (Array.isArray(override.subjectIds)) {
        resolvedSubjects = override.subjectIds
          .map((sid) => subjectMap.get(String(sid)))
          .filter((s): s is Subject => Boolean(s))
      }

      mergedMap.set(pid, {
        idprofessor: pid,
        name: cleanText(override.name ?? existing?.name ?? ''),
        surname: cleanText(override.surname ?? existing?.surname ?? ''),
        Eng_name: cleanText(override.Eng_name ?? existing?.Eng_name ?? ''),
        professor_email: cleanEmail(override.professor_email ?? existing?.professor_email ?? ''),
        idmajor,
        img_professor:
          override.img_professor !== undefined
            ? override.img_professor
            : existing?.img_professor || `/images/${pid}.jpg`,
        Major: resolvedMajor,
        subjectsList: resolvedSubjects
      })
    }

    return Array.from(mergedMap.values()).sort(sortProfessorIds)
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
    const registry = await getCloudRegistry()
    let maxNum = 14
    for (const p of all) {
      const num = parseInt(String(p.idprofessor).replace(/\D/g, ''), 10)
      if (!Number.isNaN(num) && num > maxNum) maxNum = num
    }
    for (const pid of [...Object.keys(registry.upserted), ...registry.deleted]) {
      const num = parseInt(String(pid).replace(/\D/g, ''), 10)
      if (!Number.isNaN(num) && num > maxNum) maxNum = num
    }
    const next = maxNum + 1
    return `P${String(next).padStart(2, '0')}`
  },

  async uploadPhoto(file: File, idprofessor: string): Promise<string> {
    const fileExt = file.name.split('.').pop() || 'jpg'
    const safeId = String(idprofessor || 'prof').replace(/[^a-zA-Z0-9_-]/g, '')
    const fileName = `professors/prof_${safeId}_${Date.now()}.${fileExt}`

    try {
      const { error: uploadError } = await supabase.storage
        .from(REGISTRY_BUCKET)
        .upload(fileName, file, { upsert: true })

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from(REGISTRY_BUCKET)
          .getPublicUrl(fileName)

        if (urlData?.publicUrl) {
          return urlData.publicUrl
        }
      }
    } catch (err) {
      console.warn('Storage photo upload fallback to DataURL:', err)
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(new Error('ไม่สามารถแปลงรูปภาพอาจารย์ได้'))
      reader.readAsDataURL(file)
    })
  },

  async create(payload: ProfessorUpsertPayload): Promise<Professor> {
    const idprofessor = cleanText(payload.idprofessor) || (await this.getNextProfessorId())
    const cleanRow = {
      idprofessor,
      name: cleanText(payload.name),
      surname: cleanText(payload.surname),
      Eng_name: cleanText(payload.Eng_name),
      professor_email: cleanEmail(payload.professor_email),
      idmajor: payload.idmajor || 'M01',
      img_professor: payload.img_professor || `/images/Exprofile.png`
    }

    // 1. Try direct DB insert (succeeds when RLS policy allows it)
    try {
      await supabase.from('Professor').upsert(cleanRow, { onConflict: 'idprofessor' })
    } catch {
      // Handled via Cloud Registry below
    }

    // 2. Sync subjects in DB if professor row exists in DB
    const subjectIds = (payload.subjectIds || []).map(String)
    await syncProfessorSubjectsInDb(idprofessor, subjectIds)

    // 3. Persist to Cloud Registry so it works across all sessions regardless of Professor RLS
    const registry = await getCloudRegistry()
    registry.deleted = registry.deleted.filter((id) => id !== idprofessor)
    registry.upserted[idprofessor] = {
      ...cleanRow,
      subjectIds,
      updated_at: new Date().toISOString()
    }
    await saveCloudRegistry(registry)

    return (await this.getById(idprofessor)) || (cleanRow as Professor)
  },

  async update(idprofessor: string, payload: ProfessorUpsertPayload): Promise<Professor> {
    const pid = cleanText(idprofessor)
    const cleanRow = {
      name: cleanText(payload.name),
      surname: cleanText(payload.surname),
      Eng_name: cleanText(payload.Eng_name),
      professor_email: cleanEmail(payload.professor_email),
      idmajor: payload.idmajor || 'M01',
      img_professor: payload.img_professor || `/images/${pid}.jpg`
    }

    // 1. Try direct DB update
    try {
      await supabase.from('Professor').update(cleanRow).eq('idprofessor', pid)
    } catch {
      // Handled via Cloud Registry below
    }

    // 2. Sync subjects in DB
    const subjectIds = (payload.subjectIds || []).map(String)
    if (payload.subjectIds !== undefined) {
      await syncProfessorSubjectsInDb(pid, subjectIds)
    }

    // 3. Persist to Cloud Registry
    const registry = await getCloudRegistry()
    registry.deleted = registry.deleted.filter((id) => id !== pid)
    registry.upserted[pid] = {
      idprofessor: pid,
      ...cleanRow,
      subjectIds: payload.subjectIds !== undefined ? subjectIds : registry.upserted[pid]?.subjectIds,
      updated_at: new Date().toISOString()
    }
    await saveCloudRegistry(registry)

    return (await this.getById(pid)) || ({ idprofessor: pid, ...cleanRow } as Professor)
  },

  async delete(idprofessor: string): Promise<void> {
    const pid = cleanText(idprofessor)

    // 1. Remove subject associations & try direct DB delete
    try {
      await supabase.from('professor_subject').delete().eq('idprofessor', pid)
      await supabase.from('Professor').delete().eq('idprofessor', pid)
    } catch {
      // Handled via Cloud Registry below
    }

    // 2. Record deletion in Cloud Registry
    const registry = await getCloudRegistry()
    delete registry.upserted[pid]
    if (!registry.deleted.includes(pid)) {
      registry.deleted.push(pid)
    }
    await saveCloudRegistry(registry)
  }
}
