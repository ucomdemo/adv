import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const tau = Math.PI * 2
export const clamp = T.MathUtils.clamp
export const mix = T.MathUtils.lerp
export function random(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}

const mats = new Map(), shapes = new Map()
function cache(key, make) {
  if (!shapes.has(key)) shapes.set(key, make())
  return shapes.get(key)
}
export function solid(color) {
  if (color.isMaterial) return color
  if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({color}))
  return mats.get(color)
}
export const flat = color => new T.MeshBasicMaterial({ color })
export function shape(parent, geo, color, x=0, y=0, z=0) {
  const mesh = new T.Mesh(geo, solid(color))
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}
export function box(p,c,x,y,z,w,h,d,r=0,n=2) {
  if (r) return shape(p,cache([w,h,d,r,n].join(','),()=>new RoundedBoxGeometry(w,h,d,n,r)),c,x,y,z)
  const m=shape(p,cache('cube',()=>new T.BoxGeometry()),c,x,y,z)
  m.scale.set(w,h,d)
  return m
}
export function ball(p,c,x,y,z,w,h=w,d=w,n=1) {
  const geo = cache('ball'+n,()=> n>3 ? new T.SphereGeometry(1,n,Math.ceil(n*0.7)) : new T.IcosahedronGeometry(1,n))
  const m = shape(p,geo,c,x,y,z)
  m.scale.set(w,h,d)
  return m
}
export function cyl(p,c,x,y,z,top,bottom,h,n=12) {
  const m = shape(p,cache('c'+[top/bottom,n],()=>new T.CylinderGeometry(top/bottom,1,1,n)),c,x,y,z)
  m.scale.set(bottom,h,bottom)
  return m
}
export function rod(p,c,a,b,r,r2=r,n=8) {
  const v = new T.Vector3(...a), end = new T.Vector3(...b), mid=v.clone().lerp(end,0.5)
  const m = cyl(p,c,mid.x,mid.y,mid.z,r2,r,v.distanceTo(end),n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize())
  return m
}
export function prism(p,c,xy,depth,x,y,z,round=0) {
  const outline=new T.Shape(xy.map(pt=>new T.Vector2(...pt)))
  const geo=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:!!round,bevelSegments:2,bevelSize:round,bevelThickness:round})
  return shape(p,geo,c,x,y,z-depth/2)
}
export function star(p,x,y,z,size,points=5,c=0xffc125) {
  const g=group(p,x,y,z)
  const pts=Array.from({length:points*2},(_,i)=>{
    const a=Math.PI*i/points
    const r=i%2?(points===4?.34:.55):1
    return [Math.sin(a)*r,Math.cos(a)*r]
  })
  prism(g,c,pts,.28,0,0,0,.07)
  g.scale.setScalar(size)
  return g
}

export function texture(draw,w=128,h=w) {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace
  return t
}

const shadowMat = new T.MeshBasicMaterial({
  map:texture((ctx)=>{
    const f=ctx.createRadialGradient(64,64,0,64,64,64)
    f.addColorStop(0,'#152732c9')
    f.addColorStop(.45,'#15303996')
    f.addColorStop(1,'#19313900')
    ctx.fillStyle=f
    ctx.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false,opacity:.64
})
export function shade(p,x,z,w,d,y=.025) {
  const mesh=shape(p,cache('plane',()=>new T.PlaneGeometry()),shadowMat,x,y,z)
  mesh.rotation.x=-Math.PI/2
  mesh.scale.set(w,d,1)
  return mesh
}

// Bake static scenery into a single vertex-coloured mesh plus one contact-shadow layer.
const painted = new T.MeshLambertMaterial({ vertexColors:true })
export function batch(root, shadows=true) {
  root.updateWorldMatrix(true,true)
  const inverse=root.matrixWorld.clone().invert()
  const parts=[],decals=[]
  root.traverse(m=>{
    if(m.isMesh) (m.material===shadowMat?decals:parts).push(m)
  })
  function combine(items, material) {
    if (!items.length) return
    const pos=[], norm=[], col=[], uv=[], idx=[]
    const mat=new T.Matrix4(), normalMat=new T.Matrix3(), v=new T.Vector3()
    for (const obj of items) {
      const {position,normal,uv:tex}=obj.geometry.attributes
      const off=pos.length/3, index=obj.geometry.index
      mat.multiplyMatrices(inverse,obj.matrixWorld)
      normalMat.getNormalMatrix(mat)
      const color=obj.material.color
      for(let i=0;i<position.count;i++) {
        v.fromBufferAttribute(position,i).applyMatrix4(mat)
        pos.push(v.x,v.y,v.z)
        if (material===painted) {
          v.fromBufferAttribute(normal,i).applyNormalMatrix(normalMat)
          norm.push(v.x,v.y,v.z)
          col.push(color.r,color.g,color.b)
        } else uv.push(tex.getX(i),tex.getY(i))
      }
      for(let i=0;i<(index?index.count:position.count);i++) idx.push(off+(index?index.array[i]:i))
    }
    const geo = new T.BufferGeometry()
    geo.setIndex(idx)
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    if (norm.length) {
      geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    } else geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    const mesh=shape(root,geo,material)
    mesh.castShadow=mesh.receiveShadow=shadows && material===painted
  }
  root.clear()
  combine(parts,painted)
  combine(decals,shadowMat)
  return root
}
