import * as T from 'three'
import {group,tau,box,cyl,ball,rod,batch,shade,prism,flat,shape} from './shapes.js'
import {terrain,tree,path,bushes,fence,garden,mushrooms,waterfall} from './terrain.js'

const cocoa=0x773621, oak=0xac5928, bread=0xffe2a1, tile=0xe53821, white=0xfff9de

function windowPane(p,x,y,z) {
  box(p,oak,x,y,z,.554,.762,.131,.059)
  box(p,0x57cde3,x,y,z+.061,.397,.605,.068)
  box(p,white,x,y,z+.101,.051,.626,.06)
  box(p,white,x,y,z+.102,.449,.052,.065)
  box(p,cocoa,x,y-.393,z,.635,.101,.203)
}

function door(p,x,z) {
  box(p,cocoa,x,.512,z,.736,1.159,.189,.094)
  box(p,oak,x,.468,z+.09,.553,1.039,.099,.049)
  box(p,0xffcd38,x,.724,z+.15,.312,.275,.064,.032)
  ball(p,0xffd140,x+.166,.367,z+.181,.052)
  box(p,0xe4b571,x,.077,z+.166,.91,.152,.468,.044)
}

function cottage(p,root,anims) {
  const house=group(p,-.15,0,-.49)
  house.rotation.y=.344
  shade(house,0,0,4.617,3.666)
  prism(house,bread,[[-1.35,.066],[1.35,.066],[1.35,1.63],[0,2.98],[-1.35,1.63]],2.062,0,0,0,.04)
  box(house,oak,0,.145,0,2.845,.267,2.23,.045)
  for(const side of [-1,1]) {
    box(house,oak,side*1.297,.85,1.039,.146,1.668,.109,.024)
    windowPane(house,side*.854,.942,1.016)
    const wall=group(house,side*1.373,0,0)
    wall.rotation.y=side*Math.PI*.5
    for(const x of [-.482,.482])windowPane(wall,x,.962,0)
    const roof=group(house,side*.821,2.343,0)
    roof.rotation.z=-side*.751
    box(roof,cocoa,0,-.127,0,2.439,.235,2.816,.076)
    for(let j=-5;j<=5;j++){
      const c=[0xff5927,0xf5421b,0xfb4518,0xf73419][(j+5)%4]
      for(let i=0;i<3;i++)box(roof,c,(i-1)*.777,i*-.023,j*.255,.927,.188,.28,.075,1)
    }
    box(roof,0xffebbc,0,-.091,1.438,2.529,.172,.143,.06)
    box(roof,tile,0,.031,1.482,2.56,.107,.153,.044)
  }
  rod(house,tile,[0,3.176,-1.514],[0,3.176,1.477],.134,.134,12)
  box(house,oak,-.921,2.752,-.476,.439,1.447,.511,.024)
  box(house,0xffb572,-.921,3.473,-.476,.571,.236,.652,.039)
  box(house,cocoa,-.921,3.601,-.476,.406,.04,.464)
  door(house,0,1.091)
  const emblem=group(house,0,1.973,1.209)
  box(emblem,0x098e85,0,0,0,.961,.699,.562,.262,3).scale.z=.377
  box(emblem,0x27e5bd,0,.036,.057,.878,.614,.511,.248,3).scale.z=.359
  prism(emblem,0x0dccaa,[[-.221,-.225],[-.238,-.469],[.014,-.232]],.097,0,0,.081)
  for(const x of [-.227,0,.227])ball(emblem,white,x,.039,.171,.066)
  const smoke=group(root,-1.181,3.656,-.63)
  for(let i=0;i<3;i++) {
    const puff=ball(smoke,0xfffdf7,0,0,0,.162)
    anims.push(t=>{
      const k=(t*.251+i*.333)%1
      puff.position.set(-k*.674,k*1.054,-.107)
      puff.scale.setScalar(.187*Math.sin(k*Math.PI))
    })
  }
  tree(p,-2.483,-.579,1.064)
  tree(p,2.438,-.768,1.108,1)
  tree(p,3.149,.061,.749,1)
  bushes(p,-2.394,.382,1.248)
  bushes(p,1.833,.264,1.117)
  fence(p,1.632,1.287,2,-.087,.819)
  fence(p,-3.339,.779,2,-.311,.765)
  mushrooms(p,-2.338,1.566,.862)
  mushrooms(p,2.26,1.946,.616)
  anims.push(waterfall(root,p,-1.498,2.972))
  for(const side of [-1,1])for(let i=0;i<3;i++)ball(p,0xa29e84,-1.494+side*(.544+i*.047),.106,2.669-.432*i,.267,.245,.248,0)
}

