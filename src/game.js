import {createWorld} from './world.js'
import {icon} from './icons.js'
import {stages,questions,score,validRun} from './missions.js'
import {play} from './audio.js'
import {createWalk} from './walk.js'
import {createFlatWorld} from './flat.js'

const $=id=>document.getElementById(id)
$('pins').innerHTML=stages.map(()=>'<button class="pin"></button>').join('')
$('hint').innerHTML=icon('drag')+'拖曳旋轉<i></i>'+icon('mouse')+'滾輪縮放'
$('center').innerHTML=icon('target')+'重設視角'
const pins=Array.from(document.querySelectorAll('.pin'))


const panel=$('panel'),dialog=$('dialog'),storageKey='island-adventure.tw.v1'
let data={},persistent=true,mode='map',run,last,best=0,review,reviewIndex=0
try {data=JSON.parse(localStorage.getItem(storageKey))||{}} catch {persistent=false}
if(validRun(data.run))run=data.run
if(validRun(data.last,true))last=data.last
if(Number.isInteger(data.best)&&data.best>=0&&data.best<=60)best=data.best
let audio=data.audio!==false
let calm=data.calm??matchMedia('(prefers-reduced-motion: reduce)').matches
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({run,last,best,audio,calm}))}
  catch{persistent=false}
}

let noticeId
function notice(text) {
  $('message').textContent=text
  $('message').hidden=false
  clearTimeout(noticeId)
  noticeId=setTimeout(()=>$('message').hidden=true,3100)
}
function cue(name='tap'){
  if(audio)play(name)
}
function tool(button,glyph,label) {
  button.innerHTML=icon(glyph)
  button.title=label
  button.setAttribute('aria-label',label)
}
function syncTools() {
  tool($('sound'),audio?'sound':'silent',audio?'關閉音效':'開啟音效')
  tool($('screen'),document.fullscreenElement?'exit':'screen',document.fullscreenElement?'退出全螢幕':'全螢幕')
  $('screen').hidden=!document.fullscreenEnabled
  document.body.classList.toggle('calm',calm)
}
$('sound').onclick=()=>{audio=!audio;syncTools();save();cue()}
$('screen').onclick=async()=>{
  try {
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {notice('瀏覽器目前無法切換全螢幕。')}
}
document.addEventListener('fullscreenchange',syncTools)
syncTools()
const stageIndex=()=>Math.floor((run?.index??0)/2)
const number=(i,done=false)=>`<span class="num" style="--color:${stages[i].color}">${done?icon('check'):i+1}</span>`
const stageLabel=i=>number(i)+stages[i].name+' '+stages[i].island
const keyName=i=>'ABC'[i]
const focusCard=()=>{
  panel.scrollTop=0
  panel.focus({preventScroll:true})
}
const canvas=$('world')
const walk=createWalk(leg=>{
  if(mode==='quiz'||mode==='result'){
    replayRoute(leg+1)
    return
  }
  if(mode!=='travel')return
  delete run.walk
  save()
  world.goto(stageIndex()+1)
  cue('tap')
  question()
})
const events={
  view:shown=>$('center').hidden=!shown,
  select:visit,
  sound:()=>cue('jump'),
  step:()=>cue('step'),
  walk:walk.state
}
let world
if(canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})) {
  world=createWorld(canvas,pins,events)
} else {
  document.body.classList.add('flat')
  world=createFlatWorld(canvas,pins,events)
  notice('未啟用 WebGL 2，將以平面模式遊玩。')
}
world.reduce(calm)
$('center').onclick=()=>world.center()
$('guide').onclick=()=>mode==='map'?guide():home()
$('start').onclick=launch
$('history').onclick=()=>{if(last)result(last,true)}
pins.forEach((pin,i)=>pin.onclick=()=>visit(i))

