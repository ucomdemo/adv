import * as T from 'three'
import {box,group,rod,batch,cyl,clamp,mix,star} from './shapes.js'

const up=new T.Vector3(0,1,0)
const curve=points=>new T.CatmullRomCurve3(points)
const smooth=x=>T.MathUtils.smoothstep(x,0,1)

function at(island,x,z) {
  return island.base.position.clone().addScaledVector(new T.Vector3(x,.062,z),island.size)
}

export function doorstep(bases,i) {
  return at(bases[i],0,i?2.13:0)
}

// Local coordinates keep the two landings on the grass when the aspect ratio changes.
export function pathSections(bases,leg,portrait) {
  const a=bases[leg], b=bases[leg+1]
  const approach=[
    [[0,0],[-.28,-1.42],[-1.065,-2.926],[portrait?-1.742:-2.62,portrait?-4.394:-4.083]],
    [[0,2.13],[1.091,2.342],[2.22,2.432],[3.057,2.081]],
    [[0,2.13],[.821,2.37],[1.67,2.79]]
  ][leg].map(([x,z])=>at(a,x,z))
  const landing=[
    [[.456,3.021],[.195,2.69],[0,2.13]],
    [[-1.68,2.791],[-.82,2.395],[0,2.13]],
    [[-3.073,2.03],[-2.242,2.34],[-1.09,2.236],[0,2.13]]
  ][leg].map(([x,z])=>at(b,x,z))
  const start=approach[approach.length-1],end=landing[0]
  const size=(a.size+b.size)/2
  const dx=end.x-start.x,dz=end.z-start.z
  // On narrow screens the centre island is nearly above the bridge entrances.
  // Round the outside of the two tree lines before turning towards the mill.
  let span
  if(leg!==0) {
    const side=leg===1?1:-1
    const outer=leg===1?a:b
    const mill=bases[2]
    const control=[
      at(outer,side*4.316,1.562),
      at(outer,side*(portrait?4.739:5.004),.132),
      at(mill,-side*2.939,5.361),
      at(mill,-side*2.514,3.71)
    ]
    if(leg===2)control.reverse()
    const line=[start,...control,end].map(p=>new T.Vector3(p.x,0,p.z))
    span=curve(line)
  }
  const deck=[]
  for(let i=0;i<=48;i++) {
    const u=i/48
    const p=span?span.getPointAt(u):start.clone().lerp(end,u)
    if(leg===0) {
      p.x=start.x+dx*mix(u,1-Math.pow(1-u,2),.49)-.21*size*Math.sin(Math.PI*u)**2
      p.z=start.z+dz*mix(u,u*u,.46)
    }
    p.y=mix(start.y,end.y,smooth(u))-.29*size*Math.sin(Math.PI*u)**2
    deck.push(p)
  }
  return [curve(approach),curve(deck),curve(landing)]
}

function steppingStones(art,section,size) {
  const count=Math.max(2,Math.ceil(section.getLength()/(.52*size)))
  for(let n=0;n<count;n++) {
    const u=(n+.5)/count,p=section.getPointAt(u),t=section.getTangentAt(u)
    const tile=group(art,p.x,p.y-.022*size,p.z)
    tile.rotation.y=Math.atan2(t.x,t.z)
    tile.scale.set(size,size,section.getLength()/count)
    const width=1.052+.09*Math.sin(n*18.3)
    const stone=cyl(tile,0xebad56,0,-.01,0,.59,.61,.038,9)
    stone.scale.x*=1.042
    stone.scale.z*=.83
    box(tile,n%3?0xffde91:0xffe9a7,0,.008,0,1,.055,.86,.027,1).scale.x=width
  }
}

