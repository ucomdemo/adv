import * as T from 'three'
import {tau,random,group,box,ball,cyl,rod,batch,shade,shape,flat,prism} from './shapes.js'

const wood=0x99542b, bark=0x794024, leaf=0x61bd39
export function terrain(p,rx,rz,seed,home=false) {
  const rng=random(seed)
  const n=27
  const edge=Array.from({length:n},(_,i)=>{
    const a=tau*i/n
    const r=.966+rng()*.088
    return [rx*r*Math.cos(a),rz*r*Math.sin(a)]
  })
  const colors=[0x9b5028,0x965236,0xa85b34,0xbb7040,0x87422a]
  const scale=home?1.35:1
  const ring=(y,d,rough=0,jagged=0)=>edge.map(([x,z])=>{
    const s=d+(rng()-.5)*rough
    return [x*s,scale*(y+(rng()-.5)*jagged),z*s]
  })
  const layer=(a,b,swatches)=>{
    const arrs=swatches.map(()=>[])
    for(let i=0;i<n;i++) {
      const j=(i+1)%n
      const pos=arrs[Math.floor(rng()*arrs.length)]
      pos.push(...a[i],...a[j],...b[i],...a[j],...b[j],...b[i])
    }
    arrs.forEach((arr,i)=>{
      if(!arr.length)return
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(arr,3))
      geo.computeVertexNormals()
      shape(p,geo,swatches[i])
    })
  }
  const levels=[
    [ring(0,0),[]],
    [ring(0,.96),[0x90d842]],
    [ring(-.13,1.009),[0xa4e94c,0xa5e442,0xa3e94c]],
    [ring(-.51,1.001,.018,.22),[0x75c333,0x86d834,0x69bb31]],
    [ring(-.73,.955,.039,.32),[0x479b39,0x5ea736]],
    [ring(-.88,.931,.054,.365),[0x77421f,0x7d4127]],
    [ring(-1.6,.877,.099,.678),colors],
    [ring(-2.36,.664,.195,.79),colors],
    [ring(-3.04,.392,.181,.82),[0x7e422b,0x704031,0x92482c]],
    [ring(-3.68,0,0,.24),[0x6d3d31,0x83482d]]
  ]
  for(let i=1;i<levels.length;i++)layer(levels[i-1][0],levels[i][0],levels[i][1])
  for(let i=0;i<n;i++) {
    const [x,z]=edge[i],a=Math.atan2(x,z)
    if(rng()<.64) {
      const m=ball(p,colors[Math.floor(rng()*colors.length)],x*.794,-1.753*scale,z*.8,.39+rng()*.35,scale*(.55+rng()*.55),.512,0)
      m.rotation.y=a
    }
    if(rng()<.48) {
      for(let j=0;j<2+rng()*4;j++) {
        const v=ball(p,j<2?leaf:0x43973b,x*(1-.028*j),(-.493-j*.192)*scale,z*(1-.028*j),(.268-j*.025)*scale,.219*scale,.174,0)
        v.rotation.set(.21,a,.35*Math.sin(j*2))
      }
    }
  }
  for(let i=0;i<(home?155:80);i++) {
    const a=rng()*tau,r=Math.sqrt(rng())*.915,x=rx*Math.cos(a)*r,z=rz*Math.sin(a)*r
    const spot=cyl(p,[0x9bdd42,0x83d342,0xabdf4c,0x82cf41][i%4],x,.002+rng()*.004,z,.101+rng()*.231,.191,.003,6)
    spot.scale.z*=.55
    if(i%2===0 && (Math.abs(x)>1.75 || z<0))grass(p,x,z,.65+rng()*.8)
  }
}

export function path(p,x,z,r,d,c=0xffd27c,level=.012) {
  const m=cyl(p,c,x,level,z,r,r,.017,18)
  m.scale.z*=d/r
  return m
}

