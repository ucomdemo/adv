import * as T from 'three'
import {group,box,ball,cyl,rod,shape,flat,prism,batch,mix} from './shapes.js'

// A small courier with a hinged head, two articulated arms and a wind-blown scarf.
export function scout(scene) {
  const ivory=0xfffdfa, navy=0x19325a, blue=0x288df7, light=0x64dafa
  const gold=0xffb525, orange=0xff5517
  const root=group(scene), body=group(root), torso=group(body), head=group(body,0,2.83,0)
  const helmet=group(head), face=group(head,0,0,.865)
  const glow=flat(0x60ffff), shine=flat(0xeeffff), cheeks=flat(0xff937b)
  const visor=new T.MeshPhongMaterial({color:0x0c203b,specular:0x365c78,shininess:48})
  box(helmet,ivory,0,0,0,2.69,2.02,1.78,.79,6)
  box(helmet,navy,0,-.047,.68,2.44,1.68,1.32,.65,5).scale.z=.34
  box(head,visor,0,-.045,.715,2.34,1.585,1.28,.635,6).scale.z=.37
  const eyes=[],boots=[],legs=[],arms=[]
  for(const s of [-1,1]) {
    const ear=group(helmet,1.31*s,-.035,-.05)
    ear.rotation.z=-s*Math.PI/2
    cyl(ear,navy,0,0,0,.478,.488,.18,24)
    cyl(ear,blue,0,.115,0,.434,.456,.17,24)
    cyl(ear,light,0,.215,0,.289,.32,.06,20)
    ball(ear,ivory,0,.245,0,.162,.043,.162,12)
    const eye=group(face,s*.49,-.005,.094)
    eyes.push(eye)
    box(eye,glow,0,0,0,.196,.46,.2,.098,4).scale.z=.32
    ball(eye,shine,-.017,.135,.035,.058,.063,.02,10)
    ball(face,cheeks,s*.785,-.231,.068,.135,.061,.032,12)
    box(torso,blue,s*.56,1.29,-.43,.51,1.2,.68,.22)
    box(torso,light,s*.56,1.3,-.43,.56,.18,.7,.08)
    const boot=group(body,s*.396,.14,0)
    boots.push(boot)
    legs.push(cyl(body,navy,s*.396,.626,0,.198,.22,1))
    box(boot,navy,0,0,.068,.685,.245,.914,.12)
    box(boot,ivory,0,.168,.077,.695,.447,.936,.22,4)
    box(boot,blue,0,.259,.035,.698,.167,.73,.082)
    batch(boot,false)
    const arm=group(body,s*.664,1.571,0)
    ball(arm,navy,0,0,0,.219)
    cyl(arm,ivory,0,-.335,0,.212,.245,.478,16)
    ball(arm,ivory,0,-.117,0,.21,.18,.21,14)
    cyl(arm,blue,0,-.55,0,.259,.249,.155,16)
    ball(arm,ivory,0,-.819,0,.268,.297,.271,16)
    ball(arm,ivory,-s*.205,-.75,.133,.134,.163,.139,12)
    batch(arm,false)
    arms.push(arm)
  }
  const smile=new T.QuadraticBezierCurve3(new T.Vector3(-.156,-.133,.105),new T.Vector3(0,-.314,.15),new T.Vector3(.156,-.133,.105))
  shape(face,new T.TubeGeometry(smile,15,.035,7,false),glow)
  for(const s of [0,1]) ball(face,glow,...smile.getPoint(s).toArray(),.035)
  cyl(helmet,blue,0,.978,0,.141,.254,.132,16)
  rod(helmet,navy,[0,1,0],[0,1.427,0],.053)
  ball(helmet,gold,0,1.468,0,.228,.227,.228,18)
  ball(helmet,0xffef9d,-.076,1.556,.168,.061)
  batch(helmet,false)
  box(torso,ivory,0,1.255,0,1.313,1.184,.994,.414,5)
  box(torso,navy,0,1.201,.491,.571,.397,.154,.071)
  box(torso,light,0,1.211,.572,.269,.105,.027,.012)
  box(torso,blue,0,1.287,-.606,1.183,1.087,.604,.19)
  box(torso,navy,0,1.193,-.861,.846,.641,.173,.086)
  box(torso,light,0,1.371,-.973,.808,.147,.097,.044)
  box(torso,gold,0,1.306,-1.034,.235,.259,.079,.039)
  cyl(torso,orange,0,1.795,0,.777,.721,.239,24).scale.z=.855
  ball(torso,0xff7a1b,-.405,1.715,.491,.21,.201,.212,10)
  batch(torso,false)
  const tail=group(body,-.45,1.811,-.27)
  prism(tail,orange,[[0,.012],[-.89,.121],[-1.448,.035],[-1.987,.186],[-1.829,-.023],[-2.034,-.213],[-1.494,-.436],[-.87,-.304],[0,-.334]],.126,0,0,0,.025)
  prism(tail,gold,[[-1.657,.084],[-1.535,.054],[-1.601,-.395],[-1.735,-.343]],.134,0,0,0)
  batch(tail,false)
  head.rotation.x=-.18
  function pose(t,hop,celebrate,calm,walk) {
    const anim=calm?0:1
    const {stride=0,weight=0,slope=0,look=0}=walk??{}
    const sway=Math.sin(stride),bob=weight*.082*sway*sway
    head.rotation.y=mix(anim*.094*Math.sin(t*1.33)-.067,look,weight)
    head.rotation.z=mix(anim*.046*Math.cos(t*1.18)-.052,.043*sway,weight)
    head.rotation.x=mix(-.18,-.16-.045*Math.sin(2*stride),weight)
    const blink = t%4.36
    for(const eye of eyes) eye.scale.y=blink<.17 && anim ? .065+.935*Math.abs(blink-.085)/.085 : 1
    body.position.y=(1-weight)*anim*.036*Math.sin(t*3.6)+hop+bob
    body.rotation.z=mix(.043*anim*Math.sin(t*2.5),.024*sway,weight)
    tail.rotation.z=anim*.114*Math.sin(t*4.1)-.071+weight*.098*sway
    tail.rotation.y=mix(-.235+.172*Math.sin(t*3)*anim,-1.16+.119*sway,weight)
    arms[0].rotation.z=mix(mix(-.35,-1.94,Math.max(hop,celebrate)),-.274,weight)
    arms[1].rotation.z=mix(2.133+anim*.222*Math.sin(t*5.5),.274,weight)
    for(let i=0;i<2;i++) {
      // Stand on the board for half a stride, then lift the boot and swing it forward.
      const phase=((stride/Math.PI+i)%2+2)%2, swing=Math.max(0,phase-1)
      const reach=phase<=1?1-2*phase:-Math.cos(Math.PI*swing)
      const lift=.384*Math.sin(Math.PI*swing)
      const z=.6335*reach*weight+hop*(i?.394:-.33)
      const shoe=boots[i],leg=legs[i]
      shoe.position.y=.128+lift*weight-bob+z*Math.tan(slope)
      shoe.position.z=z
      shoe.rotation.x=weight*(.279*Math.sin(2*Math.PI*swing)-slope)+hop*(i?.248:-.183)
      const ankle=shoe.position.y+.201
      leg.position.set(shoe.position.x,(ankle+.948)/2,z/2)
      leg.rotation.x=Math.atan2(-z,.948-ankle)
      leg.scale.y=Math.hypot(.948-ankle,z)+.09
      arms[i].rotation.x=mix(i?-.32:0,reach*.761,weight)
    }
  }
  return {root,pose}
}
