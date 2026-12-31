import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, BookOpen, Check, CirclePlus, Library, Receipt, RefreshCw, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { desk, useDesk, problem, type Desk, type Reader, type Book, type Loan, type Sale } from '@/lib/library'
import { lateDays, due, localDay, stamp, saleTotal, rupees } from '@/lib/libraryDates'

const tabs = [
  {to:'/library',label:'Overview'}, {to:'/library/issue',label:'Issue books'},
  {to:'/library/return',label:'Returns'}, {to:'/library/sales',label:'Book sale'},
  {to:'/library/history',label:'History'},
]

function matches(search:string,...details:(string|null)[]) {
  return details.join(' ').toLowerCase().includes(search.trim().toLowerCase())
}
function useToday(){
  const [today,setToday]=useState(localDay())
  useEffect(()=>{
    const tick=window.setInterval(()=>setToday(localDay()),30000)
    return ()=>clearInterval(tick)
  },[])
  return today
}
function readerDetails(row:Omit<Reader,'id'>){
  return [row.reader_type==='faculty'?'Faculty':'Student',row.reader_code,row.course,
    row.semester?'Sem '+row.semester:'',row.mobile].filter(Boolean).join(' · ')
}

function LoanStatus({book,today}:{book:Book,today:string}){
  const days=lateDays(book,today)
  const late=days+' '+(days===1?'day':'days')+' late'
  const label=book.returned_at ? 'Returned'+(days?' · '+late:'') : days ? late : 'Issued'
  return <span className={'book-state '+(days?'late':book.returned_at?'closed':'')}>{label}</span>
}

function BookLine({book,today,showReader=false,children}:{book:Book|Loan,today:string,showReader?:boolean,children?:React.ReactNode}){
  return <li className="book-line">
    <div>
      <strong>{book.title}</strong>
      {showReader && 'reader_name' in book && <p>{book.reader_name} · {readerDetails(book)}</p>}
      <p>Issued {stamp(book.issued_at)} · Due {due(book.due_date)}</p>
      {book.returned_at && <p>Returned {stamp(book.returned_at)}</p>}
    </div>
    <LoanStatus book={book} today={today}/>
    {children}
  </li>
}

export function MyBooks(){
  const {data,error,reload}=useDesk<Book[]>('mine')
  const today=useToday()
  const [history,setHistory]=useState(false)
  const open=data?.filter(b=>!b.returned_at)??[]
  const rows=history ? data?.filter(b=>b.returned_at)??[] : open
  return <section className="books mine flow-block">
    <div className="desk-title"><h2><BookOpen size={21}/>My Library Books</h2>
      <button className="book-link" onClick={()=>setHistory(!history)}>{history?'Current books ('+open.length+')':'Return history'}</button>
    </div>
    {error ? <p role="alert">{error} <button className="book-link" onClick={reload}>Try again</button></p> :
      !data ? <p>Checking your books…</p> :
      !rows.length ? <p>{history?'No books returned yet.':'You have no books to return.'}</p> :
      <ul>{rows.map(b=><BookLine key={b.id} book={b} today={today}/>)}</ul>}
  </section>
}

type Refresh = {reload:()=>void}
function Issue({readers,today,reload}:{readers:Reader[],today:string}&Refresh){
  const [filter,setFilter]=useState('')
  const [id,setId]=useState('')
  const [books,setBooks]=useState([{title:'',due_date:''}])
  const [busy,setBusy]=useState(false)
  const {clear,report,feedback}=useActionFeedback()
  const reader=readers.find(r=>r.id===id)
  function change(i:number,field:'title'|'due_date',value:string){
    setBooks(list=>list.map((item,index)=>i===index?{...item,[field]:value}:item))
  }
  async function save(){
    if(busy)return
    if(!reader)return report('issue','Select an active student or faculty member.')
    setBusy(true)
    try {
      const result=await desk<{issued:number}>('issue',{reader_id:reader.id,
        books:books.map(b=>({title:b.title.trim(),due_date:b.due_date||null}))})
      report('issue',result.issued+' '+(result.issued===1?'book':'books')+' issued to '+reader.reader_name+'.',true)
      setId('');setFilter('');setBooks([{title:'',due_date:''}]);reload()
    } catch(e){report('issue',problem(e))} finally {setBusy(false)}
  }
  return <ActionForm className="desk-form" onSubmit={save} onClear={clear}>
    <h2>Who is borrowing?</h2>
    <div className="desk-fields">
      <label>Find by name, ID, roll or mobile<input type="search" value={filter} onChange={e=>{setFilter(e.target.value);setId('')}}/></label>
      <label>Reader *<select required value={id} onChange={e=>setId(e.target.value)}>
        <option value="">Select a reader</option>
        {readers.filter(r=>matches(filter,r.reader_name,readerDetails(r))).map(r=>
          <option key={r.id} value={r.id}>{r.reader_name} · {r.reader_code} · {r.reader_type}</option>)}
      </select></label>
    </div>
    {reader ? <p className="reader-note">{reader.reader_name} · {readerDetails(reader)}</p> :
      <p>Only active students and faculty can borrow books.</p>}
    <h2>Books to issue</h2>
    <p>Leave a date blank for no due date. Each title can be returned separately.</p>
    {books.map((b,i)=><div className="book-input" key={i}>
      <label>Book name *<input required maxLength={240} value={b.title} onChange={e=>change(i,'title',e.target.value)}/></label>
      <label>Return due date (optional)<input type="date" min={today} value={b.due_date} onChange={e=>change(i,'due_date',e.target.value)}/></label>
      <div className="book-buttons">
        <button type="button" className="book-link" aria-pressed={!b.due_date} onClick={()=>{change(i,'due_date','');clear()}}>None</button>
        {books.length>1 && <button type="button" className="book-link" aria-label={'Remove '+(b.title||'book')+' entry '+(i+1)}
           onClick={()=>{setBooks(books.filter((_,j)=>j!==i));clear()}}><Trash2 size={17}/></button>}
      </div>
    </div>)}
    <button type="button" className="book-link" onClick={()=>{setBooks([...books,{title:'',due_date:''}]);clear()}}><CirclePlus size={17}/>Add another book</button>
    <ActionFeedback {...feedback('issue')}/>
    <button className="book-primary" type="submit" disabled={busy}>{busy?'Saving…':books.length===1?'Issue book':'Issue '+books.length+' books'}</button>
  </ActionForm>
}

