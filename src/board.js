import {Vector3} from 'three'

// All distances are in world units. Both renderers use this projection and the
// same bridge curves for the journey, the questions and the final score.
export const boardPitch=.51
export const boardWidth=27.5,boardHeight=21.1
const cos=Math.cos(boardPitch), sin=Math.sin(boardPitch)
export const stations=[
  {x:0, y:-6.34, z:12.8, size:.887, label:-2.78},
  {x:-9, y:0, z:0, size:1, label:4.1},
  {x:0, y:4.52, z:-9.68, size:.86, label:4.54},
  {x:9, y:.05, z:0, size:1, label:4.14}
]

export function placeBoard(bases) {
  stations.forEach(({x,y,z,size},i)=>{
    const obj=bases[i]
    obj.size=size
    obj.base.position.set(x,(y+sin*z)/cos,z)
    obj.base.scale.setScalar(size)
  })
}

export function fitBoard(area,pins){
  const rect=area.getBoundingClientRect()
  const unit=Math.min(rect.width/boardWidth,rect.height/boardHeight)
  const x=rect.left+rect.width/2, y=rect.top+rect.height/2+.235*unit
  const project=p=>[x+p.x*unit, y-(p.y*cos-p.z*sin)*unit]
  area.parentElement.style.setProperty('--tile',unit+'px')
  stations.forEach((station,i)=>{
    const badge=i?pins[i-1]:document.getElementById('start-point')
    const left=x+unit*station.x
    const top=y-(station.y+station.size*station.label)*unit
    badge.style.transform='translate(-50%,'+(i?'-100%':'-50%')+') translate('+left+'px,'+top+'px)'
  })
  return {x,y,unit,project}
}

export function cameraFrame(board,width,height) {
  const {x,y,unit}=board
  return {
    at:new Vector3((width/2-x)/unit,(y-height/2)/(unit*cos),0),
    zoom:18*unit/height
  }
}
