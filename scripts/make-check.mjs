import { checkPublicData, readConfig } from './check-connection.mjs'
import { writeFileSync } from 'node:fs'
const config = readConfig()
const controls = { auth:'Authentication service', courses:'BRS course', semesters:'Semesters 1–8', cms_banners:'Campus banners', notices:'Public notices' }
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src ${config.url}; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>BMS · Supabase connection</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f3f6f2;color:#123d31;font:16px/1.55 system-ui,sans-serif;display:grid;min-height:100vh;align-content:center;padding:clamp(12px,4vw,55px)}
main{width:min(640px,100%);min-width:0;margin:auto;padding:clamp(18px,5vw,40px);border:1px solid #d4e1d9;border-top:4px solid #bc954d;border-radius:17px;background:white;box-shadow:0 12px 46px #163e3010}
header{font-size:11px;font-weight:750;letter-spacing:.14em;text-transform:uppercase;color:#526f62}
h1{margin:12px 0 10px;font:normal clamp(28px,5vw,40px)/1.08 Georgia,serif;letter-spacing:-.025em}
p{font-size:14px;margin:10px 0;color:#48645a}
dl{margin:22px 0}
dl div{display:flex;gap:8px;align-items:baseline;justify-content:space-between;border-top:1px solid #dee9e2;padding:13px 0;font-size:14px}
dt{font-weight:600}dd{margin:0;text-align:right;color:#61776d;max-width:52%;font-size:13px}
dd.done{color:#146249;font-weight:600}
#result{padding:14px 16px;border-radius:9px;background:#eef4f0;overflow-wrap:anywhere}
#result.ok{background:#e6f6e9;color:#105739}
#result.warn{background:#fff1dc;color:#713a10}
button{display:block;width:100%;background:#145a43;color:white;border:none;border-radius:9px;padding:15px;font:600 15px system-ui;cursor:pointer;margin-top:16px}
button:disabled{opacity:.65}
small{display:block;margin-top:14px;color:#62746c;font-size:12px;text-align:center}
</style>
</head>
<body>
<main>
<header>B. M. Shah Mahavidyalaya · Ziliya</header>
<h1>Supabase connection</h1>
<p>Check whether this device can reach the college portal’s public services. This check reads public data only.</p>
<dl>${Object.entries(controls).map(([id,name])=>'<div><dt>'+name+'</dt><dd id="'+id+'">Waiting</dd></div>').join('')}</dl>
<p id="result" role="status" aria-live="polite">Open in Chrome or Edge with internet access. If the check does not start, download this file and open it in your browser.</p>
<button type="button" id="retry">Check connection</button>
<small>No student details or passwords are requested. This does not test sign-in or registration.</small>
<noscript>Enable JavaScript for the connection check.</noscript>
</main>
<script>
${checkPublicData.toString()}
const config=${JSON.stringify(config)}
const byId=id=>document.getElementById(id)
const statusLine=byId('result'),button=byId('retry')
async function run(){
  if(button.disabled)return
  button.disabled=true
  button.textContent='Checking…'
  statusLine.className=''
  statusLine.textContent='Reading the configured Supabase project…'
  const rows=Array.from(document.querySelectorAll('dd'))
  for(const row of rows){row.textContent='Checking…';row.className=''}
  try{
    statusLine.textContent=await checkPublicData(config,fetch,(id,message)=>{
      byId(id).textContent=message
      byId(id).className='done'
    })
    statusLine.className='ok'
  }catch(error){
    statusLine.textContent=error.name==='TypeError' || error.name==='TimeoutError'
      ? 'Unable to reach one or more services. Check the network and project address, or use the Node connection check included with the portal.'
      : error.message
    statusLine.className='warn'
  }finally{
    for(const row of rows)if(!row.className)row.textContent='Unverified'
    button.textContent='Check again'
    button.disabled=false
  }
}
button.onclick=run
run()
</script>
</body></html>`
writeFileSync(new URL('../../BMS_Supabase_Check.html',import.meta.url),html)

