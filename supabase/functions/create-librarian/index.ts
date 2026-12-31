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
    const action = typeof body.action === 'string' && body.action.trim() ? body.action.trim() : 'create'

    if (action === 'deactivate' || action === 'reactivate' || action === 'delete') {
      const id = typeof body.id === 'string' ? body.id.trim() : ''
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return answer(400, 'Provide a valid librarian ID.')
      }
      const managed = await fetch(url + '/rest/v1/rpc/bms_manage_librarian', {
        method: 'POST',
        headers,
        body: JSON.stringify({ p_hod: actor, p_id: id, p_action: action }),
      })
      if (!managed.ok) {
        const err = await managed.json().catch(() => null)
        const msg = err && typeof err.message === 'string' && err.message.trim()
          ? err.message
          : 'Could not update librarian account.'
        return answer(managed.status >= 400 && managed.status < 500 ? 400 : 500, msg)
      }
      if (action === 'delete') {
        const removed = await fetch(url + '/auth/v1/admin/users/' + encodeURIComponent(id), {
          method: 'DELETE',
          headers,
        })
        if (!removed.ok) {
          const err = await removed.json().catch(() => null)
          return answer(400, err?.msg || err?.message || 'Librarian profile deleted, but Auth user deletion failed.')
        }
      } else {
        const ban_duration = action === 'deactivate' ? '876000h' : 'none'
        const updated = await fetch(url + '/auth/v1/admin/users/' + encodeURIComponent(id), {
          method: 'PUT',
          headers,
          body: JSON.stringify({ ban_duration }),
        })
        if (!updated.ok) {
          const err = await updated.json().catch(() => null)
          return answer(400, err?.msg || err?.message || 'Librarian status updated, but Auth ban update failed.')
        }
      }
      return answer(200, '')
    }

    if (action !== 'create') return answer(400, 'Invalid action.')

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
