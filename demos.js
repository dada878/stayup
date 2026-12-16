// Only the selected desktop runs, and only while it is actually on screen.
const desktop=get('.desktop')
const demos=[...desktop.querySelectorAll('.mock')]
const tabs=[...document.querySelectorAll('.choices button')]
const captions=[
  ['下載完成後才允許休眠','Sleep after the transfer'],
  ['螢幕保持亮著','Display stays on'],
  ['剪輯影片時保持清醒','Awake while editing'],
  ['低電量保護已開啟','Battery protection on']
]
let selected=0, visible=false, start=0, timer=0
function paintDemo(){
  const mock=demos[selected]
  const ms=reduced.matches ? (selected===3?2700:2100) : (performance.now()-start)%5300
  const p=clamp(ms/(selected===3?2200:2900))
  const percent=Math.floor(12+88*p)
  const battery=Math.floor(47-32*p)
  const done=(selected===0&&percent===100)||(selected===3&&battery<20)
  const local=(zh,en)=>english?en:zh
  desktop.classList.toggle('done',done)
  get('.status span').textContent=done?local('允許休眠','Sleep allowed'):local('保持清醒','Awake')
  get('.notice').textContent=done
    ? (selected===0?local('✓ 影片已下載，可恢復休眠','✓ Saved · Sleep allowed'):local('低於 20%，已停止防休眠','Below 20% · Session ended'))
    :captions[selected][Number(english)]
  if(selected===1){
    mock.querySelectorAll('.slides div').forEach((slide,i)=>{
      const reveal=i===0?1:clamp((ms-i*1380)/510)
      slide.style.transform='translateX('+((1-reveal)**3*100)+'%)'
    })
  }else{
    const value=selected===3?battery:percent
    mock.querySelector('output').textContent=value+'%'
    mock.querySelector('.meter i').style.transform='scaleX('+value/100+')'
    if(selected===0)mock.querySelector('.line span').textContent=done?local('下載完成','Downloaded'):local('下載中','Downloading')
    if(selected===2)transfer(mock,percent,percent===100,true)
  }
}
function playDemo(){
  clearInterval(timer)
  desktop.classList.toggle('running',visible&&!reduced.matches)
  start=performance.now()
  paintDemo()
  if(!visible)return
  if(!reduced.matches)timer=setInterval(paintDemo,50)
}
tabs.forEach((button,i)=>button.onclick=()=>{
  selected=i
  tabs.forEach((tab,k)=>tab.setAttribute('aria-pressed',i===k))
  demos.forEach((mock,k)=>mock.hidden=i!==k)
  playDemo()
})
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  playDemo()
},{threshold:.15}).observe(desktop)
playDemo()
lang.addEventListener('click',paintDemo)
reduced.addEventListener('change',playDemo)

