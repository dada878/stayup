const root = document.documentElement
const get = selector => document.querySelector(selector)
const preview = get('#preview')
const lang = get('#lang')
const mode = get('#mode')
const translations = [...document.querySelectorAll('[data-en]')].map(node => [node, node.textContent])
let english = false
let awake = true
let minutes = 60
const presets = [...document.querySelectorAll('[data-min]')]
const logo = get('.brand-eye')
const favicon = get('link[rel=icon]')
function render() {
  const dark = root.dataset.mode === 'dark'
  root.lang = english ? 'en' : 'zh-Hant'
  document.title = english ? 'StayUp — Lid closed, AI still running' : 'StayUp — 闔上 Mac，AI 繼續跑'
  for (const [node, zh] of translations) node.textContent = english ? node.dataset.en : zh
  lang.lang = english ? 'zh-Hant' : 'en'
  get('#lang span').textContent = english ? '繁中' : 'EN'
  mode.ariaLabel = english ? 'Toggle color theme' : '切換深淺色'
  mode.setAttribute('aria-pressed', dark)
  preview.ariaLabel = english ? 'Tap to stay awake · StayUp preview' : '點一下保持清醒，預覽 StayUp 防休眠開關'
  preview.setAttribute('aria-pressed', awake)
  logo.classList.toggle('closed',!awake)
  favicon.href = 'assets/DockIcon'+(awake?'On':'Off')+'.png'
  get('.durations').ariaLabel = english?'Choose a duration':'選擇防休眠時長'
  for(const button of presets){
    const n=Number(button.dataset.min)
    button.setAttribute('aria-pressed',awake && minutes===n)
    button.ariaLabel=english?(n===0?'∞ Indefinitely':button.textContent):button.textContent
  }
  get('.window img').src = 'assets/'+root.lang+'-'+(dark?'dark':'light')+'-'+(awake?'on':'off')+'.png'
}
try { english = localStorage.language === 'en' } catch {}
render()
lang.onclick = () => {
  english = !english
  render()
  try { localStorage.language = root.lang } catch {}
}
mode.onclick = () => {
  root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark'
  render()
  try { localStorage.mode = root.dataset.mode } catch {}
}
function startDemo(on,duration){
  awake=on
  minutes=duration
  deadline=Date.now()+minutes*60000
  render()
  tick()
  camera()
}
preview.onclick = () => startDemo(!awake,minutes)
for(const button of presets)button.onclick=()=>startDemo(true,Number(button.dataset.min))
get('.conditions').onclick=()=>{get('#requirements').open=true}
if(location.hash==='#requirements')get('#requirements').open=true
get('.meta a').onclick = () => {get('#install').open = true}
if (location.hash === '#install') get('#install').open = true

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const world = get('.world')
const orb = get('.orb')
const hero = get('.hero')
const intro = get('.intro')
const stage = get('.stage')
const header = get('header')
const elapsed = get('.elapsed')
const displays = [...document.querySelectorAll('.digits')]
const planes = []
// Source crop in the 900-unit illustration, then vertical travel and zoom.
for(const [name,start,end,travel,zoom] of [
  ['sky',0,700,0,0],['air',0,550,-4,.04],['far',380,900,2,.03],
  ['mid',410,900,4,.07],['near',470,900,6,.12],['lake',665,900,3,.09],
  ['bank',525,750,4,.19],['forest',480,900,0,.29]
]){
  const node = document.createElement('div')
  node.className = 'plane'
  node.style.top = start/9+'%'
  node.style.height = (end-start)/9+'%'
  const images = ['light','dark'].map(mode=>{
    const img = document.createElement('div')
    img.style.backgroundImage = 'url(assets/'+mode+'-'+name+'.webp)'
    node.append(img)
    return img
  })
  world.append(node)
  if(name==='air')world.append(orb)
  planes.push({node,images,travel,zoom,name})
}

