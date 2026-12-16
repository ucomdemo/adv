const tunes={
  tap:[659,880],
  jump:[587,784,1175],
  depart:[392,523,659,784],
  correct:[659,988,1319],
  learn:[494,392],
  win:[523,659,784,1047,784,1047,1319,1568]
}
let context
export function play(cue) {
  if(!window.AudioContext)return
  context??=new AudioContext()
  if(context.state==='suspended') context.resume().catch(()=>{})
  if(cue==='step'){
    const tone=context.createOscillator(),level=context.createGain()
    const now=context.currentTime
    tone.frequency.setValueAtTime(214,now)
    tone.frequency.exponentialRampToValueAtTime(69,now+.068)
    level.gain.setValueAtTime(.044,now)
    level.gain.exponentialRampToValueAtTime(.0001,now+.098)
    tone.connect(level).connect(context.destination)
    tone.start(now)
    tone.stop(now+.105)
    return
  }
  tunes[cue].forEach((hz,i)=>{
    const time=context.currentTime+.025+i*(cue==='win'?.137:.087)
    const osc=context.createOscillator()
    const gain=context.createGain()
    osc.type='sine'
    osc.frequency.value=hz
    osc.connect(gain).connect(context.destination)
    gain.gain.setValueAtTime(.0001,time)
    gain.gain.exponentialRampToValueAtTime(.103,time+.013)
    gain.gain.exponentialRampToValueAtTime(.0001,time+.402)
    osc.start(time)
    osc.stop(time+.45)
  })
}
