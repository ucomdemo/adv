import {icon} from './icons.js'
import {stages} from './missions.js'

const get=id=>document.getElementById(id)
const speeds=[1,2,.5]
const seconds=6

export function createWalk(arrive) {
  const distance=get('distance'),play=get('walking'),view=get('viewpoint')
  const pauseIcon='<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="2"/><rect x="14" y="4" width="5" height="16" rx="2"/></svg>'
  const state={active:false,progress:0,overview:false,direction:1,replay:false,leg:0}
  let pace=0,automatic=true,manual=0,heldAt=0,prev=0,frame
  get('skip').innerHTML='跳過移動'+icon('skip')
  get('back-step').innerHTML=icon('back')
  get('forward-step').innerHTML=icon('next')

  function controls() {
    play.innerHTML=automatic?pauseIcon+'暫停':icon('play')+'繼續走'
    get('pace').textContent='速度 '+speeds[pace]+'×'
    view.innerHTML=(state.overview?icon('target'):icon('screen'))+(state.overview?'拉近':'拉遠')
    view.title=state.overview?'拉近步行鏡頭':'拉遠步行鏡頭'
  }
  function showProgress() {
    const pct=(state.progress*100).toFixed(1)+'%'
    distance.value=Math.round(state.progress*1000)
    distance.setAttribute('aria-valuetext',Math.round(state.progress*100)+'%')
    distance.style.setProperty('--covered',pct)
  }
  function stop() {
    state.active=false
    state.replay=false
    manual=0
    cancelAnimationFrame(frame)
  }
  function finish() {
    if(!state.active)return
    stop()
    arrive(state.leg)
  }
  function update(ms) {
    if(!state.active)return
    const dt=Math.min(.111,(ms-prev)/1000)
    prev=ms
    const direction=manual||(automatic?1:0)
    if(direction&&!document.hidden) {
      state.progress=Math.min(1,Math.max(0,state.progress+dt*direction*speeds[pace]/seconds))
      showProgress()
      if(state.progress>=1){finish();return}
    }
    frame=requestAnimationFrame(update)
  }
  function start(leg,progress=0,replay=false) {
    stop()
    state.active=true
    state.leg=leg
    state.replay=replay
    state.progress=progress
    state.direction=1
    automatic=true
    get('origin').textContent=leg?stages[leg-1].name:'起點'
    get('goal').textContent=stages[leg].name
    controls()
    showProgress()
    prev=performance.now()
    frame=requestAnimationFrame(update)
  }
  function toggle() {
    manual=0
    automatic=!automatic
    if(automatic)state.direction=1
    controls()
  }
  function hold(direction) {
    automatic=false
    heldAt=state.progress
    manual=direction
    state.direction=direction
    controls()
  }
  function release() {
    // Short taps should still take a step, even between animation frames.
    if(state.active&&manual&&Math.abs(state.progress-heldAt)<.026) {
      state.progress=Math.min(1,Math.max(0,heldAt+manual*.026))
      showProgress()
      if(state.progress===1)finish()
    }
    manual=0
  }

  get('skip').onclick=finish
  play.onclick=toggle
  get('pace').onclick=()=>{pace=(pace+1)%speeds.length;controls()}
  view.onclick=()=>{state.overview=!state.overview;controls()}
  distance.oninput=()=>{
    automatic=false
    manual=0
    const next=Number(distance.value)/1000
    state.direction=next>=state.progress?1:-1
    state.progress=next
    controls()
    showProgress()
  }
  distance.onchange=()=>{if(state.progress>=1)finish()}

  for(const [id,dir] of [['back-step',-1],['forward-step',1]]) {
    const button=get(id)
    button.onpointerdown=e=>{
      if(e.button!==0)return
      button.setPointerCapture(e.pointerId)
      hold(dir)
    }
    button.onlostpointercapture=release
    button.onpointercancel=release
    button.onclick=e=>{
      if(e.detail===0){
        hold(dir)
        release()
      }
    }
  }
  const directions={ArrowLeft:-1,ArrowRight:1}
  document.addEventListener('keydown',e=>{
    if(!state.active||state.replay||e.altKey||e.metaKey||e.ctrlKey)return
    if(directions[e.key]||e.key===' '){
      e.preventDefault()
      if(e.repeat)return
      if(directions[e.key])hold(directions[e.key])
      else toggle()
    }
  })
  document.addEventListener('keyup',e=>{if(state.active&&directions[e.key]===manual)release()})
  window.addEventListener('blur',release)
  return {state,start,stop,finish}
}
