import * as T from 'three'
import {group,tau,cyl,ball,box,batch,rod,shape,random,texture,flat} from './shapes.js'

// Layered cloud banks are drawn at the current viewport ratio.
export function skyTexture(aspect) {
  const w=Math.round(Math.min(2250,1640*aspect)),h=Math.round(w/aspect)
  return texture(ctx=>{
    const rand=random(164)
    const sky=ctx.createLinearGradient(0,0,0,h)
    ;['#50b8ff','#77d4ff','#a4e7ff','#cdf5ff','#7acffc'].forEach((c,i)=>sky.addColorStop(i/4,c))
    ctx.fillStyle=sky
    ctx.fillRect(0,0,w,h)
    const halo=ctx.createRadialGradient(w*.5,h*.4,0,w*.5,h*.4,h*.7)
    halo.addColorStop(0,'rgba(255,255,234,.48)')
    halo.addColorStop(1,'rgba(222,252,255,0)')
    ctx.fillStyle=halo
    ctx.fillRect(0,0,w,h)
    function cloud(x,y,size,opacity,shade) {
      ctx.save()
      ctx.translate(x*w,y*h)
      ctx.scale(size*h,size*h*.83)
      ctx.globalAlpha=opacity
      const f=ctx.createLinearGradient(0,-.43,0,.24)
      f.addColorStop(0,'#fffef7')
      f.addColorStop(.46,'#ffffff')
      f.addColorStop(1,shade)
      ctx.fillStyle=f
      ctx.beginPath()
      for(const [u,v,r,sy] of [[0,.03,1,.146],[-.67,-.061,.285,.17],[-.435,-.133,.32,.237],[-.106,-.199,.372,.348],[.272,-.135,.271,.239],[.453,-.069,.336,.185],[.694,.003,.341,.109]]) {
        ctx.moveTo(u+r,v)
        ctx.ellipse(u,v,r,sy,0,0,tau)
      }
      ctx.fill()
      ctx.restore()
    }
    for(let i=0;i<22;i++)cloud(rand(),.298+.451*rand(),.047+rand()*.184,.32,'#d3f2ff')
    for(const [x,y,s] of [[-.005,.278,.257],[.197,.132,.081],[.329,.355,.082],[.716,.191,.099],[.925,.363,.197],[1.047,.214,.215],[-.053,.523,.326],[.067,.422,.103],[.702,.424,.069]]) cloud(x,y,s,.852,'#b2e8ff')
    for(let i=0;i<3;i++){
      for(let j=-1;j<=Math.ceil(aspect*3.2);j++) {
        cloud((j+rand()*.71)/(aspect*3.2),.734+.172*i+rand()*.181,.345+rand()*.296,[.5,.77,.97][i],['#abddff','#aadaff','#a1daff'][i])
      }
    }
    for(const [x,y,s] of [[0,.722,.196],[1,.654,.191],[.089,.925,.172],[.866,.942,.236],[.464,.85,.158]]) cloud(x,y,s,.824,'#b7e6ff')
    for(let j=0;j<46;j++){
      const x=rand()*w,y=rand()*h*.71,r=h*(.00054+.0016*rand())
      ctx.fillStyle='#ffffffe3'
      ctx.beginPath()
      ctx.arc(x,y,r,0,tau)
      ctx.fill()
    }
  },w,h)
}
function balloon(parent,color) {
  const g=group(parent)
  const bands=[[-.942,.25],[-.64,.473],[-.265,.802],[.066,.952],[.363,.976],[.669,.886],[.919,.689],[1.104,.361],[1.135,.077]]
  for(let j=0;j<12;j++) {
    const vertices=[]
    for(let k=0;k<bands.length-1;k++) {
      function at(i,t) {
        const a=(j+t)*tau/12
        const [y,r]=bands[i]
        const w=r*(t===.5?1.061:.993)
        return [Math.sin(a)*w,y,Math.cos(a)*w]
      }
      for(const u of [0,.5])vertices.push(...at(k,u),...at(k,u+.5),...at(k+1,u),...at(k+1,u),...at(k,u+.5),...at(k+1,u+.5))
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.computeVertexNormals()
    shape(g,geo,j%2===0?0xfff1c9:color)
  }
  cyl(g,0xe99c2f,0,-.971,0,.279,.241,.142)
  for(const x of [-1,1])for(const z of [-1,1])rod(g,0x8f4b20,[x*.157,-1.039,z*.152],[x*.136,-1.443,z*.13],.023)
  box(g,0xb15928,0,-1.561,0,.382,.347,.412,.041,1)
  box(g,0xffb936,0,-1.397,0,.443,.105,.436,.03,1)
  return batch(g,false)
}

export function atmosphere(scene,pitch) {
  const things=[]
  const add=(obj,x,v,size,z,drift=0)=>{
    things.push({obj,x,v,size,z,drift})
  }
  const a=balloon(scene,0xff3726)
  a.rotation.z=-.114
  add(a,.86,.132,.048,-17,.47)
  const b=balloon(scene,0xff9539)
  b.rotation.z=.113
  add(b,.063,.329,.026,-25,.31)
  const rng=random(948)
  for(const [u,v,r] of [[.015,.422,.053],[.994,.516,.068],[.309,.591,.046],[.677,.62,.062],[.081,.641,.026],[.914,.327,.028],[.249,.816,.037],[.946,.765,.045]]) {
    const g=group(scene)
    cyl(g,0x6dca91,0,0,0,1,.86,.247,9)
    cyl(g,0x9d8491,0,-.546,0,.886,.123,.931,9)
    for(let i=-1;i<=1;i++) {
      const t=group(g,i*.432,.057,rng()*.294-.21)
      t.scale.setScalar(rng()*.431+.428)
      cyl(t,0x2c9989,0,.448,0,.004,.369,.796,7)
      cyl(t,0x38bca1,0,.784,0,.004,.267,.676,7)
    }
    add(batch(g,false),u,v,r,-33-rng()*13,.122)
  }
  for(const [u,v,r] of [[.186,.185,.021],[.216,.157,.016],[.245,.19,.011],[.723,.263,.013],[.697,.238,.019],[.953,.452,.019]]) {
    const g=group(scene)
    for(const side of [-1,1]){
      const wing=ball(g,0x3974a2,side*.387,0,0,.5,.103,.11)
      wing.rotation.z=side*.413
    }
    add(batch(g,false),u,v,r,-18,.297)
  }
  const glint=flat(0xfffee3)
  for(let i=0;i<21;i++){
    const g=group(scene)
    shape(g,new T.OctahedronGeometry(1),glint).scale.set(.254,1,.268)
    shape(g,new T.OctahedronGeometry(1),glint).scale.set(.789,.268,.268)
    add(g,rng(),rng()*.842+.087,.0027+rng()*.005,-5-rng()*17,.117)
  }
  return (w,h,t,portrait,camera)=>{
    const co=Math.cos(pitch),si=Math.sin(pitch)
    for(const [i,{obj,x,v,size,z,drift}] of things.entries()) {
      const y=(.5-v)*h+(Math.sin(t*.571+i*1.633)*drift*.379)
      obj.position.set((x-.5)*w,y/co+z*si/co,z)
      obj.scale.setScalar(size*Math.min(h,w*1.19)*(i>15?.88+Math.sin(t*3+i)*.28:1))
      if(portrait && i===0){
        obj.position.x=.362*w
        obj.position.y=(.226*h+si*z)/co
      }
      if(i<2) {
        const top=obj.position.clone().project(camera).y
        obj.scale.multiplyScalar(T.MathUtils.clamp((1-top)*6,0,1))
      }
    }
  }
}
