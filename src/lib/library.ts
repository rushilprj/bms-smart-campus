import { supabase } from '@/lib/supabase'
import type { Json } from '@/types/database'
import { useCallback, useEffect, useState } from 'react'

export type Reader = {
  id:string, reader_type:'student'|'faculty', reader_name:string, reader_code:string,
  course:string|null, semester:number|null, mobile:string
}
export type Book = {id:string, title:string, issued_at:string, due_date:string|null, returned_at:string|null}
export type Loan = Book & Omit<Reader,'id'> & {reader_id:string}
export type Sale = {id:string,title:string,buyer:string,mobile:string,payment:string,price:number,quantity:number,total:number,sold_at:string}
export type Desk = {readers:Reader[],loans:Loan[],sales:Sale[]}
export type PublicPerson = {full_name:string, designation:string, qualification:string|null, department:string|null, photo_url:string|null,display_order:number}
export type Person = PublicPerson & {kind:'faculty'|'manual'|'librarian',id:string,is_visible:boolean}

export function problem(e:unknown) {
  return e instanceof Error ? e.message : 'Could not complete this action. Please try again.'
}
export async function desk<T=unknown>(action:string,payload:Json={}): Promise<T> {
  const {data,error} = await supabase.rpc('bms_desk',{action,payload})
  if (error) throw new Error(error.code==='PGRST202' ? 'Library setup is pending. Ask the project owner to apply both database migrations.' : error.message)
  return data as T
}
export function useDesk<T>(action:string) {
  const [data,setData]=useState<T|null>(null)
  const [error,setError]=useState('')
  const [version,setVersion]=useState(0)
  const reload=useCallback(()=>setVersion(v=>v+1),[])
  useEffect(()=>{
    let active=true
    desk<T>(action).then(value=>{
      if (active) { setData(value); setError('') }
    }).catch(e=>{ if (active) setError(problem(e)) })
    window.addEventListener('focus',reload)
    return ()=>{active=false;window.removeEventListener('focus',reload)}
  },[action,reload,version])
  return {data,error,reload}
}
export async function publicStaff(limit?:number) {
  const result=await supabase.rpc('bms_public_staff',{})
  if (result.error?.code==='PGRST202') {
    // Older installations can keep serving their original website until migration.
    let query=supabase.from('cms_public_faculty').select('*').order('display_order')
    if (limit) query=query.limit(limit)
    const legacy=await query
    return {data:legacy.data?.map(row=>({...row,department:null,qualification:null})),error:legacy.error}
  }
  return {data:(result.data as PublicPerson[]|null)?.slice(0,limit),error:result.error}
}