let deadline = Date.now()+minutes*60000
function tick(){
  const seconds = awake ? Math.max(0,Math.ceil((deadline-Date.now())/1000)) : 0
  const time = awake && minutes===0 ? "∞" : [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
    .map(n=>String(n).padStart(2,'0')).join(':')
  for(const box of displays){
    if(box.children.length!==time.length){
      box.replaceChildren(...Array.from(time,()=>document.createElement('i')))
      if(!reduced.matches)box.animate([{opacity:0,transform:'rotateX(-70deg)'},{opacity:1,transform:'none'}],{duration:350})
    }
    Array.from(box.children).forEach((slot,i)=>{
      const old = slot.lastElementChild
      if(old?.textContent===time[i])return
      const digit=document.createElement('b')
      digit.textContent=time[i]
      if(!old || reduced.matches || !awake || (box.parentNode===elapsed && scrollY<range*.31)){ slot.replaceChildren(digit);return }
      slot.append(digit)
      const opts={duration:390,easing:'cubic-bezier(.23,.8,.29,1)'}
      old.animate([{transform:'none'},{transform:'translateY(-105%) rotateX(65deg)',opacity:0}],opts).onfinish=()=>old.remove()
      digit.animate([{transform:'translateY(95%) rotateX(-65deg)',opacity:0},{transform:'none',opacity:1}],opts)
    })
  }
  if(!seconds && awake && minutes!==0){awake=false;render();camera()}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
tick()
setInterval(()=>{if(awake && minutes && !document.hidden)tick()},1000)

const clamp = value=>Math.max(0,Math.min(1,value))
let frame=0,range=0,height=0,lastPose=''
function measure(){
  height=hero.offsetHeight
  range=get('.journey').offsetHeight-height
  camera()
}
function camera(){
  frame=0
  const p=range>0&&!reduced.matches?clamp(scrollY/range):0
  const dark=root.dataset.mode==='dark'
  const pose=[p,dark,awake,minutes,english,height,innerWidth].join('/')
  if(pose===lastPose)return
  lastPose=pose
  const blend=clamp((p-.15)/.7)
  const night=dark?1-blend:blend
  for(const {node,images,travel,zoom,name} of planes){
    node.style.transform='translate3d(0,'+travel*p+'%,0) scale('+(1+zoom*p)+')'
    images[1].style.opacity=night
    if(name==='air')images[0].style.opacity=1-night
  }
  orb.style.setProperty('--night',night)
  orb.style.transform='translate(-50%,-50%) translateY('+(-height*(innerWidth < 761 ? .34 : .21)*p)+'px) scale('+(1+.32*p)+')'
  header.style.transform='translateY('+(-115*clamp(p*3))+'%)'
  intro.style.transform='translateY('+(-height*.25*p)+'px) scale('+(1-p*.1)+')'
  intro.style.opacity=1-clamp(p*2.6)
  intro.inert=p>.4
  header.inert=p>.4
  stage.style.transform='translateX(-50%) translateY('+(-height*.13*p)+'px) scale('+(1+p*.08)+')'
  elapsed.style.opacity=clamp((p-.31)*2.4)
  elapsed.style.transform='translateY('+((1-p)*62)+'px)'
  elapsed.classList.toggle('day',dark)
  const label=awake?(minutes===0?(english?'Indefinitely':'無限期'):(english?'Time remaining':'剩餘時間')):(english?'Session ended':'已結束防休眠')
  if(elapsed.firstElementChild.textContent!==label)elapsed.firstElementChild.textContent=label
}
addEventListener('scroll',()=>{if(!frame && scrollY<range+height*2)frame=requestAnimationFrame(camera)},{passive:true})
addEventListener('resize',measure)
reduced.addEventListener('change',()=>{
  if(reduced.matches)for(const box of displays)for(const a of box.getAnimations({subtree:true}))a.finish()
  measure()
})
mode.addEventListener('click',camera)
lang.addEventListener('click',camera)
measure()

const entrance=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    const node=entry.target
    entrance.unobserve(node)
    if(!reduced.matches)node.classList.add('reveal')
  }
},{threshold:.1})
document.querySelectorAll('h2,article,.choices button,details,footer').forEach(node=>{
  if(node.matches('article,details'))node.style.setProperty('--delay',Array.from(node.parentNode.children).indexOf(node)*.08+'s')
  entrance.observe(node)
})