function markIsland(index){
  pins.forEach((pin,i)=>{
    if(i===index)pin.setAttribute('aria-current','step')
    else pin.removeAttribute('aria-current')
  })
}
function replayControl(active){
  const button=$('replay')
  button.innerHTML=active?icon('close')+'停止重播':icon('restart')+'重看路線'
  button.setAttribute('aria-pressed',String(active))
}
// Replaying moves only the map character. The quiz and its saved checkpoint stay put.
function replayRoute(leg){
  const goal=mode==='result'?stages.length:stageIndex()+1
  if(leg>=goal){
    walk.stop()
    markIsland(mode==='result'?-1:goal-1)
    world.goto(goal)
    replayControl(false)
    return
  }
  markIsland(leg)
  replayControl(true)
  walk.start(leg,0,true)
  world.goto(leg+1)
}
function stopReplay(){
  if(walk.state.replay)replayRoute(stages.length)
}
$('replay').onclick=()=>walk.state.replay?stopReplay():replayRoute(0)

function setMode(next) {
  mode=next
  document.body.dataset.mode=mode
  $('map').hidden=mode!=='map'
  $('travel').hidden=mode!=='travel'
  panel.hidden=mode!=='quiz'&&mode!=='result'
  $('replay').hidden=panel.hidden
  if(!panel.hidden)replayControl(false)
  $('guide').innerHTML=mode==='map'?icon('guide')+'冒險指南':icon('home')+'回到首頁'
  $('guide').setAttribute('aria-label',mode==='map'?'冒險指南':'回到首頁')
  $('hud').hidden=mode==='map'||mode==='result'
  const answers=mode==='result'?last.answers:run?.answers??[]
  markIsland(mode==='result'||mode==='map'?-1:stageIndex())
  pins.forEach((pin,i)=>{
    const done=answers.length>=(i+1)*2
    pin.innerHTML=number(i,done)+stages[i].name
    pin.disabled=mode!=='map'
    pin.setAttribute('aria-label',`第 ${i+1} 關 ${stages[i].name} ${stages[i].island}${done?' 已完成':''}`)
  })
  if(!$('hud').hidden) {
    const {points,hits}=score(answers)
    $('hud').innerHTML=`${icon('star')}<span>${points} / 60 分</span><div class="dots">${questions.map((_,j)=>`<i class="${j>=answers.length?(j===run.index?'current':''):hits[j]?'right':'miss'}"></i>`).join('')}</div>`
  }
  if(!panel.hidden)panel.className='paper'
}
function saveWalk() {
  if(mode!=='travel'||!walk.state.active||!run)return
  run.walk=walk.state.progress
  save()
}
window.addEventListener('pagehide',saveWalk)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveWalk()})
function home() {
  if(dialog.open)dialog.close()
  saveWalk()
  walk.stop()
  setMode('map')
  world.goto(0)
  $('start').innerHTML=icon('play')+(run?'繼續冒險':'開始冒險')
  $('history').hidden=!last
  $('history').innerHTML=icon('trophy')+'上次成績 '+(last?score(last.answers).points:0)+' 分'
}
function launch() {
  if(dialog.open)dialog.close()
  stopReplay()
  $('message').hidden=true
  if(!run)run={index:0,answers:[],walk:0}
  travel()
}
function travel(){
  const i=stageIndex()
  if(!Number.isFinite(run.walk)||run.walk<0||run.walk>=1) {
    delete run.walk
    save()
    question()
    world.goto(i+1)
    return
  }
  setMode('travel')
  $('destination').innerHTML=number(i)+'前往 '+stages[i].name+' '+stages[i].island
  cue('depart')
  walk.start(i,run.walk)
  world.goto(i+1)
  save()
}
function visit(i) {
  if(mode!=='map'||dialog.open)return
  if(i===stageIndex()){launch();return}
  if((run?.answers.length??0)>=(i+1)*2){showReview(run,i*2);return}
  modal(stageLabel(i),`
    <p>${stages[i].task}</p>
    <p class="info">完成前面的關卡後，小星就會沿著木橋走到這裡。</p>
    <button id="go" class="gold">${icon('play')}${run?'繼續冒險':'從 Chat 出發'}</button>`)
  $('go').onclick=launch
}