function timberBridge(art,section,leg,size) {
  const length=section.getLength()
  const spans=Math.max(3,Math.ceil(length/(1.53*size)))
  const count=4*spans
  const centers=[]
  for(let j=0;j<=count;j++){
    const u=j/count
    const p=section.getPointAt(u)
    const direction=section.getTangentAt(u)
    const across=new T.Vector3().crossVectors(up,direction).normalize()
    const platform=group(art,p.x,p.y,p.z)
    platform.rotation.set(-Math.asin(direction.y),Math.atan2(direction.x,direction.z),0,'YXZ')
    platform.scale.set(size,size,length/count)
    const tint=[0xd88b3b,0xf1ae50,0xf8bd69,0xe79c46][j%4]
    box(platform,tint,0,-.093,0,1.705,.186,.939,.036,1)
    for(const s of [-1,1]){
      cyl(platform,0x85441c,s*.578,.003,0,.037,.048,.018,7)
      box(platform,0x753e28,s*.563,-.21,0,.171,.152,1.33)
    }
    centers.push({p,across})
  }
  const stripe=[0x0bb58d,0x258fec,0x9554eb][leg]
  for(const sign of [-1,1]) {
    let rope
    for(let j=0;j<=count;j++) {
      const {p,across}=centers[j]
      const foot=p.clone().addScaledVector(across,.741*size*sign)
      const y=.442-.136*Math.sin(Math.PI*(j%4)/4)
      const top=foot.clone().addScaledVector(up,y*size)
      if(j%4===0){
        const post=group(art,foot.x,foot.y,foot.z)
        post.scale.setScalar(size)
        cyl(post,0x874123,0,.191,0,.072,.098,.839,8)
        cyl(post,0xffd792,0,.592,0,.101,.101,.097,8)
        cyl(post,stripe,0,.485,0,.088,.088,.128,8)
      }
      if(rope)rod(art,0xbc7334,rope,top.toArray(),.031*size)
      rope=top.toArray()
    }
  }
}

// Build the scenery and the walker's arc-length path from the very same curves.
export function createTrails(scene,bases) {
  const paths=[]
  const decks=bases.slice(1).map(()=>group(scene))
  const coins=[0,1,2].map(()=>star(scene,0,0,0,.23))
  function layout(portrait,playerScale) {
    paths.length=0
    for(let leg=0;leg<3;leg++){
      const art=decks[leg],old=art.children[0]
      old?.geometry.dispose()
      art.clear()
      const sections=pathSections(bases,leg,portrait)
      const route=new T.CurvePath()
      sections.forEach(s=>route.add(s))
      const length=route.getLength()
      const sizeA=bases[leg].size,sizeB=bases[leg+1].size
      const size=leg===0?sizeB:(sizeA+sizeB)/2
      const start=sections[0].getLength()/length,end=1-sections[2].getLength()/length
      steppingStones(art,sections[0],sizeA)
      timberBridge(art,sections[1],leg,size)
      steppingStones(art,sections[2],sizeB)
      const center=(start+end)/2
      const coin=coins[leg]
      coin.position.copy(route.getPoint(center)).y+=1.396*size
      coin.scale.setScalar(.25*size)
      const sizeAt=u=>leg===0
        ? mix(sizeA,sizeB*playerScale,smooth(u/start))
        : playerScale*mix(sizeA,sizeB,smooth((u-start)/(end-start)))
      const heading=u=>{
        const reach=.036
        const dir=route.getPoint(Math.min(1,u+reach)).sub(route.getPoint(Math.max(0,u-reach)))
        return {yaw:Math.atan2(dir.x,dir.z),slope:Math.atan2(dir.y,Math.hypot(dir.x,dir.z))}
      }
      // Count strides in character units, taking the scale of each island into account.
      const steps=[0]
      for(let i=1;i<=128;i++)steps.push(steps[i-1]+length/(128*sizeAt((i-.5)/128)*1.267))
      batch(art,false)
      const surface=art.children[0]
      surface.material=old?.material??surface.material.clone()
      surface.material.transparent=true
      surface.receiveShadow=true
      paths.push({route,center,sizeAt,heading,steps,surface})
    }
  }
  function sample(leg,progress) {
    const path=paths[leg],p=clamp(progress,0,1)
    const stepCoord=p*128,i=Math.min(127,Math.floor(stepCoord))
    const strides=mix(path.steps[i],path.steps[i+1],stepCoord-i)
    const {yaw,slope}=path.heading(p)
    return {pos:path.route.getPoint(p),yaw,slope,size:path.sizeAt(p),stride:Math.PI*strides}
  }
  function display(time,leg,progress,cameraYaw) {
    for(const [i,coin] of coins.entries()) {
      coin.visible=i>leg||i===leg&&progress<paths[i].center-.044
      coin.rotation.set(-.226,cameraYaw+.53*Math.cos(time*2.1+i),.18*Math.sin(time*2.4-i),'YXZ')
    }
  }
  return {layout,sample,display}
}
