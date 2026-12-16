import {skyTexture} from './sky.js'
import {stages} from './missions.js'
import {Group,CurvePath} from 'three'
import {boardWidth,boardHeight,placeBoard,fitBoard} from './board.js'
import {doorstep,pathSections} from './trails.js'
import boardBytes from './route.webp' with {type:'bytes'}

// Reuse the 3D board projection and paths even when only canvas 2D is available.
export function createFlatWorld(world,pins,{walk,step}) {
  const canvas=document.getElementById('walk-canvas'),detail=canvas.getContext('2d')
  const map=world.getContext('2d'),field=document.getElementById('playfield')
  const ink='#173856'
  let raf,background,leg=-1,lastFoot,board,sky,ctx
  const bases=Array.from({length:4},()=>({base:new Group()}))
  placeBoard(bases)
  const routes=stages.map((_,i)=>{
    const path=new CurvePath()
    pathSections(bases,i,false).forEach(s=>path.add(s))
    return path
  })
  const artwork=new Image()
  artwork.onload=()=>{
    URL.revokeObjectURL(artwork.src)
    if(leg>=0)drawMap()
  }
  artwork.src=URL.createObjectURL(new Blob([boardBytes],{type:'image/webp'}))
  function layout(){
    if(leg<0)return
    const w=world.clientWidth,h=world.clientHeight,r=Math.min(devicePixelRatio,2)
    world.width=Math.round(w*r)
    world.height=Math.round(h*r)
    map.setTransform(r,0,0,r,0,0)
    board=fitBoard(field,pins)
    sky?.dispose()
    sky=skyTexture(w/h)
    drawMap()
  }
  window.addEventListener('resize',layout)
  function drawMap(){
    const {x,y,unit,project}=board
    const w=boardWidth*unit,h=boardHeight*unit
    ctx=map
    ctx.drawImage(sky.image,0,0,world.clientWidth,world.clientHeight)
    if(artwork.naturalWidth)ctx.drawImage(artwork,x-w/2,y-h/2,w,h)
    const p=walk.active?walk.progress:1
    const point=walk.active?routes[leg].getPoint(p):doorstep(bases,leg+1)
    const [px,py]=project(point)
    ctx.save()
    ctx.translate(px,py)
    ctx.scale(unit,unit)
    ctx.beginPath()
    ctx.ellipse(0,0,.92,.31,0,0,Math.PI*2)
    ctx.fillStyle='#122f4d88'
    ctx.fill()
    ctx.strokeStyle='#ffdb34'
    ctx.lineWidth=.082
    ctx.stroke()
    ctx.lineCap='round'
    ctx.scale(.033,.033)
    const facing=walk.active?(leg===0?-1:1)*walk.direction:leg===2?-1:1
    robot(0,0,p*22*Math.PI,facing)
    ctx.restore()
  }
  function box(color,x,y,w,h,r=0) {
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fill()
  }
  function line(color,width,...points) {
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.beginPath()
    ctx.moveTo(...points[0])
    points.slice(1).forEach(p=>ctx.lineTo(...p))
    ctx.stroke()
  }
  function island(x,side,index){
    const stage=stages[index]
    ctx.save()
    ctx.translate(x,0)
    const center=side*105
    for(let i=-2;i<=2;i++) {
      const px=center+42*i
      box('#935738',px-26,2,52,74-14*Math.abs(i),15)
      box('#b46936',px-24,2,40,53-12*Math.abs(i),12)
    }
    box('#509830',center-143,-4,286,26,15)
    box('#a1d943',center-143,-4,286,17,14)
    for(const [offset,h] of [[0,60],[46,95],[-31,47]]){
      const px=center+side*offset
      line('#875022',11,[px,0],[px,-h])
      line('#2da04e',27,[px,-h],[px-13,-h+33],[px+13,-h+33],[px,-h])
    }
    box(ink,-46,-159,92,37,18)
    box('#fffef7',-43,-156,86,30,15)
    ctx.fillStyle=ink
    ctx.textAlign='center'
    ctx.font='900 19px Nunito, Islands, sans-serif'
    ctx.fillText(stage?.name??'起點',0,-134)
    ctx.restore()
  }
  function robot(x,y,phase,facing=walk.direction) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(facing,1)
    const z=Math.sin(phase)
    for(const s of [-1,1]) {
      const end=walk.active?11*z*s:9*s,lift=walk.active?8*Math.max(0,s*Math.cos(phase)):0
      line(ink,9,[0,-23],[end,-6-lift])
      box('#238ae2',end-7,-12-lift,19,12,5)
      box('white',end-7,-12-lift,19,8,5)
    }
    ctx.translate(0,-2*z*z)
    box('#318be3',-23,-45,23,27,5)
    box(ink,-16,-47,32,32,12)
    box('white',-14,-45,28,28,11)
    line('#ff6419',8,[-1,-44],[-18,-48],[-35,-41+z*3])
    line('#2686ca',10,[-10,-38],[-10-10*z,-25])
    box('white',-17-10*z,-29,14,14,7)
    line(ink,3,[0,-83],[0,-99])
    box('#ffb600',-6,-105,12,12,6)
    box(ink,-32,-91,64,48,19)
    box('white',-30,-89,60,44,18)
    box(ink,-18,-84,48,34,15)
    for(const x of [-5,17])box('#66ffff',x,-73,5,11,3)
    line('#66ffff',2,[4,-65],[7,-63],[10,-65])
    box('#2c8be6',-35,-80,15,23,8)
    ctx.restore()
  }
  function draw() {
    if(!walk.active)return
    drawMap()
    if(walk.replay){raf=requestAnimationFrame(draw);return}
    ctx=detail
    const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2)
    if(!w||!h){raf=requestAnimationFrame(draw);return}
    if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)||!background) {
      canvas.width=Math.round(w*r)
      canvas.height=Math.round(h*r)
      background?.dispose()
      background=skyTexture(w/h)
    }
    ctx.setTransform(r,0,0,r,0,0)
    ctx.drawImage(background.image,0,0,w,h)
    const p=walk.progress,scale=Math.min(w/804,h/480)*(walk.overview?1:1.74)
    const px=(p-.5)*570
    ctx.translate(w/2-(walk.overview?0:px*scale*.798),h*.523)
    ctx.scale(scale,scale)
    ctx.lineCap='round'
    island(-285,-1,leg-1)
    island(285,1,leg)
    const deck=x=>32*(1-(x/285)**2)
    for(let i=0;i<=30;i++){
      const x=i*19-285,y=deck(x)
      box('#813d22',x-10,y,21,16,3)
      box(i%2?'#efa84e':'#ffd279',x-9,y-2,18,12,2)
      if(i%5===0){
        box('#844720',x-4,y-29,8,34,3)
        box(stages[leg].color,x-6,y-33,12,8,3)
        if(i<30)line('#b97331',3,[x,y-26],[x+47,deck(x+47)-16],[x+95,deck(x+95)-26])
      }
    }
    robot(px,deck(px)-1,p*22*Math.PI)
    const foot=Math.floor(p*22)
    if(lastFoot!==undefined&&Math.abs(foot-lastFoot)===1)step()
    lastFoot=foot
    raf=requestAnimationFrame(draw)
  }
  return {
    center(){},pause(){},reduce(){},hop(){},finish(){},
    goto(index){
      cancelAnimationFrame(raf)
      leg=index-1
      lastFoot=undefined
      if(!index){
        map.resetTransform()
        map.clearRect(0,0,world.width,world.height)
        pins.forEach(pin=>pin.style.removeProperty('transform'))
        board=null
        return
      }
      if(!board)layout()
      if(walk.active)draw()
      else drawMap()
    }
  }
}
