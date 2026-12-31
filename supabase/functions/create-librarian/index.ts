// Server only. Verify both identity and the caller's active HOD profile.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control':'no-store',
}
const answer = (status: number, message: string) =>
  Response.json(status === 200 ? {ok:true} : {error:message}, {status, headers:cors})

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers:cors})
  if (req.method !== 'POST') return answer(405, 'POST required.')
  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const token = req.headers.get('Authorization')
  if (!key || !url) return answer(500, 'Service configuration is incomplete.')
  if (!token?.startsWith('Bearer ')) return answer(401, 'Please sign in.')
  const headers = {apikey:key, Authorization:'Bearer '+key, 'Content-Type':'application/json'}
  try {
    const caller = await fetch(url+'/auth/v1/user',{headers:{...headers, Authorization:token}})
    if (!caller.ok) return answer(401,'Sign in again.')
    const actor = (await caller.json()).id
    if (!actor) return answer(403,'Access denied.')
    const check = await fetch(url+'/rest/v1/profiles?select=id&role=eq.hod&is_active=eq.true&id=eq.'+encodeURIComponent(actor),{headers})
    if (!check.ok || (await check.json()).length !== 1) return answer(403,'HOD access required.')
    const body = await req.json()
    const name = String(body.full_name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || typeof body.password !== 'string' || body.password.length < 8)
      return answer(400,'Provide a name, valid email and password of at least 8 characters.')
    const created = await fetch(url+'/auth/v1/admin/users', {
      method:'POST',headers,body:JSON.stringify({email,password:body.password,email_confirm:true,
        app_metadata:{bms_account:'librarian'},user_metadata:{full_name:name}})
    })
    if (!created.ok) return answer(400,'Account creation failed. Check the address, password and existing accounts.')
    const account = (await created.json()).id
    if (!account) return answer(500,'Check Auth users before retrying.')
    const profile = await fetch(url+'/rest/v1/rpc/bms_create_librarian',{
      method:'POST',headers,body:JSON.stringify({p_hod:actor,p_id:account,p_name:name,p_email:email})
    })
    if (!profile.ok) {
      // Only remove a newly created identity when the database rejected the transaction.
      if (profile.status >= 400 && profile.status < 500) {
        const undone = await fetch(url+'/auth/v1/admin/users/'+encodeURIComponent(account),{method:'DELETE',headers})
        if (undone.ok) return answer(400,'Librarian profile could not be created. Check the library migrations.')
      }
      return answer(500,'Profile creation not confirmed. Check Auth users and profiles before retrying.')
    }
    return answer(200,'')
  } catch {
    return answer(500,'Could not confirm the account. Check Auth users before retrying.')
  }
})
