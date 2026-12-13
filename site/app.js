import {parseList,match,baseline,csv} from './demo.mjs'
const $=s=>document.querySelector(s)
const el=(tag,value)=>{const node=document.createElement(tag);node.textContent=value;return node}
const remote=document.body.dataset.engine==='service'
let catalog=[], source='sample', output=[], revision=0
function msg(t){
  $('#status').textContent=t
  if(t.startsWith('Unrecognized word')||t==='Try simpler terms from How it works.'){
    $('#status').textContent='This demo understands short mood tags and filters. Try “calm and dreamy” or “energetic, no rap”. Your original text is still in the box. '
    const guide=el('button','See supported tags')
    guide.type='button'
    guide.onclick=()=>$('#help').click()
    $('#status').append(guide)
  }
}
const chips=[...document.querySelectorAll('[data-q]')]
function reset(){
  revision++
  $('#results').hidden=true
  $('#mix').disabled=!catalog.length
  msg('')
  for(const button of chips)button.setAttribute('aria-pressed',button.dataset.q===$('#mood').value)
}
function select(id){
  source=id
  for(const button of document.querySelectorAll('.tabs button'))button.setAttribute('aria-pressed',button.id===id)
  $('#view').hidden=id!=='sample'
  $('#songs').hidden=id==='sample'
  $('#note').textContent=id==='sample'?'Preview the tracks or add your own list.':'Up to 500 entries. Only titles in the sample catalog can match.'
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
function setMood(value){
  $('#mood').value=value
  reset()
  $('#mood').focus()
}
for(const button of chips)button.onclick=()=>setMood(button.dataset.q)
$('#surprise').onclick=()=>{
  const options=['Fast and happy','Dreamy and romantic','Energetic, no rap','Calm and nostalgic','Sukoon wale Hindi gaane','Uplifting and happy','Sad and slow'].filter(q=>q!==$('#mood').value)
  setMood(options[Math.floor(Math.random()*options.length)])
}
$('#edit').onclick=()=>{
  $('#mood').focus()
  $('#mood').select()
}
function show(title,items){
  $('#dialogTitle').textContent=title
  $('#info').replaceChildren(...items)
  $('dialog').showModal()
  $('dialog').scrollTop=0
}
$('#help').onclick=()=>show('How it works',[
  el('h3','1. Choose a list'),
  el('p','Open Across the dial to explore the '+catalog.length+' supported tracks. Paste one Title - Artist per line or upload TXT, CSV (title,artist) or a JSON array of titles or objects. Up to 500 rows and 500 KB.'),
  el('h3','2. Pick a mood'),
  el('p','Try “happy and romantic” or “sukoon wale Hindi gaane”. This demo matches simple tags. Put exclusions last, like energetic, no rap or calm, no artist "Coldplay". Exclude a song with no title "Yellow".'),
  el('p','Tags: '+[...new Set(catalog.flatMap(s=>s.tags))].sort().join(', ')),
  el('h3','3. Take your mix'),
  el('p','Select a title to search Spotify or export a CSV. Unknown tracks and songs with unverified restrictions stay out of your mix.'),
  el('p',remote?'Only matched titles and your mood go to this server.':'Your list and mood stay in this browser.')
])
function track(s,link=false){
  const row=el('li',''), art=el('span',''), copy=el('div','')
  art.className='art'
  art.dataset.art=catalog.findIndex(item=>item.title===s.title)%4
  copy.className='track'
  const title=el(link?'a':'strong',s.title+(link?' ↗':''))
  if(link){
    title.href='https://open.spotify.com/search/'+encodeURIComponent(s.title+' '+s.artist)
    title.target='_blank'
    title.rel='noopener noreferrer'
    title.setAttribute('aria-label','Search Spotify for '+s.title+' by '+s.artist+' in a new tab')
  }
  copy.append(title,el('span',s.artist))
  row.append(art,copy)
  if(link){
    const tags=el('span',s.tags.filter(t=>!['sung','english','hindi'].includes(t)).slice(0,3).join(' · '))
    tags.className='tags'
    row.append(tags)
  }
  return row
}
$('#view').onclick=()=>{
  const search=el('input',''), list=el('ul',''), count=el('p','')
  search.type='search'
  search.onkeydown=e=>{
    if(e.key==='Escape'){
      e.preventDefault()
      $('dialog').close()
    }
  }
  search.placeholder='Search by song, artist or tag'
  search.setAttribute('aria-label',search.placeholder)
  count.setAttribute('role','status')
  search.oninput=()=>{
    const rows=catalog.filter(s=>[s.title,s.artist,...s.tags].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
    count.textContent=rows.length?rows.length+' of '+catalog.length+' tracks':'Nothing found. Try another title or tag.'
    list.replaceChildren(...rows.map(s=>track(s)))
  }
  search.oninput()
  show('Across the dial',[search,count,list])
  search.focus()
}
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
    $('ol').replaceChildren(...output.map(s=>track(s,true)))
    $('#missing').hidden=!missing.length
    $('summary').textContent=missing.length+' unmatched entries'
    $('#missing ul').replaceChildren(...missing.map(t=>el('li',t)))
    $('#results').hidden=false
    $('#heading').focus({preventScroll:true})
    $('#results').scrollIntoView({block:'start'})
  }catch(err){
    if(id===revision){
      msg(err.message)
      $('#status').scrollIntoView({block:'nearest'})
    }
  }
  finally{if(id===revision)$('#mix').disabled=false}
}
try{
  catalog=await (await fetch('./catalog.json')).json()
  $('#count').textContent=catalog.length+' tracks · Hindi & English'
  $('#view').disabled=false
  $('#mode').textContent=remote?'Private service · Sample catalog':'Your list stays in this browser'
  reset()
}catch{msg('Could not load the catalog. Refresh to retry.')}