function mill(p,root,anims) {
  const g=group(p,0,0,-.649)
  g.rotation.y=-.149
  shade(g,0,0,4.63,3.721)
  cyl(g,white,0,1.339,0,.903,1.25,2.568,16)
  for(const [y,r,h,color] of [[.261,1.254,.413,0xc27943],[1.68,1.099,.157,0x3075b6],[2.601,1.186,.171,0x1a4f8a]])cyl(g,color,0,y,0,r,r,h,16)
  cyl(g,0x2082df,0,3.184,0,.194,1.313,1.069,16)
  cyl(g,0x50baff,0,3.529,0,.171,.61,.428,16)
  ball(g,0xffb111,0,3.812,0,.151)
  door(g,0,1.199)
  for(const s of [-1,1]) {
    const wall=group(g,s*.805,0,.801)
    wall.rotation.y=s*.741
    wall.scale.setScalar(.821)
    windowPane(wall,0,1.284,0)
  }
  const rotor=group(root,-.177,2.503,.62)
  rotor.rotation.y=-.149
  for(let i=0;i<4;i++) {
    const arm=group(rotor)
    arm.rotation.z=tau*i/4
    box(arm,0x994418,0,1.046,0,.113,2.081,.143,.047)
    prism(arm,0xffe8ac,[[-.063,.636],[.335,.809],[.411,2.024],[-.078,2.024]],.087,0,0,-.019,.024)
    for(const y of [.931,1.305,1.663,2.039])box(arm,0xdb8639,.174,y,.049,.525,.078,.085,.021,1)
    box(arm,0xd67a29,.377,1.431,.051,.076,1.311,.082).rotation.z=-.068
  }
  for(const [c,z,r] of [[0x193b72,.081,.313],[0xffb520,.213,.227]])cyl(rotor,c,0,0,z,r,r,.222).rotation.x=Math.PI/2
  batch(rotor,false)
  anims.push(t=>rotor.rotation.z=.691-t*.319)
  const hut=group(p,1.731,0,-.949)
  hut.rotation.y=-.443
  box(hut,0xfdb64e,0,.576,0,1.517,1.119,1.425,.089)
  for(const s of [-1,1])box(hut,0x2378cf,s*.391,1.361,0,1.087,.205,1.714,.071).rotation.z=-s*.624
  windowPane(hut,0,.667,.726)
  tree(p,-2.161,-.861,.977,2)
  tree(p,-2.914,.253,.721,1)
  tree(p,3.045,-.258,.728,1)
  bushes(p,2.319,.076,.956)
  fence(p,-2.802,1.352,2,.061,.821)
  fence(p,1.479,1.322,2,-.116,.828)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=-2.644+i*.241,z=.383+j*.239
    cyl(p,0xffb51a,x,.379,z,.086,.049,.621+.217*Math.cos(x*12+j),6)
  }
  for(const [x,z] of [[1.552,.687],[2.219,.809],[1.854,1.991]]){
    const a=group(p,x,0,z)
    a.rotation.y=x
    box(a,0xd08a3a,0,.29,0,.58,.58,.58,.046)
    box(a,0xffd375,0,.29,.291,.111,.706,.059).rotation.z=.785
    box(a,0xffd375,.291,.29,0,.059,.706,.111).rotation.x=.785
  }
}

function crystal(p,x,z,s,c) {
  const g=group(p,x,0,z)
  g.rotation.z=-.11*x
  g.scale.setScalar(s)
  cyl(g,c,0,.399,0,.211,.237,.932,6)
  cyl(g,0xccb9ff,0,1.058,0,0,.211,.393,6)
  shade(p,x,z,.78*s,.47*s)
}

