import { useEffect, useState } from 'react'
import { Loader2, UserPlus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { supabase, extractEdgeFunctionError } from '@/lib/supabase'
import { uploadPublicFile } from '@/lib/storage'
import { desk, useDesk, problem, type Person } from '@/lib/library'

type LibrarianRow = { id:string, full_name:string, email:string, is_active:boolean }

export function LibrarianAccounts(){
  const {data,error,reload}=useDesk<LibrarianRow[]>('librarians')
  const [showAdd,setShowAdd]=useState(false)
  const [busy,setBusy]=useState(false)
  const {clear,report,feedback}=useActionFeedback()

  async function manage(a:LibrarianRow, action:'deactivate'|'reactivate'|'delete'){
    if(busy)return
    if(action==='delete'&&!window.confirm('Permanently delete librarian account for '+a.full_name+'?'))return
    clear()
    setBusy(true)
    try{
      const result=await supabase.functions.invoke('create-librarian',{body:{action,id:a.id}})
      if(result.error||result.data?.error)throw new Error(await extractEdgeFunctionError(result.data,result.error,'Could not update librarian account.'))
      const verb=action==='deactivate'?'deactivated':action==='reactivate'?'reactivated':'deleted'
      report('manage',a.full_name+' '+verb+'.',true)
      reload()
    }catch(err){report('manage',problem(err))}finally{setBusy(false)}
  }

  return <section className="books library-page">
    <div className="desk-title">
      <h1>Librarians</h1>
      <div className="book-buttons">
        <Link className="book-link" to="/library">Library desk</Link>
        <button type="button" aria-haspopup="dialog" disabled={busy||!data||!!error}
          onClick={()=>{clear();setShowAdd(true)}}
          className="min-h-[44px] px-4 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
          <UserPlus className="h-4 w-4" /> Add Librarian
        </button>
      </div>
    </div>
    <p>Sign in through Faculty Login → Librarian. A new account stays off the public website until you choose Show in Website CMS.</p>
    {showAdd && <dialog ref={node=>{if(node&&!node.open)node.showModal()}} aria-labelledby="add-librarian-title"
      className="m-auto w-[94vw] max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E5EAE7] bg-white p-4 sm:p-6 shadow-xl backdrop:bg-black/60"
      onCancel={event=>{if(busy)event.preventDefault()}}
      onClose={()=>setShowAdd(false)}>
      <NewLibrarianForm busy={busy} setBusy={setBusy}
        close={()=>setShowAdd(false)}
        done={name=>{
          setShowAdd(false)
          report('manage','Librarian account created for '+name+'.',true)
          reload()
        }}/>
    </dialog>}
    <h2>Librarian accounts</h2>
    <ActionFeedback {...feedback('manage')}/>
    {error?<p role="alert">{error}</p>:!data?<p>Loading…</p>:data.length===0?<p>No librarian accounts yet.</p>:
      <ul>{data.map(a=><li key={a.id} className="book-line">
        <div>
          <strong>{a.full_name}</strong>{' '}
          <span className={a.is_active?'book-state':'book-state closed'}>{a.is_active?'Active':'Inactive'}</span>
          <p>{a.email}</p>
        </div>
        <div className="book-buttons">
          <button type="button" className="book-secondary" disabled={busy} onClick={()=>void manage(a,a.is_active?'deactivate':'reactivate')}>
            {a.is_active?'Deactivate':'Reactivate'}
          </button>
          <button type="button" className="book-link" disabled={busy} onClick={()=>void manage(a,'delete')}>
            Delete
          </button>
        </div>
      </li>)}</ul>}
  </section>
}

function NewLibrarianForm({busy,setBusy,close,done}:{
  busy:boolean, setBusy:(state:boolean)=>void, close:()=>void, done:(name:string)=>void
}){
  const {clear,report,feedback}=useActionFeedback()
  return <ActionForm className="space-y-4" onClear={clear} onSubmit={async e=>{
    if(busy)return
    const fields=new FormData(e.currentTarget)
    const body={
      full_name:String(fields.get('full_name')).trim(),
      email:String(fields.get('email')).trim(),
      password:String(fields.get('password'))
    }
    setBusy(true)
    try {
      const result=await supabase.functions.invoke('create-librarian',{body})
      if(result.error||result.data?.error||!result.data?.ok){
        throw new Error(await extractEdgeFunctionError(result.data,result.error,'Could not create this account. Check the create-librarian function.'))
      }
      done(body.full_name)
    }catch(err){report('account',problem(err))}finally{setBusy(false)}
  }}>
    <div className="flex items-center justify-between gap-3">
      <h2 id="add-librarian-title" className="text-lg font-bold text-[#145A43]">Add Librarian Account</h2>
      <button type="button" disabled={busy} aria-label="Close" onClick={close}
        className="h-10 w-10 rounded-lg hover:bg-[#F7F9F8] flex items-center justify-center">
        <X size={20}/>
      </button>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
      <label className="field-caption sm:col-span-2"><span>Full Name *</span>
        <input name="full_name" required maxLength={140} autoComplete="off" disabled={busy}/>
      </label>
      <label className="field-caption"><span>Email ID *</span>
        <input name="email" type="email" required autoComplete="off" disabled={busy}/>
      </label>
      <label className="field-caption"><span>Password (min 8 chars) *</span>
        <input name="password" type="password" required minLength={8} autoComplete="new-password" disabled={busy}/>
      </label>
    </div>
    <ActionFeedback {...feedback('account')}/>
    <div className="flex justify-end flex-wrap gap-2 pt-2">
      <button type="button" disabled={busy} onClick={close}
        className="min-h-[44px] px-4 rounded-xl border border-[#E5EAE7] text-sm font-semibold">Cancel</button>
      <button type="submit" disabled={busy}
        className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
        {busy&&<Loader2 className="h-4 w-4 animate-spin"/>}
        Create Librarian
      </button>
    </div>
  </ActionForm>
}

function PersonForm({person,done,cancel}:{person?:Person,done:()=>void,cancel?:()=>void}){
  const self=person?.kind==='librarian'
  const [busy,setBusy]=useState(false)
  const {clear,feedback,report}=useActionFeedback()
  return <ActionForm className="desk-form" onClear={clear} onSubmit={async e=>{
    if(busy)return
    const form=e.currentTarget
    const fields=new FormData(form)
    const get=(key:string)=>String(fields.get(key)??'').trim()
    const file=fields.get('photo')
    setBusy(true)
    try{
      let photo_url=fields.has('remove')?null:person?.photo_url??null
      if(file instanceof File && file.size){
        if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Choose a JPG, PNG or WebP photo.')
        const result=await uploadPublicFile(self?'faculty-photos':'cms-media',self?'librarians':'public-faculty',file)
        if(result.error||!result.url)throw new Error(result.error||'Photo upload failed.')
        photo_url=result.url
      }
      const details={photo_url,department:get('department')||null,qualification:get('qualification')||null}
      if(self)await desk('save_profile',details)
      else await desk('save_manual',{...details,id:person?.id??null,full_name:get('full_name'),designation:get('designation'),
        is_visible:fields.has('visible'),display_order:Number(get('order'))})
      if(self){
        const input=form.querySelector<HTMLInputElement>('input[type=file]')
        if(input)input.value=''
        const remove=form.querySelector<HTMLInputElement>('input[name=remove]')
        if(remove)remove.checked=false
        report('person','Profile saved.',true)
      }
      done()
    }catch(err){report('person',problem(err))}finally{setBusy(false)}
  }}>
    <h2>{self?person.full_name:person?'Edit website entry':'New staff details'}</h2>
    <p>{self?'The HOD controls website visibility. Only upload a photo suitable for public display.':'This entry is for the public website only. It has no login.'}</p>
    <div className="desk-fields">
      {!self&&<>
        <label>Full name *<input name="full_name" required defaultValue={person?.full_name}/></label>
        <label>Designation *<input name="designation" required defaultValue={person?.designation}/></label>
      </>}
      <label>Department<input name="department" defaultValue={person?.department??''}/></label>
      <label>Qualification<input name="qualification" defaultValue={person?.qualification??''}/></label>
      <label>Photo<input name="photo" type="file" accept="image/jpeg,image/webp,image/png"/></label>
      {!self&&<label>Display order<input name="order" required min="0" type="number" defaultValue={person?.display_order??0}/></label>}
    </div>
    {person?.photo_url&&<div className="book-buttons"><img src={person.photo_url} width="54" alt={person.full_name}/><label className="book-check"><input name="remove" type="checkbox"/>Remove photo</label></div>}
    {!self&&<label className="book-check"><input type="checkbox" name="visible" defaultChecked={person?.is_visible??false}/>Show on website</label>}
    <ActionFeedback {...feedback('person')}/>
    <div className="book-buttons">
      <button className="book-primary" disabled={busy} type="submit">{self?'Save profile':'Save website entry'}</button>
      {cancel&&<button className="book-link" disabled={busy} type="button" onClick={cancel}>Cancel</button>}
    </div>
  </ActionForm>
}
export function LibraryProfile(){
  const {data,error,reload}=useDesk<Person>('profile')
  return <div className="books library-page">
    <h1>My profile</h1>
    {error?<p role="alert">{error}</p>:data?<PersonForm person={data} done={reload}/>:<p>Loading…</p>}
  </div>
}

function StaffItem({person,reload,edit}:{person:Person,reload:()=>void,edit:()=>void}){
  const [order,setOrder]=useState(String(person.display_order))
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  useEffect(()=>setOrder(String(person.display_order)),[person.display_order])
  const manual=person.kind==='manual'
  async function change(remove=false,visible=!person.is_visible){
    if(busy)return
    if(!remove&&(!/^\d+$/.test(order)||Number(order)>2147483647))return setError('Enter a valid display order.')
    if(remove&&!window.confirm('Remove '+person.full_name+' from website entries?'))return
    setBusy(true)
    setError('')
    try{
      await desk(remove?'remove_manual':'visibility',{id:person.id,kind:person.kind,is_visible:visible,display_order:Number(order)})
      reload()
    }catch(e){setError(problem(e))}finally{setBusy(false)}
  }
  return <li className="book-line staff-item">
    <div>
      <strong>{person.full_name}</strong>
      <p>{person.designation} · {manual?'Website only':'Linked account'} · {person.is_visible?'Visible':'Hidden'}</p>
      {person.department&&<p>{person.department}</p>}
    </div>
    <div>
      <div className="book-buttons">
        {(manual||person.is_visible)&&<label className="staff-order">Order<input min="0" type="number" value={order} onChange={e=>setOrder(e.target.value)}/></label>}
        {order!==String(person.display_order)&&(manual||person.is_visible)&&<button className="book-link" disabled={busy} onClick={()=>void change(false,person.is_visible)}>Save order</button>}
        <button className="book-secondary" disabled={busy} onClick={()=>void change()}>{person.is_visible?'Hide':'Show'}</button>
        {manual&&<>
          <button className="book-link" disabled={busy} onClick={edit}>Edit</button>
          <button className="book-link" disabled={busy} onClick={()=>void change(true)}>Remove</button>
        </>}
      </div>
      {error&&<p role="alert">{error}</p>}
    </div>
  </li>
}
export function StaffDirectory(){
  const {data,error,reload}=useDesk<Person[]>('directory')
  const [edit,setEdit]=useState<Person|'new'|null>(null)
  const [saved,setSaved]=useState(false)
  const [q,setQ]=useState('')
  const rows=data?.filter(p=>[p.full_name,p.designation,p.department].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  return <section className="books library-page">
    <div className="desk-title"><h2>Faculty &amp; Staff</h2>
      {!edit&&<button className="book-primary" disabled={!data} onClick={()=>{setSaved(false);setEdit('new')}}>Add website entry</button>}
    </div>
    {edit?<PersonForm person={edit==='new'?undefined:edit} cancel={()=>setEdit(null)} done={()=>{setEdit(null);setSaved(true);setQ('');reload()}}/>:
      <>
        <p>Show or hide linked faculty and librarians without changing their login. Linked entries follow the staff profile. Lower numbers appear first.</p>
        {saved&&<p role="status">Website entry saved.</p>}
        <label>Find staff<input type="search" value={q} onChange={e=>setQ(e.target.value)}/></label>
        {error?<p role="alert">{error}</p>:!rows?<p>Loading…</p>:!rows.length?<p>No matching staff.</p>:
          <ul>{rows.map(person=><StaffItem key={person.kind+person.id} person={person} reload={reload} edit={()=>{setSaved(false);setEdit(person)}}/>)}</ul>}
      </>}
  </section>
}
