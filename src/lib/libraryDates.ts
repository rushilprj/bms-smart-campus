const india = 'Asia/Kolkata'
const dayPart = new Intl.DateTimeFormat('en-CA',{timeZone:india,year:'numeric',month:'2-digit',day:'2-digit'})
const displayDate = new Intl.DateTimeFormat('en-IN',{timeZone:india,day:'numeric',month:'short',year:'numeric'})
const displayTime = new Intl.DateTimeFormat('en-IN',{timeZone:india,day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
export function localDay(stamp: string | Date = new Date()) {
  const parts = dayPart.formatToParts(new Date(stamp))
  return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-')
}
export const stamp = (date:string) => displayTime.format(new Date(date))
export const due = (date:string | null) => date ? displayDate.format(new Date(date)) : 'None'
export function lateDays(row: {due_date:string | null,returned_at:string | null},today=localDay()) {
  if (!row.due_date) return 0
  const end = row.returned_at ? localDay(row.returned_at) : today
  return Math.max(0,(Date.parse(end)-Date.parse(row.due_date))/86400000)
}
export function saleTotal(price:string, quantity:string) {
  return Math.round(Number(price)*100)*Number(quantity)/100
}
export const rupees = (amount:number) => amount.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