// Scroll through the three phases of the lid demonstration.
const lid=get('#lid'),rig=get('.rig'),studio=get('.studio')
const staticRig=matchMedia('(prefers-reduced-motion:reduce),(max-height:529px)')
const keys=rig.querySelector('.keys')
for(let i=0;i<78;i++)keys.append(document.createElement('i'))
// Both examples use the same original desktop chat layout. All files are illustrative.
const recipes=[
  {
    title:['發票報表','Invoice report'],
    prompt:['整理各資料夾的發票，做成報表','Make a report from my invoices'],
    steps:[['掃描資料夾','Scan folders'],['讀取發票','Read invoices'],['分類並加總','Group and total'],['製作報表','Create report']],
    file:['發票報表.xlsx','Invoices.xlsx']
  },
  {
    title:['旅行影片','Travel video'],
    prompt:['把旅行片段剪成一支短片','Make a travel reel from my clips'],
    steps:[['匯入影片','Import clips'],['挑選精彩片段','Pick highlights'],['加上字幕','Add captions'],['輸出影片','Export video']],
    file:['旅行短片.mp4','Travel.mp4']
  }
]
for(const job of document.querySelectorAll('.job')){
  job.innerHTML=`<aside><div class="traffic"><i></i><i></i><i></i></div><b></b><div class="thread"></div><div></div><div></div><div></div></aside>
    <div class="chat"><div class="prompt"></div>
      <div class="agent-name">Agent <output></output></div>
      <div class="steps">${'<div><i></i><span></span><small></small></div>'.repeat(4)}</div>
      <div class="meter"><i></i></div><div class="result"></div>
    </div>`
}
const shut=rig.cloneNode(true),after=rig.cloneNode(true)
const stages=[
  ['在咖啡廳，把發票交給 Agent','At the café, ask your agent to sort the invoices'],
  ['闔上 Mac，Agent 繼續整理','Lid closed, your agent keeps working'],
  ['到了餐廳，報表也好了','At dinner, your report is ready']
]
const title=get('.description h2'),floating=get('.floating')
const cool=get('.cool'),evening=get('.evening')
let lastStage=-1
function showStep(index){
  const key=index+Number(english)*3
  if(lastStage===key)return
  lastStage=key
  title.textContent=stages[index][Number(english)]
  for(const animation of title.getAnimations())animation.cancel()
  if(!staticRig.matches)title.animate(
    [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
    {duration:440,easing:'cubic-bezier(.2,.7,.2,1)'})
}
function transfer(node,value,complete=false,video=false){
  const count=Math.floor(200*clamp((value-21)/47))
  const key=[Math.floor(value),count,complete,english].join('/')
  if(node.dataset.pose===key)return
  node.dataset.pose=key
  const langIndex=Number(english),recipe=recipes[Number(video)]
  const thresholds=[21,68,87,100]
  const labels=english?['Recent',recipe.title[1],'Lunch ideas','Weekend trip','Gift list']:['最近對話',recipe.title[0],'午餐靈感','週末行程','送禮清單']
  for(const job of node.querySelectorAll('.job')){
    if(job.dataset.language!==root.lang){
      job.dataset.language=root.lang
      job.querySelectorAll('aside b,aside div:not(.traffic)').forEach((item,i)=>item.textContent=labels[i])
      job.querySelector('.prompt').textContent=recipe.prompt[langIndex]
      job.querySelectorAll('.steps span').forEach((item,i)=>item.textContent=recipe.steps[i][langIndex])
    }
    job.querySelector('output').textContent=Math.floor(value)+'%'
    job.querySelector('.meter i').style.transform='scaleX('+value/100+')'
    job.querySelectorAll('.steps div').forEach((row,i)=>{
      const done=value>=thresholds[i]
      const active=!done && (i===0 || value>=thresholds[i-1])
      row.className=done?'checked':active?'working':''
      row.firstElementChild.textContent=done?'✓':''
      row.lastElementChild.textContent=i===1&&!video&&(active||done)?count+' / 200':''
    })
    const result=job.querySelector('.result')
    const folders=english?['Desktop','Downloads','Documents']:['桌面','下載項目','文件']
    const status=video?['Lake_01.mov','Sunset_04.mov','Captions','Travel.mp4'][thresholds.findIndex(n=>value<n)]:
      value<21?folders[Math.floor(value/7)]:value<68?'INV-'+String(count+1).padStart(3,'0')+'.pdf':
      value<87?(english?'Travel · Meals · Office':'交通 · 餐飲 · 辦公用品'):(english?'Saving…':'儲存中…')
    result.textContent=complete?recipe.file[langIndex]:status
  }
  node.classList.toggle('complete',complete)
}
let inStudio=false,lidFrame=0,previous=0,progress=12,lastScroll=-1
function smooth(value){
  const p=clamp(value)
  return p*p*(3-2*p)
}
function updateLid(now){
  if(staticRig.matches||!inStudio)return
  const bounds=lid.getBoundingClientRect()
  const scroll=clamp(-bounds.top/(bounds.height-innerHeight))
  if(scroll!==lastScroll){
    lastScroll=scroll
    const closed=smooth(scroll/.34)*smooth((.96-scroll)/.26)
    const show=smooth((closed-.55)/.45)
    const drift=Math.sin(Math.PI*scroll)
    rig.style.setProperty('--angle',106*(1-closed)+'deg')
    rig.style.setProperty('--glow',show)
    rig.style.setProperty('--travel',drift)
    floating.style.opacity=show
    floating.style.transform='translateY('+((1-show)*4+drift)+'cqw) scale('+(.96+show*.04)+')'
    cool.style.opacity=smooth(scroll/.42)
    cool.style.transform='translate3d('+(scroll-.5)*12+'%,0,0)'
    evening.style.opacity=smooth((scroll-.58)/.42)
  }
  showStep(scroll<.24?0:scroll<.83?1:2)
  const delta=Math.min(80,now-previous)
  previous=now
  const complete=scroll>=.83
  progress=complete?100:Math.min(97,28+scroll*102,Math.max(progress+delta*.003,12+scroll*102))
  if(scroll<.03 && progress>35)progress=12
  transfer(rig,progress,complete)
  lidFrame=requestAnimationFrame(updateLid)
}
function runLid(){
  cancelAnimationFrame(lidFrame)
  lastScroll=-1
  studio.classList.toggle('in-view',inStudio&&!staticRig.matches)
  if(staticRig.matches){
    for(const n of [rig,cool,evening,floating])n.removeAttribute('style')
    rig.after(shut,after)
    transfer(shut,64)
    transfer(rig,12)
    transfer(after,100,true)
    showStep(0)
    title.textContent=english?'Close your Mac and come back to a finished report':'闔上 Mac，再打開時報表已經好了'
    lastStage=-1
  }else{
    after.remove()
    shut.remove()
    if(inStudio)lidFrame=requestAnimationFrame(updateLid)
  }
}
new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)progress=12
  inStudio=entry.isIntersecting
  runLid()
}).observe(lid)
lang.addEventListener('click',()=>{lastStage=-1;runLid()})
staticRig.addEventListener('change',runLid)
runLid()