function modal(title,content) {
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2>
      <button aria-label="關閉" class="close" id="close">${icon('close')}</button></div>
    <div class="dialog-body">${content}</div>`
  $('close').onclick=()=>dialog.close()
  if(!dialog.open)dialog.showModal()
  world.pause(true)
  dialog.scrollTop=0
}
dialog.addEventListener('close',()=>world.pause(false))
dialog.addEventListener('click',e=>{
  if(e.target===dialog) {
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }
})

function guide() {
  modal(icon('guide')+'冒險指南',`
    <p>跟著機器人小星走訪 3 座空島，用 ChatGPT Desktop App 籌備一場親子觀星夜！</p>
    <div class="itinerary">${stages.map(({name,task},i)=>`<p>${number(i)}<b>${name}</b><span>${task}</span></p>`).join('')}</div>
    <p>小星會沿木橋自動前進。按住方向鍵 ← 或 → 可自己走，放開就停。按空白鍵暫停或繼續。答題時按「重看路線」可從起點重播到目前這一關。</p>
    <p>每關 2 題。點選答案或按 1、2、3 作答。每題答對得 10 分，滿分 60 分。讀完解析按 Enter 繼續。</p>
    <p class="info">${persistent?'進度和成績會保存在這個瀏覽器。':'此瀏覽器無法保存進度，請在本次遊戲中完成挑戰。'}部分版本已整合 Chat 與 Work，這裡依使用情境分關。</p>
    <label class="switch"><input id="calm" type="checkbox" ${calm?'checked':''}>減少動態，保留步行路線</label>
    <div class="actions">${run?'<button id="restart" class="link">重新開始</button>':''}
    <button id="go" class="gold">${icon('play')}${run?'繼續冒險':'開始冒險'}</button></div>`)
  $('calm').onchange=e=>{
    calm=e.target.checked
    world.reduce(calm)
    syncTools()
    save()
  }
  $('go').onclick=launch
  if(run)$('restart').onclick=()=>{
    modal('重新開始冒險？',`<p>本次答題進度會重設，先前完成的成績仍會保留。</p><div class="actions"><button id="cancel" class="link">取消</button><button id="confirm" class="gold">重新開始</button></div>`)
    $('cancel').onclick=guide
    $('confirm').onclick=()=>{run=null;save();launch()}
  }
}

function feedback(q,selected) {
  const correct=selected===q.correct
  return `<div class="feedback ${correct?'positive':'negative'}">
    <h3>${correct?icon('check')+'答對了！ <b>＋10 分</b>':icon('close')+'答錯了，正確答案是 '+keyName(q.correct)}</h3>
    ${correct?'':`<p class="wrong">你的答案 ${keyName(selected)}　${q.choices[selected]}</p>`}
    <p class="solution"><span>${keyName(q.correct)}</span>${q.choices[q.correct]}</p>
    <div class="tip"><h3>${icon('bulb')}答題解析</h3><p>${q.tip}</p></div>
  </div>`
}
function question() {
  setMode('quiz')
  const {index,answers}=run
  const q=questions[index],i=stageIndex(),selected=answers[index],answered=selected!==undefined
  const go=index===5?'查看成績':index%2?'前往 '+stages[i+1].name:'下一題'
  panel.style.setProperty('--color',stages[i].color)
  panel.innerHTML=`
    <div class="panel-top"><h2>${stageLabel(i)}</h2><span>第 ${index%2+1} / 2 題</span></div>
    <p class="prompt">${q.prompt}</p>
    ${answered ? feedback(q,selected)+`<div class="actions"><button class="gold" id="next">${go}${icon('next')}</button></div>` :
    `<div class="answers">${q.choices.map((c,j)=>`<button class="choice" data-choice="${j}"><span>${keyName(j)}</span>${c}</button>`).join('')}</div>`}`
  if(answered)$('next').onclick=nextQuestion
  else panel.querySelectorAll('.choice').forEach((button,j)=>button.onclick=()=>answer(j))
  focusCard()
}
function answer(j) {
  if(mode!=='quiz'||run.answers.length!==run.index)return
  stopReplay()
  run.answers.push(j)
  save()
  const correct=questions[run.index].correct===j
  cue(correct?'correct':'learn')
  if(correct)world.hop(true)
  question()
}
function nextQuestion() {
  if(mode!=='quiz'||run.answers.length!==run.index+1)return
  stopReplay()
  if(run.index===questions.length-1) {
    last=run
    run=null
    best=Math.max(best,score(last.answers).points)
    save()
    result(last,false)
  } else {
    run.index++
    if(run.index%2===0){run.walk=0;travel()}
    else {save();cue();question()}
  }
}
function result(done,history) {
  const {points,count,rate,hits}=score(done.answers)
  setMode('result')
  if(history)world.goto(3)
  else {cue('win');world.finish()}
  panel.classList.add('results')
  panel.innerHTML=`
    <h2>${icon('trophy')}${history?'上次冒險成績':'冒險完成！'}</h2>
    <div class="scores">
      <div><strong>${points}<small> / 60</small></strong>總分</div>
      <div><strong>${count}<small> / 6</small></strong>答對題數</div>
      <div><strong>${rate}<small>%</small></strong>正確率</div>
    </div>
    <div class="review-head"><b>逐題回顧</b><span>最佳成績　${best} 分</span></div>
    <div class="reviews">${stages.map((stage,i)=>`<button class="row" data-review="${i}" aria-label="回顧 ${stage.name}，兩題中答對 ${hits.slice(i*2,i*2+2).filter(Boolean).length} 題">
      <span>${stageLabel(i)}</span><span>${hits.slice(i*2,i*2+2).map(v=>`<i class="${v?'':'empty'}">${icon('star')}</i>`).join('')}${icon('next')}</span>
    </button>`).join('')}</div>
    <div class="actions"><button class="link" id="backMap">${icon('home')}回到地圖</button><button id="again" class="gold">${icon('play')}${run?'繼續冒險':'再玩一次'}</button></div>`
  $('backMap').onclick=home
  $('again').onclick=launch
  panel.querySelectorAll('.row').forEach((r,i)=>r.onclick=()=>showReview(done,i*2))
  focusCard()
}
function showReview(attempt,index) {
  stopReplay()
  review=attempt
  reviewIndex=index
  const q=questions[index],i=Math.floor(index/2)
  modal(stageLabel(i),`
    <p class="prompt">${q.prompt}</p>
    ${feedback(q,review.answers[index])}
    <div class="pager"><button id="prev" class="link" ${index===0?'disabled':''}>${icon('back')}上一題</button>
    <b>${index+1} / ${review.answers.length}</b>
    <button id="more" class="link">${index<review.answers.length-1?'下一題'+icon('next'):'完成回顧'}</button></div>`)
  $('prev').onclick=()=>showReview(review,index-1)
  $('more').onclick=()=>index<review.answers.length-1?showReview(review,index+1):dialog.close()
  $('more').focus({preventScroll:true})
}

document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  if(dialog.open) {
    if(e.key==='ArrowLeft')$('prev')?.click()
    if(e.key==='ArrowRight')$('more')?.click()
    return
  }
  if(e.key==='Escape') {
    if(mode==='map')world.center()
    else home()
  }
  if(mode==='quiz'&&['1','2','3'].includes(e.key))answer(Number(e.key)-1)
  if(e.target.tagName==='BUTTON')return
  if(e.key==='Enter'||e.key===' ') {
    e.preventDefault()
    if(mode==='map')launch()
    else if(mode==='travel')walk.finish()
    else if(mode==='quiz')nextQuestion()
  }
})
home()

