import { getDb } from './db'
import type { SafeAccount } from './auth'

export interface SheetAccessResult {
  sheet: { idsheet: string; idacc: string; sheet_name?: string }
  isOwner: boolean
  isAdmin: boolean
  isEditor: boolean
  isViewer: boolean
  canEdit: boolean
  canManageAccess: boolean
}

export async function getSheetAccess(
  idsheet: string,
  user: SafeAccount | null
): Promise<SheetAccessResult | null> {
  const db = getDb()
  const { data: sheet, error } = await db
    .from('Sheet')
    .select('idsheet, idacc, sheet_name')
    .eq('idsheet', idsheet)
    .maybeSingle()

  if (error || !sheet) return null

  const isOwner = Boolean(user && String(sheet.idacc) === String(user.idacc))
  const isAdmin = Boolean(user && user.role?.toLowerCase() === 'admin')

  let collabRole: 'editor' | 'viewer' | null = null
  if (user && !isOwner && !isAdmin) {
    const email = (user.email || '').trim().toLowerCase()
    const { data: collab } = await db
      .from('sheet_collaborators')
      .select('role')
      .eq('idsheet', idsheet)
      .or(email ? `idacc.eq.${user.idacc},email.eq.${email}` : `idacc.eq.${user.idacc}`)
      .limit(1)
      .maybeSingle()

    if (collab?.role === 'editor' || collab?.role === 'viewer') {
      collabRole = collab.role
    }
  }

  const isEditor = collabRole === 'editor'
  const isViewer = collabRole === 'viewer'

  return {
    sheet: sheet as { idsheet: string; idacc: string; sheet_name?: string },
    isOwner,
    isAdmin,
    isEditor,
    isViewer,
    canEdit: isOwner || isAdmin || isEditor,
    canManageAccess: isOwner || isAdmin
  }
}
