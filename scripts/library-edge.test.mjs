// Run only against an in-memory transport. No project credentials or network.
import test from 'node:test'
import assert from 'node:assert/strict'

let handler
globalThis.Deno={
  env:{get:name=>name==='SUPABASE_URL'?'https://example.invalid':'test-service'},
  serve:fn=>{handler=fn}
}
await import('../supabase/functions/create-librarian/index.ts')
delete globalThis.Deno.serve
const input={full_name:'Sample Librarian',email:'DESK@example.invalid',password:'sample-only'}
function request(body=input,token=true){
  return new Request('https://example.invalid/create-librarian',{
    method:'POST',headers:token?{Authorization:'Bearer sample'}:{},body:JSON.stringify(body)
  })
}
async function run(responses,req=request()){
  const calls=[]
  const original=globalThis.fetch
  globalThis.fetch=async (url,opts)=>{
    calls.push({url,...opts})
    const [status,data]=responses.shift()??[500,{}]
    return Response.json(data,{status})
  }
  try{
    const result=await handler(req)
    return {calls,status:result.status,body:await result.json()}
  }finally{globalThis.fetch=original}
}
const hod=[[200,{id:'owner'}],[200,[{id:'owner'}]]]
test('reject anonymous caller before requesting a profile',async()=>{
  const r=await run([],request(input,false))
  assert.equal(r.status,401)
  assert.equal(r.calls.length,0)
})
test('non-HOD cannot create auth user',async()=>{
  const r=await run([[200,{id:'sample'}],[200,[]]])
  assert.equal(r.status,403)
  assert.equal(r.calls.length,2)
  assert.match(r.calls[1].url,/role=eq.hod&is_active=eq.true&id=eq.sample/)
})
test('invalid input never reaches account creation',async()=>{
  const r=await run([...hod],request({...input,password:'123'}))
  assert.equal(r.status,400)
  assert.equal(r.calls.length,2)
})
test('bind new profile to authenticated HOD and never put the password in the profile call',async()=>{
  const r=await run([...hod,[200,{id:'new'}],[200,null]])
  assert.equal(r.status,200)
  assert.equal(r.calls[0].headers.Authorization,'Bearer sample')
  assert.equal(JSON.parse(r.calls[2].body).app_metadata.bms_account,'librarian')
  assert.deepEqual(JSON.parse(r.calls[3].body),{p_hod:'owner',p_id:'new',p_name:'Sample Librarian',p_email:'desk@example.invalid'})
  assert.deepEqual(r.body,{ok:true})
})
test('existing accounts remain untouched on duplicate email',async()=>{
  const r=await run([...hod,[422,{}]])
  assert.equal(r.status,400)
  assert.equal(r.calls.length,3)
})
test('undo only the newly created identity on rejected profile, leave uncertain outcome for review',async()=>{
  const r=await run([...hod,[200,{id:'new'}],[400,{}],[200,{}]])
  assert.equal(r.status,400)
  assert.equal(r.calls[4].method,'DELETE')
  assert.ok(r.calls[4].url.endsWith('/admin/users/new'))
  const unknown=await run([...hod,[200,{id:'new'}],[503,{}]])
  assert.equal(unknown.status,500)
  assert.equal(unknown.calls.length,4)
})
