// Only the roster data is encrypted. The link's fragment stays in the browser.
// The key is saved on this device only after the roster authenticates.
const container=document.getElementById('screen')
const storageName='private-roster:'+new URL('.',location.href).pathname
const incoming=location.hash.slice(1)
if(incoming)history.replaceState(null,'',location.pathname+location.search)
let saved=''
try{saved=localStorage.getItem(storageName)||''}catch{}
async function start(token){
 const key=token.trim().split('#').at(-1)
 if(!/^[A-Za-z0-9_-]{43}$/.test(key))return locked('Use your full private link or its access code.')
 let pack
 try{
  const bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0))
  const secret=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt'])
  const result=await fetch('./league.bin')
  if(!result.ok)throw Error('Roster unavailable')
  const data=await result.arrayBuffer()
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},secret,data.slice(12))
  pack=JSON.parse(new TextDecoder().decode(plain))
  if(pack.teams?.length!==32)throw Error('Invalid league')
 }catch{
  return locked('Could not open the roster. Check the link and connect for the first visit.')
 }
 try{localStorage.setItem(storageName,key)}catch{}
 globalThis.__retroNFL=pack
 try{await import('./game.js')}catch{
  container.textContent='The game could not load. Reconnect and reload this tab.'
 }
}
function locked(reason=''){
 container.innerHTML='<form class="panel pad stack" style="max-width:420px;margin:12vh auto"><h1 class="page-title">Private game</h1><p class="info">Open the link from your launch card, or paste your access code below.</p><label class="form-row">Private link or code<input name="key" type="password" required maxlength="500" autocapitalize="none" spellcheck="false" autocomplete="off"></label><p class="red" role="status"></p><button type="submit" class="btn primary">Open game</button></form>'
 const form=container.querySelector('form')
 form.querySelector('[role=status]').textContent=reason
 form.onsubmit=e=>{e.preventDefault();form.querySelector('button').disabled=true;start(form.elements.key.value)}
}
if(incoming||saved)start(incoming||saved)
else locked()
