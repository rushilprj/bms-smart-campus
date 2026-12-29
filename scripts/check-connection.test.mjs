import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPublicData } from './check-connection.mjs'

const cfg = { url: 'https://example.invalid', key: 'sample-only' }
const fake = {
  health: { version: 'test' }, courses: [{ id:'first', code:'B.R.S.' }],
  semesters: Array.from({length:8}, (_,i)=>({semester_number:i+1})),
  cms_banners: [], notices: [],
}
function request(overrides = {}) {
  return async (address, options) => {
    const url = new URL(address)
    assert.equal(url.origin, cfg.url)
    assert.equal(options.headers.apikey, cfg.key)
    assert.equal(options.method, 'GET')
    assert.equal(options.credentials,'omit')
    assert.equal(options.redirect, 'error')
    const table = url.pathname.split('/').pop()
    assert(Object.hasOwn(fake, table))
    if (table === 'semesters') assert.equal(url.searchParams.get('course_id'), 'eq.first')
    if (table === 'notices') assert.equal(url.searchParams.get('audience'), 'eq.Public Website')
    const result = Object.hasOwn(overrides, table) ? overrides[table] : fake[table]
    if (result instanceof Error) throw result
    if (typeof result === 'number') return new Response(null,{ status: result })
    return Response.json(result)
  }
}

test('Read only checks, BRS and all eight semesters, empty public content allowed', async () => {
  const seen = new Set()
  const message = await checkPublicData(cfg, request(), t => seen.add(t))
  assert.match(message,/Connected/)
  assert.equal(seen.size,5)
})
for (const [tag, override, expected] of [
  ['invalid key',{health:401},/401/],['denied course read',{courses:403},/403/],
  ['missing table',{cms_banners:404},/404/],
  ['empty catalog',{courses:[]},/No active BRS/],
  ['wrong program',{courses:[{code:'BA',id:'other'}]},/No active BRS/],
  ['missing semester',{semesters:fake.semesters.slice(1)},/eight active/],
  ['malformed response',{notices:{}},/Unexpected response/],
  ['network error',{health:new TypeError('fetch failed')},/fetch failed/],
]) test(tag, () => assert.rejects(checkPublicData(cfg, request(override)),expected))