export function tree(p,x,z,s=1,type=0) {
  const t=group(p,x,0,z)
  t.scale.setScalar(s)
  shade(t,0,0,2.17,1.531)
  cyl(t,wood,0,.738,0,.128,.205,1.476,8)
  if(type===0) {
    rod(t,wood,[0,.47,0],[.48,1.264,.013],.114,.073)
    ball(t,0x379c3b,-.077,1.517,-.079,.904,.841,.852)
    ball(t,0x68c533,-.34,1.92,.06,.836,.871,.744)
    ball(t,0x97d62a,.301,2.076,-.096,.706,.735,.701)
    ball(t,0x60bf37,.558,1.654,.221,.671,.55,.571)
    ball(t,0x8bd82b,-.109,1.716,.509,.604,.524,.606)
    for(let i=0;i<3;i++)ball(t,0xff5a24,[-.71,.12,.58][i],[1.82,1.609,2.242][i],[.617,1.041,.444][i],.124)
  } else {
    const colors= type===2?[0x116473,0x15877e,0x22b190]:[0x117847,0x1aa455,0x43c467]
    for(let j=0;j<3;j++) {
      const r=.879-j*.146
      cyl(t,colors[j],0,1.129+.53*j,0,.044,r,1.268,9)
      cyl(t,colors[j],0,.467+.53*j,0,r,r*.879,.081,9)
    }
  }
}
export function bushes(p,x,z,s=1,c=leaf) {
  const g=group(p,x,0,z)
  g.scale.setScalar(s)
  shade(g,0,0,1.712,.927)
  ball(g,0x39a638,-.315,.239,0,.444,.394,.417)
  ball(g,c,.114,.323,-.081,.526,.505,.521)
  ball(g,0x8cda33,.472,.184,.11,.35,.31,.348)
}
export function fence(p,x,z,length,angle=0,s=1) {
  const g=group(p,x,0,z)
  g.scale.setScalar(s)
  g.rotation.y=angle
  for(let i=0;i<=length;i++){
    box(g,wood,i*.972,.394,0,.177,.821,.171,.029,1)
    box(g,0xf9be6b,i*.972,.806,0,.19,.067,.189,.021,1)
    if(i<length)for(const y of [.29,.594])box(g,0xcc8140,(i+.5)*.972,y,-.064,.974,.129,.116,.025,1)
  }
}
export function grass(p,x,z,s) {
  for(let i=-1;i<2;i++) {
    const m=ball(p,i?0x68b525:0x579f2f,x+i*.076*s,.086*s,z,.04*s,(i?.131:.177)*s,.044*s,0)
    m.rotation.z=-i*.63
  }
}
export function flower(p,x,z,s,c) {
  const g=group(p,x,0,z)
  g.scale.setScalar(s)
  cyl(g,0x5ba920,0,.14,0,.021,.027,.34,5)
  ball(g,0x409a2f,-.062,.101,0,.103,.042,.036,0).rotation.z=-.76
  const f=group(g,0,.338,0)
  f.rotation.x=-.506
  for(let j=0;j<5;j++)ball(f,c,Math.cos(tau*j/5)*.103,Math.sin(tau*j/5)*.103,0,.094,.096,.052,0)
  ball(f,0xffb40e,0,0,.056,.091,.092,.064)
}
export function garden(p,seed,rx,rz,count) {
  const rng=random(seed)
  const colors=[0xfffdee,0xffcd13,0xff5a38,0xfffef4,0xffd22f]
  for(let i=0;i<count;i++) {
    const a=rng()*tau,r=.59+rng()*.358
    const x=rx*Math.cos(a)*r,z=rz*Math.sin(a)*r
    if(Math.abs(x)<1.25)continue
    flower(p,x,z,(.48+.553*rng())*(rx>6?1.32:1),colors[i%colors.length])
  }
}
export function mushrooms(p,x,z,s) {
  const g=group(p,x,0,z)
  g.scale.setScalar(s)
  cyl(g,0xffedb8,0,.2,0,.092,.149,.395,9)
  ball(g,0xff4421,0,.368,0,.32,.238,.32,2)
  for(const [a,b,d] of [[.133,.523,.169],[-.219,.442,.174],[-.074,.568,-.135]]) ball(g,0xfff8db,a,b,d,.076,.059,.077)
}

