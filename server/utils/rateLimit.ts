import { getDb } from './db'

/**
 * Checks whether `bucket` has reached `limit` hits within the last `windowSec` seconds.
 * Records the current hit only if under the limit (or always records when `recordAlways` is true).
 */
export async function checkAndHitRateLimit(
  bucket: string,
  limit: number,
  windowSec: number,
  options: { recordOnAllow?: boolean } = { recordOnAllow: true }
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const db = getDb()
  const sinceIso = new Date(Date.now() - windowSec * 1000).toISOString()

  const { data, error } = await db
    .from('auth_rate_events')
    .select('created_at')
    .eq('bucket', bucket)
    .gte('created_at', sinceIso)
    .order('created_at', { ascending: true })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: `Rate limit check failed: ${error.message}` })
  }

  const hits = data || []
  if (hits.length >= limit) {
    const oldestMs = new Date(hits[0].created_at).getTime()
    const retryAfterSec = Math.max(1, Math.ceil((oldestMs + windowSec * 1000 - Date.now()) / 1000))
    return { allowed: false, retryAfterSec }
  }

  if (options.recordOnAllow !== false) {
    await recordRateHit(bucket)
  }

  return { allowed: true, retryAfterSec: 0 }
}

export async function recordRateHit(bucket: string): Promise<void> {
  const db = getDb()
  const { error } = await db.from('auth_rate_events').insert({ bucket })
  if (error) {
    console.warn('[rateLimit] failed to record hit:', error.message)
  }
}

export async function clearRateBucket(bucket: string): Promise<void> {
  const db = getDb()
  await db.from('auth_rate_events').delete().eq('bucket', bucket)
}

export async function cleanupOldAuthRecords(): Promise<void> {
  const db = getDb()
  const cutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  await Promise.allSettled([
    db.from('auth_rate_events').delete().lt('created_at', cutoffIso),
    db.from('email_otps').delete().lt('created_at', cutoffIso)
  ])
}
