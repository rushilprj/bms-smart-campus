import { readFileSync, existsSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

export function readConfig() {
  const env = {}
  for (const name of ['.env', '.env.local']) {
    const path = new URL('../' + name, import.meta.url)
    if (existsSync(path)) Object.assign(env, parseEnv(readFileSync(path, 'utf8')))
  }
  const config = { ...env, ...process.env }
  const url = config.VITE_SUPABASE_URL?.trim()
  const key = config.VITE_SUPABASE_ANON_KEY?.trim()
  if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url || '')) {
    throw new Error('Check the Supabase project URL in .env.local.')
  }
  if (!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key || '')) {
    throw new Error('Use the public Supabase publishable key in .env.local.')
  }
  return { url: new URL(url).origin, key }
}

export async function checkPublicData({ url, key }, request = fetch, update = () => {}) {
  async function read(table, filters) {
    const endpoint = table === 'auth' ? '/auth/v1/health' : '/rest/v1/' + table + '?' + new URLSearchParams(filters)
    const response = await request(url + endpoint, {
      method: 'GET', cache: 'no-store', credentials: 'omit',
      headers: { apikey: key, Accept: 'application/json' },
      signal: AbortSignal.timeout(12000), redirect: 'error'
    })
    if (!response.ok) {
      const reason = response.status === 401 ? 'Check the publishable key and project pairing.'
        : response.status === 403 ? 'Check public read permissions.'
        : response.status === 404 ? 'Check the project URL and table name.'
        : 'See the Supabase project status.'
      throw new Error(table + ' returned HTTP ' + response.status + '. ' + reason)
    }
    const data = await response.json()
    if (table === 'auth' ? !data?.version : !Array.isArray(data)) throw new Error('Unexpected response from ' + table)
    update(table, table === 'auth' ? 'Service responded' : data.length ? 'Public data received' : 'Responded with no visible rows')
    return data
  }
  async function academics() {
    const courses = await read('courses', { select:'id,code', is_active:'eq.true', limit:'100' })
    const brs = courses.find(c => c.code?.toUpperCase().replace(/[^A-Z]/g, '') === 'BRS')
    if (!brs?.id) throw new Error('No active BRS course visible to the registration form.')
    update('courses','BRS available')
    const semesters = await read('semesters', {
      select:'semester_number', course_id:'eq.' + brs.id, is_active:'eq.true', order:'semester_number', limit:'12'
    })
    if (semesters.map(s => s.semester_number).join(',') !== '1,2,3,4,5,6,7,8') {
      throw new Error('Expected eight active BRS semesters numbered 1–8.')
    }
    update('semesters','All 8 available')
  }
  const checks = await Promise.allSettled([
    read('auth'),
    academics(),
    read('cms_banners', { select:'id', is_active:'eq.true', limit:'1' }),
    read('notices', { select:'id', audience:'eq.Public Website', limit:'1' })
  ])
  for (const check of checks) if (check.status === 'rejected') throw check.reason
  return 'Connected. Auth service and public data checks passed. No records changed.'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(await checkPublicData(readConfig()))
  } catch (error) {
    const reason = error?.cause?.code || error?.name
    const message = reason === 'ENOTFOUND' || reason === 'EAI_AGAIN'
      ? 'Could not resolve the Supabase hostname. Check the network and project address.'
      : reason === 'TimeoutError' ? 'Supabase did not respond in time.' : error.message
    console.error('Connection check failed. ' + message)
    process.exitCode = 1
  }
}