export function waterfall(parent,p,x,z) {
  const water=0x29daee
  path(p,x,z-.658,.594,1.027,water)
  const fall=group(parent,x,.024,z)
  const front=new T.BufferGeometry(), vertices=[],colors=[]
  const stops=[[0,-.591],[0,.04],[-.079,.208],[-.236,.347],[-.516,.396],[-1.217,.413],[-3.41,.415],[-5.4,.424],[-6.496,.456]]
  for(const [i,[y,depth]] of stops.entries()) {
    const w=.489-y*.023
    vertices.push(-w,y,depth,w,y,depth)
    const c = new T.Color(i<2?water:i===2?0x95ffff:i===3?0x43ebff:i<6?0x1bcaff:0x94f6ff)
    for(let k=0;k<2;k++)colors.push(c.r,c.g,c.b,i<6?.983:i===6?.898:i===7?.283:0)
  }
  const idx=[]
  for(let i=2;i<stops.length*2;i+=2)idx.push(i-2,i,i+1,i-2,i+1,i-1)
  front.setIndex(idx)
  front.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  front.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  shape(fall,front,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}))
  const rng=random(41), cases=[], streak=new T.InstancedMesh(new T.SphereGeometry(1,5,5),flat(0xc9ffff),34)
  fall.add(streak)
  const obj=new T.Object3D()
  for(let i=0;i<streak.count;i++) cases.push([rng()-.5,rng(),rng()*.61+.6,rng()*.044+.012])
  for(let i=0;i<12;i++)ball(p,0xdcffff,x+rng()-.5,.047+rng()*.041,z+.08+rng()*.086,.041+rng()*.106,.077,.106)
  return t=>{
    cases.forEach(([xx,a,v,r],i)=>{
      const u=(a+t*v*.593)%1
      obj.position.set(xx,-.34-4.83*u,.447+Math.sin(i*151)*.041)
      obj.scale.set(r*(1-u),i%3===0?.051:.51*Math.sin(u*Math.PI),r)
      obj.updateMatrix()
      streak.setMatrixAt(i,obj.matrix)
    })
    streak.instanceMatrix.needsUpdate=true
  }
}

export function startIsland(parent) {
  const p=group(parent)
  terrain(p,7.46,4.87,71,true)
  path(p,0,2.09,1.768,3.23,0xfec86c)
  path(p,.065,1.924,1.635,3.16,0xffd983,.024)
  for(const [x,z,s] of [[-1.31,1.82,.239],[1.19,2.72,.231],[.88,.797,.174],[-.828,1.17,.135],[.99,3.63,.166],[-.287,3.84,.266]])path(p,x,z,s,s*.71,0xfcb960,.036)
  for(const side of [-1,1]){
    fence(p,2.281*side,-1.378,3,side<0?Math.PI+.393:-.393,1.219)
    bushes(p,side*4,-1.36,1.624)
    bushes(p,side*5.635,-.052,1.451)
    bushes(p,side*6.423,.839,1.183)
    bushes(p,side*2.393,-1.89,.981)
    mushrooms(p,side*3.766,.938,1.287)
    mushrooms(p,side*4.211,1.19,.837)
    mushrooms(p,side*5.711,1.493,.777)
    for(let i=0;i<8;i++)flower(p,side*(1.797+Math.abs(Math.cos(i*1.515))*1.476),.276+i*.396,1.032+i%3*.214,[0xfffeee,0xffca16,0xff6537][i%3])
  }
  garden(p,31,7.46,4.87,70)
  const sign=group(p,3.036,0,.053)
  sign.rotation.set(0,-.315,.061)
  box(sign,bark,0,.824,0,.231,1.761,.201,.028)
  prism(sign,wood,[[-1.007,.365],[.676,.37],[1.003,0],[.676,-.37],[-1.007,-.37]],.175,0,1.376,.098,.046)
  prism(sign,0xf3a942,[[-.963,.336],[.642,.337],[.953,0],[.642,-.336],[-.963,-.336]],.061,0,1.392,.231,.018)
  prism(sign,0xfff5c9,[[-.492,.088],[.121,.088],[.121,.251],[.537,0],[.121,-.251],[.121,-.088],[-.492,-.088]],.04,0,1.389,.291,.012)
  for(const x of [-.83,.68])ball(sign,bark,x,1.385,.274,.041)
  shade(p,3.032,.073,1,.698)
  batch(p)
}