function observatory(p,root,anims) {
  const g=group(p,0,0,-.543)
  g.rotation.y=-.276
  const purple=0x8150e9, navy=0x292357
  shade(g,0,0,5.101,4.31)
  cyl(g,0xd8d5fc,0,.914,0,1.378,1.657,1.81,12)
  for(const [y,r,h,color] of [[.113,1.703,.183,0x6653aa],[.345,1.69,.143,navy],[1.72,1.61,.258,navy],[1.882,1.601,.091,0x49ecff]])cyl(g,color,0,y,0,r,r,h,24)
  ball(g,purple,0,1.883,0,1.474,1.388,1.474,24)
  for(const x of [-.511,0,.511]){
    const ring=shape(g,new T.TorusGeometry(Math.sqrt(1.45**2-x*x),.065,7,44),x?0xb296ff:navy,x,1.873,0)
    ring.rotation.y=1.571
    ring.scale.y=.973
  }
  for(const s of [-1,1]){
    const wing=group(g,s*1.391,0,.68)
    wing.rotation.y=s*.75
    for(let i=0;i<3;i++) {
      box(wing,navy,(i-1)*.235,.983,0,.151,.882,.272,.059)
      box(wing,0x2ce7ff,(i-1)*.235,1,.159,.096,.71,.084,.041)
    }
  }
  const panel=group(g,0,1.063,1.454)
  box(panel,0xa488ea,0,0,0,1.982,1.383,.439,.202)
  box(panel,navy,0,0,.165,1.818,1.237,.253,.112)
  for(const s of [-1,1])for(const a of [-1,1])rod(panel,0x34efff,[s*.657,.013,.322],[s*.308,a*.301,.322],.071)
  rod(panel,white,[.121,.406,.312],[-.121,-.391,.312],.056)
  box(g,0xe9e3ff,0,.126,1.671,1.95,.234,.627,.084)
  const tube=group(g,.696,2.692,.093)
  tube.rotation.set(.461,.057,-1.021)
  for(const [y,r,h,color] of [[.35,.332,1.129,navy],[1.046,.409,.866,0x9273ff],[1.398,.487,.21,0xffba20],[1.706,.542,.429,navy],[1.928,.458,.089,0x2df1fb]])cyl(tube,color,0,y,0,r,r,h,20)
  const mast=group(g,-1.878,0,-.347)
  cyl(mast,navy,0,1.23,0,.059,.117,2.478)
  for(let i=0;i<3;i++)cyl(mast,purple,0,1.107+i*.32,0,.296,.296,.101,12)
  ball(mast,0xffae20,0,2.568,0,.202)
  tree(p,-2.83,-.417,.928,2)
  tree(p,2.594,-.78,.764,2)
  bushes(p,-2.433,.153,1.124,0x28b896)
  bushes(p,2.476,.218,1.184)
  for(const side of [-1,1])for(let i=0;i<3;i++) {
    crystal(p,side*(2.02+i*.327),1.056+.356*Math.cos(i*3+side),[.769,1.19,.65][i],i===1?0x8453fc:0xb07dfc)
  }
  for(let i=0;i<3;i++) {
    const gem=shape(root,new T.OctahedronGeometry(.171),flat(0x7bfaff),-2.269+i*.285,1.877,.831)
    gem.scale.y=1.428
    anims.push(t=>gem.position.y=1.738+Math.sin(t*1.5+i*2)*.242+i*.079)
  }
}

export function island(parent,index,anims) {
  const p=group(parent)
  terrain(p,4.045,3.343,[461,232,187][index])
  path(p,0,1.846,1.024,1.39,index===2?0xe2d5bd:0xfbd177)
  for(let i=0;i<4;i++){
    const x=.31*(i%2?1:-1), z=1.432+.436*i
    const m=box(p,index===2?0xf0ecff:0xffe39a,x,.034,z,.697,.041,.34,.02,1)
    m.rotation.y=x*.673
  }
  garden(p,index+45,4.045,3.343,41)
  ;[cottage,mill,observatory][index](p,parent,anims)
  batch(p)
}
