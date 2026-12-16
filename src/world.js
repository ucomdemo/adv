import * as T from 'three'
import {group,clamp,mix,shade,random,flat} from './shapes.js'
import {createTrails,doorstep} from './trails.js'
import {boardPitch,placeBoard,fitBoard,cameraFrame} from './board.js'
import {scout} from './scout.js'
import {startIsland} from './terrain.js'
import {island} from './islands.js'
import {skyTexture,atmosphere} from './sky.js'

const pitch=.352, cos=Math.cos(pitch), sin=Math.sin(pitch)
const smooth=x=>x*x*(3-2*x)
const ease=x=>smooth(clamp(x,0,1))
const v3=(...args)=>new T.Vector3(...args)

export function createWorld(canvas,pins,events) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-15,15,9,-9,.15,145)
  const detailCamera=camera.clone()
  const field=document.getElementById('playfield'),closeup=document.getElementById('closeup')
  const sun=new T.DirectionalLight(0xfff3dc,2.15)
  const fill=new T.DirectionalLight(0xfff5dd,.43)
  fill.position.set(3,2,-4)
  sun.position.set(-14,27,12)
  scene.add(new T.HemisphereLight(0xfffaff,0xdac1ee,1.825),sun,fill)
  scene.fog=new T.Fog(0xb9ecff,62,103)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{top:19,bottom:-19,left:-21,right:21,near:.1,far:67})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00035
  sun.shadow.normalBias=.032
  const anims=[], clouds=atmosphere(scene,pitch)
  const bases=[0,1,2,3].map(i=>{
    const base=group(scene)
    const art=group(base)
    if(i===0)startIsland(art)
    else island(art,i-1,anims)
    const marker=group(scene)
    return {base,marker,size:1}
  })
  const bot=scout(scene)
  const disk=shade(scene,0,0,2.8,1.61)
  const trails=createTrails(scene,bases)
  const walk=events.walk
  const playerScale=.814
  const markerRing=new T.Mesh(new T.TorusGeometry(1.052,.088,8,36),flat(0xffdb34))
  scene.add(markerRing)
  const rng=random(322)
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffeb66),49)
  scene.add(sparks)
  const sparkle=Array.from({length:sparks.count},()=>[rng(),rng()-.5,rng()-.5])
  const confetti=new T.InstancedMesh(new T.BoxGeometry(.105,.194,.019),flat(0xffffff),104)
  const streamers=Array.from({length:confetti.count},(_,i)=>{
    confetti.setColorAt(i,new T.Color([0xffcc08,0x1dd8a6,0xff6c48,0x9371ff,0x42baff][i%5]))
    return {side:i%2===0?1:-1,delay:rng()*.37,up:7+rng()*3,across:rng()*3.21-.87}
  })
  confetti.frustumCulled=false
  scene.add(confetti)
  let endTime=-1
  const temp=new T.Object3D(),forward=v3(0,0,1)
  const h=18
  let w=30,width,height,portrait,board=null,calm=false,phase=0,to=0
  let panorama=0,lastStep=0
  let yaw=0,tilt=0,zoom=1,targetYaw=0,targetTilt=0,targetZoom=1,hopTime=-1,fiesta=false
  let stopped=false,needsPaint=true,then=0
  function layout() {
    width=canvas.clientWidth
    height=canvas.clientHeight
    w=h*width/height
    portrait=w/h<.94
    camera.left=-w/2
    camera.right=w/2
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2450000/(width*height))))
    renderer.setSize(width,height,false)
    scene.background?.dispose()
    scene.background=skyTexture(w/h)
    arrange()
  }
  function arrange(){
    if(to){
      placeBoard(bases)
      board=cameraFrame(fitBoard(field,pins),width,height)
    } else {
      board=null
      arrangeHome()
    }
    trails.layout(!to&&portrait,playerScale)
    renderer.shadowMap.needsUpdate=needsPaint=true
  }
  function arrangeHome(){
    const s=Math.min(1.13,w/28.39)
    const side=portrait?Math.min(.595,w/21.4):s
    const middle=portrait?Math.min(.437,w/22):Math.min(.748,s*.799)
    const home=portrait?Math.min(.932,w/11.237):Math.min(1.057,.648+s*.369)
    const x=portrait?.278:.307
    const lo=portrait?.573:.562
    const mid=portrait?.372+clamp((middle-.375)*.45,0,.029):.494
    const anchor=[
      [.5,portrait?.788:.782,9.6,home,0],
      [.5-x,lo,-1,side,4.53],
      [.5,mid,-8.9,middle,4.829],
      [.5+x,lo-.014,-1.84,side,4.41]
    ]
    anchor.forEach(([u,v,z,size,y],i)=>{
      const obj=bases[i]
      obj.size=size
      obj.base.position.set((u-.5)*w,((.5-v)*h+z*sin)/cos,z)
      obj.base.scale.setScalar(size)
      obj.marker.position.copy(obj.base.position).y+=size*y+(portrait?.339:.101)
    })
  }
  function project(pos) {
    const v=pos.clone().project(camera)
    return {x:width*(1+v.x)/2,y:height*(1-v.y)/2}
  }
  function center(){
    targetYaw=targetTilt=0
    targetZoom=1
    needsPaint=true
    events.view(false)
  }
  function goto(i) {
    center()
    endTime=-1
    const changedScreen=!!to!==!!i
    to=i
    if(changedScreen)arrange()
    needsPaint=true
    hopTime=-1
    lastStep=null
    panorama=walk.overview?1:0
    canvas.style.cursor=i?'default':'grab'
  }
  function hop(big=false) {
    hopTime=0
    fiesta=big
    needsPaint=true
  }
  function update(dt) {
    phase=calm?1.3:phase+dt
    confetti.visible=!calm&&endTime>=0&&endTime<2.95
    if(confetti.visible) {
      endTime+=dt
      confetti.position.copy(bases[3].base.position)
      confetti.scale.setScalar(bases[3].size)
      streamers.forEach(({side,delay,up,across},i)=>{
        const u=endTime-delay
        temp.position.set(side*(3.3-across*u)+.25*Math.sin(6*u+i),u*(up-4.59*u),2.18+.98*Math.cos(i+u))
        temp.rotation.set(3*u+i,u*7,i+u*2)
        temp.scale.setScalar(u>0?1-ease((u-1.489)/.936):0)
        temp.updateMatrix()
        confetti.setMatrixAt(i,temp.matrix)
      })
      confetti.instanceMatrix.needsUpdate=true
    }
    if(hopTime>=0)hopTime+=dt
    if(hopTime>1.047)hopTime=-1
    const bounce=calm?0:Math.max(0,Math.sin(clamp(hopTime*1.503,0,1)*Math.PI))*(fiesta?1.25:.748)
    const moving=walk.active,leg=moving?to-1:-1,p=moving?walk.progress:0
    const step=moving?trails.sample(leg,p):null
    const scale=moving?step.size:bases[to].size*(to?playerScale:1)
    const position=moving?step.pos:doorstep(bases,to)
    bot.root.position.copy(position)
    bot.root.scale.setScalar(scale)
    const weight=moving?ease(p/.052)*ease((1-p)/.058):0
    if(moving) {
      const desired=step.yaw+(walk.direction<0?Math.PI:0)
      const diff=desired-bot.root.rotation.y
      bot.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*21))
      const turn=Math.atan2(Math.sin(bot.root.rotation.y),Math.cos(bot.root.rotation.y))
      bot.root.rotation.y=turn*ease((1-p)/.062)
      const foot=Math.floor(step.stride/Math.PI)
      if(lastStep!==null&&Math.abs(foot-lastStep)===1)events.step()
      lastStep=foot
    } else bot.root.rotation.y=0
    disk.position.copy(position).y+=scale*.034
    disk.rotation.set(-Math.PI/2-(step?.slope??0),step?.yaw??0,0,'YXZ')
    disk.scale.set(2.78,1.644,1).multiplyScalar(scale*(1-bounce*.11))
    markerRing.visible=!!to
    markerRing.position.copy(disk.position).y+=scale*.036
    markerRing.rotation.copy(disk.rotation)
    markerRing.scale.setScalar(scale)
    sparks.visible=hopTime>=0&&!calm
    if(sparks.visible) {
      sparkle.forEach(([age,a,b],i)=>{
        const t=clamp((hopTime-.2*age)*1.334,0,1)
        temp.position.copy(position).addScaledVector(v3(a*6.19*t,1.183+8.716*t*(1+b)-7*t*t,b*2),scale)
        temp.rotation.set(t,phase*3+b,age*3)
        temp.scale.setScalar((1-t)*scale*.196)
        temp.updateMatrix()
        sparks.setMatrixAt(i,temp.matrix)
      })
      sparks.instanceMatrix.needsUpdate=true
    }
    const alpha=calm?1:1-Math.exp(-dt*8)
    yaw=mix(yaw,targetYaw,alpha)
    tilt=mix(tilt,targetTilt,alpha)
    zoom=mix(zoom,targetZoom,alpha)
    // The board stays fixed throughout the run. Only the small camera follows the walker.
    panorama=mix(panorama,walk.overview?1:0,alpha)
    const cameraYaw=board?0:yaw
    camera.zoom=board?board.zoom:zoom
    camera.rotation.set(board?-boardPitch:-pitch-tilt,cameraYaw,0,'YXZ')
    camera.position.copy(board?board.at:v3()).addScaledVector(forward.clone().applyQuaternion(camera.quaternion),54)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const side=[-.92,1.13,-.8][leg]??0
    const turn=(moving?side:cameraYaw)-bot.root.rotation.y
    bot.pose(phase,bounce,fiesta&&hopTime>=0?1:0,calm,moving?{
      stride:step.stride*walk.direction,weight,slope:step.slope*walk.direction,
      look:clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-.414,.414)
    }:null)
    clouds(w,h,phase,portrait,camera)
    for(const animate of anims)animate(phase)
    if(!board)bases.slice(1).forEach(({marker},i)=>{
      const p=project(marker.position)
      pins[i].style.transform='translate(-50%,-100%) translate('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px)'
    })
    trails.display(phase,moving?leg:to-1,moving?p:1,cameraYaw)
    renderer.render(scene,camera)
    if(moving&&!walk.replay)drawDetail(position,scale,side)
  }
  function drawDetail(position,scale,side) {
    const rect=closeup.getBoundingClientRect()
    if(rect.width<2||rect.height<2)return
    const y=height-rect.bottom
    const halfH=scale*mix(4.15,8.24,panorama),halfW=halfH*rect.width/rect.height
    Object.assign(detailCamera,{left:-halfW,right:halfW,top:halfH,bottom:-halfH})
    detailCamera.rotation.set(-.412-.137*panorama,side,0,'YXZ')
    detailCamera.position.copy(position).addScaledVector(forward.clone().applyQuaternion(detailCamera.quaternion),54)
    detailCamera.position.y+=scale*2
    detailCamera.updateProjectionMatrix()
    renderer.setViewport(rect.left,y,rect.width,rect.height)
    renderer.setScissor(rect.left,y,rect.width,rect.height)
    renderer.setScissorTest(true)
    renderer.render(scene,detailCamera)
    renderer.setScissorTest(false)
    renderer.setViewport(0,0,width,height)
  }
  function loop(ms) {
    requestAnimationFrame(loop)
    const dt=Math.min(.112,(ms-then)/1000)
    if(stopped||document.hidden||(!needsPaint&&calm&&!walk.active)||(!needsPaint&&dt<.015))return
    then=ms
    needsPaint=false
    update(dt)
  }
  function pick(x,y) {
    if(to||walk.active)return -1
    for(const [i,{base,size}] of bases.entries()){
      const p=project(base.position.clone().addScaledVector(v3(0,i?.144:2.274,0),size))
      const unit=camera.zoom*size*height/h
      if(Math.hypot((p.x-x)/(unit*(i?3.728:1.711)),(p.y-y)/(unit*(i?3.473:2.29)))<1)return i
    }
    return -1
  }
  let down=null
  canvas.addEventListener('pointerdown',e=>{
    if (to||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    down={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId,moved:false}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!down){
      canvas.style.cursor=pick(e.clientX,e.clientY)>=0?'pointer':to?'default':'grab'
      return
    }
    if(down.id!==e.pointerId)return
    const dx=e.clientX-down.x,dy=e.clientY-down.y
    if(Math.abs(dx)+Math.abs(dy)>5)down.moved=true
    if(!down.moved)return
    canvas.style.cursor='grabbing'
    targetYaw=clamp(down.yaw-dx/width*.819,-.38,.38)
    targetTilt=clamp(down.tilt+dy/height*.602,-.163,.246)
    needsPaint=true
    events.view(true)
  })
  canvas.addEventListener('pointerup',e=>{
    if(down&&!down.moved&&down.id===e.pointerId) {
      const i=pick(e.clientX,e.clientY)
      if(i===0){hop();events.sound()}
      if(i>0)events.select(i-1)
    }
    down=null
    canvas.style.cursor='grab'
  })
  canvas.addEventListener('pointercancel',()=>down=null)
  canvas.addEventListener('wheel',e=>{
    if(to||e.ctrlKey)return
    e.preventDefault()
    targetZoom=clamp(targetZoom*Math.exp(-e.deltaY*.00081),.76,1.328)
    needsPaint=true
    events.view(true)
  },{passive:false})
  window.addEventListener('resize',layout)
  layout()
  loop(performance.now())
  return {
    goto,hop,center,
    finish(){hop(true);endTime=0},
    reduce(value){calm=value;needsPaint=true},
    pause(value){stopped=value;needsPaint=true}
  }
}
