import {parseList,match,baseline,csv} from './demo.mjs'
const $=s=>document.querySelector(s)
const el=(tag,value)=>{const node=document.createElement(tag);node.textContent=value;return node}
const remote=document.body.dataset.engine==='service'
let catalog=[], source='sample', output=[], revision=0
const msg=t=>$('#status').textContent=t
function reset(){
  revision++
  $('#results').hidden=true
  $('#mix').disabled=!catalog.length
  msg('')
}
function select(id){
  source=id
  for(const button of document.querySelectorAll('.tabs button'))button.setAttribute('aria-pressed',button.id===id)
  $('#crate').hidden=id!=='sample'
  $('#songs').hidden=id==='sample'
  $('#note').textContent=id==='sample'?'Try the curated collection or add your own list.':'Up to 500 songs. Only titles in the sample catalog can match.'
  reset()
  if(id!=='sample')$('#songs').focus()
}
$('#sample').onclick=()=>select('sample')
$('#paste').onclick=()=>select('paste')
$('#upload').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  reset()
  try{
    if(file.size>500000) throw Error('Files must be under 500 KB.')
    const data=await file.text()
    parseList(data)
    $('#songs').value=data
    select('upload')
    $('#note').textContent=file.name+' · Only catalog titles can match.'
  }catch(err){msg(err.message)}
}
$('#mixer').oninput=reset
for(const button of document.querySelectorAll('[data-q]'))button.onclick=()=>{
  $('#mood').value=button.dataset.q
  reset()
  $('#mood').focus()
}
function show(title,items){
  $('#dialogTitle').textContent=title
  $('#info').replaceChildren(...items.map(s=>el('p',s)))
  $('dialog').showModal()
  $('dialog').scrollTop=0
}
$('#help').onclick=()=>show('How it works',[
  'Pick the sample or paste titles, one per line. Add artists as Title - Artist. Upload TXT, CSV (title,artist) or JSON arrays of titles or objects with title and artist.',
  'This preview only recognizes the '+catalog.length+' songs in View. It uses editorial tags. Missing evidence blocks strict filters.',
  'Try “happy and romantic”, “sukoon wale hindi gaane”, “energetic, no rap” or “calm, no artist "Coldplay"”. Exclude an exact song with no title "Yellow". Put preferences first, then filters.',
  'Tags: '+[...new Set(catalog.flatMap(s=>s.tags))].sort().join(', '),
  remote?'Only matched catalog titles and your mood go to this server.':'Your list and mood stay in this browser. Spotify opens only when you follow a search link.'
])
$('#view').onclick=()=>show('Across the dial',catalog.map(s=>s.title+' — '+s.artist))
$('#close').onclick=()=>$('dialog').close()
$('#save').onclick=()=>{
  const a=el('a','')
  a.download='moodify.csv'
  a.href=URL.createObjectURL(new Blob([csv(output)],{type:'text/csv'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('#mixer').onsubmit=async e=>{
  e.preventDefault()
  reset()
  const id=revision
  $('#mix').disabled=true
  msg('Checking your list…')
  try{
    const rows=source==='sample'?catalog:parseList($('#songs').value)
    const {songs,missing}=match(rows,catalog)
    const query=$('#mood').value.trim()
    if(!query)throw Error('Describe your mood first.')
    if(remote){
      const res=await fetch('./api/rank',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({titles:songs.map(s=>s.title),query}),signal:AbortSignal.timeout(10000)})
      const body=await res.json()
      if(!res.ok)throw Error(typeof body.detail==='string'?body.detail:'Check the mood and try again.')
      if(id!==revision)return
      output=body.results
    }else output=baseline(songs,query,catalog)
    msg('')
    $('#summary').textContent=songs.length+' unique songs identified from '+rows.length+' entries. '+output.length+' match your request.'+(!output.length?' Try a broader mood or check your filters.':'')
    $('#save').hidden=!output.length
    $('ol').replaceChildren(...output.map(s=>{
      const row=el('li',''), link=el('a',s.title+' ↗')
      link.href='https://open.spotify.com/search/'+encodeURIComponent(s.title+' '+s.artist)
      link.target='_blank'
      link.rel='noopener noreferrer'
      row.append(link,el('span',s.artist+' · '+s.tags.join(' · ')))
      return row
    }))
    $('#missing').hidden=!missing.length
    $('summary').textContent=missing.length+' unmatched entries'
    $('ul').replaceChildren(...missing.map(t=>el('li',t)))
    $('#results').hidden=false
    $('#heading').focus()
  }catch(err){if(id===revision)msg(err.message)}
  finally{if(id===revision)$('#mix').disabled=false}
}
try{
  catalog=await (await fetch('./catalog.json')).json()
  $('#count').textContent=catalog.length+' tracks · Hindi & English'
  $('#mode').textContent=remote?'Private service · Sample catalog':'Browser demo · Local tag matching'
  reset()
}catch{msg('Could not load the catalog. Refresh to retry.')}