function Returns({loans,today,reload}:{loans:Loan[],today:string}&Refresh){
  const [search,setSearch]=useState('')
  const [choice,setChoice]=useState('')
  const [busy,setBusy]=useState(false)
  const [receipt,setReceipt]=useState('')
  const [error,setError]=useState('')
  const found=loans.filter(b=>matches(search,b.title,b.reader_name,readerDetails(b)))
  async function giveBack(b:Loan){
    if(busy)return
    setBusy(true);setError('')
    try {
      await desk('return',{id:b.id})
      setReceipt('Returned “'+b.title+'” by '+b.reader_name+'.')
      setChoice('');reload()
    } catch(e){ setError(problem(e)) } finally {setBusy(false)}
  }
  return <section className="desk-form">
    <label>Find a reader or book<input type="search" value={search} onChange={e=>{setSearch(e.target.value);setChoice('');setReceipt('')}}/></label>
    <ActionFeedback message={receipt} success/>
    {!found.length && <p>No matching books waiting for return.</p>}
    <ul>{found.map(b=><BookLine key={b.id} book={b} today={today} showReader>
      {choice===b.id ? <div className="book-buttons">
        <ActionFeedback message={error}/>
        <button className="book-link" disabled={busy} onClick={()=>setChoice('')}>Cancel</button>
        <button className="book-primary" disabled={busy} onClick={()=>void giveBack(b)}><Check size={17}/>Confirm return</button>
      </div> : <button className="book-secondary" disabled={busy} onClick={()=>{setChoice(b.id);setError('');setReceipt('')}}>Return</button>}
    </BookLine>)}</ul>
  </section>
}

const emptySale={buyer:'',mobile:'',title:'',quantity:'1',price:'',payment:'Cash'}
function Sell({reload}:Refresh){
  const [sale,setSale]=useState(emptySale)
  const [busy,setBusy]=useState(false)
  const {clear,report,feedback}=useActionFeedback()
  const total=saleTotal(sale.price,sale.quantity)
  const update=(key:keyof typeof sale,value:string)=>setSale({...sale,[key]:value})
  async function save(){
    if(busy)return
    setBusy(true)
    try{
      await desk('sale',{...sale,price:Number(sale.price).toFixed(2)})
      report('sale','Sale recorded for '+sale.buyer+' · '+rupees(total)+' via '+sale.payment+'.',true)
      setSale(emptySale);reload()
    }catch(e){report('sale',problem(e))}finally{setBusy(false)}
  }
  return <ActionForm className="desk-form" onSubmit={save} onClear={clear}>
    <h2>Record a book sale</h2>
    <p>Students, staff and visitors can buy books without a portal account. Record payment after you receive it.</p>
    <div className="desk-fields">
      <label>Buyer name *<input required maxLength={140} value={sale.buyer} onChange={e=>update('buyer',e.target.value)}/></label>
      <label>Mobile number *<input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} title="Enter a 10-digit mobile number." value={sale.mobile} onChange={e=>update('mobile',e.target.value)}/></label>
      <label>Book name *<input required maxLength={240} value={sale.title} onChange={e=>update('title',e.target.value)}/></label>
      <label>Payment received by<select value={sale.payment} onChange={e=>update('payment',e.target.value)}><option>Cash</option><option>UPI</option></select></label>
      <label>Quantity *<input required type="number" min="1" step="1" value={sale.quantity} onChange={e=>update('quantity',e.target.value)}/></label>
      <label>Price per copy (₹) *<input required type="number" min="0.01" step="0.01" value={sale.price} onChange={e=>update('price',e.target.value)}/></label>
    </div>
    <strong>Total · {rupees(total)}</strong>
    <ActionFeedback {...feedback('sale')}/>
    <button className="book-primary" type="submit" disabled={busy}>{busy?'Recording…':'Record sale'}</button>
  </ActionForm>
}
function History({loans,sales,today}:{loans:Loan[],sales:Sale[],today:string}){
  const [search,setSearch]=useState('')
  const [kind,setKind]=useState('Issues')
  const [date,setDate]=useState('')
  const onDate=(value:string)=>!date||localDay(value)===date
  const selling=kind==='Sales'
  const rows=loans.filter(b=>matches(search,b.title,b.reader_name,readerDetails(b)) &&
    (kind==='Returns'?b.returned_at && onDate(b.returned_at):onDate(b.issued_at)) &&
    (kind!=='Delayed'||lateDays(b,today)>0))
  if(kind==='Returns')rows.sort((a,b)=>Date.parse(b.returned_at!)-Date.parse(a.returned_at!))
  const sold=sales.filter(s=>matches(search,s.title,s.buyer,s.mobile)&&onDate(s.sold_at))
  return <section className="desk-form">
    <div className="desk-fields">
      <label>History<select value={kind} onChange={e=>setKind(e.target.value)}>
        {['Issues','Returns','Delayed','Sales'].map(t=><option key={t}>{t}</option>)}
      </select></label>
      <label>{selling?'Sale':kind==='Returns'?'Return':'Issue'} date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    </div>
    <label>Search by person or book<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    {kind==='Delayed' && <p>Includes overdue books and books returned late.</p>}
    <p>{selling?sold.length:rows.length} entries {selling?' · '+rupees(sold.reduce((sum,s)=>sum+Number(s.total),0)):''}</p>
    {selling ? <ul>{sold.map(s=><li className="book-line" key={s.id}>
      <div><strong>{s.title}</strong><p>{s.buyer} · {s.mobile}</p>
        <p>{stamp(s.sold_at)} · {s.quantity} × {rupees(Number(s.price))}</p></div>
      <strong>{rupees(Number(s.total))} · {s.payment}</strong>
    </li>)}</ul> : <ul>{rows.map(b=><BookLine key={b.id} book={b} today={today} showReader/>)}</ul>}
  </section>
}

function Overview({data,today,open}:{data:Desk,today:string,open:Loan[]}){
  const count=data.loans.filter(b=>localDay(b.issued_at)===today).length
  const returned=data.loans.filter(b=>b.returned_at&&localDay(b.returned_at)===today).length
  const overdue=open.filter(b=>lateDays(b,today)>0)
  const sales=data.sales.filter(s=>localDay(s.sold_at)===today).reduce((sum,s)=>sum+Number(s.total),0)
  return <>
    <dl className="library-totals">
      {['Issued today','Returned today','Pending returns','Overdue','Sales today'].map((s,i)=>
        <div key={s}><dt>{s}</dt><dd>{[count,returned,open.length,overdue.length,rupees(sales)][i]}</dd></div>)}
    </dl>
    <div className="book-buttons overview-actions">
      <Link className="book-primary" to="/library/issue"><ArrowUpRight size={18}/>Issue books</Link>
      <Link className="book-secondary" to="/library/return"><ArrowDownLeft size={18}/>Return a book</Link>
      <Link className="book-secondary" to="/library/sales"><Receipt size={18}/>Record sale</Link>
    </div>
    <div className="desk-title"><h2>Borrower register</h2><Link to="/library/history" className="book-link">All history</Link></div>
    {!open.length ? <p>No books are waiting for return.</p> :
      <ul>{[...open].sort((a,b)=>(a.due_date||'9999').localeCompare(b.due_date||'9999')).slice(0,8)
        .map(b=><BookLine key={b.id} book={b} today={today} showReader/>)}</ul>}
    {open.length>8 && <Link to="/library/return" className="book-link">See all {open.length} outstanding books</Link>}
  </>
}
export function LibraryPage(){
  const {profile}=useAuth()
  const {pathname}=useLocation()
  const today=useToday()
  const {data,error,reload}=useDesk<Desk>('desk')
  const open=data?.loans.filter(b=>!b.returned_at)??[]
  return <div className="books library-page" data-desk-role={profile?.role}>
    <div className="desk-title">
      <h1><Library size={26}/>{pathname==='/library'?'Library':tabs.find(t=>t.to===pathname)?.label}</h1>
      <button className="book-link" onClick={reload}><RefreshCw size={16}/>Refresh</button>
    </div>
    <nav className="desk-tabs" aria-label="Library tools">
      {tabs.map(t=><Link key={t.to} to={t.to} aria-current={pathname===t.to?'page':undefined}>{t.label}</Link>)}
      {profile?.role==='hod'&&<Link to="/hod/librarians">Librarians</Link>}
    </nav>
    {error?<ActionFeedback message={error}/>:!data?<p>Loading library…</p>:
      pathname==='/library/issue'?<Issue readers={data.readers} reload={reload} today={today}/>:
      pathname==='/library/return'?<Returns loans={open} reload={reload} today={today}/>:
      pathname==='/library/sales'?<Sell reload={reload}/>:
      pathname==='/library/history'?<History loans={data.loans} sales={data.sales} today={today}/>:
      <Overview open={open} data={data} today={today}/>}
  </div>
}
