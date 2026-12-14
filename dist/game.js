'use strict';
// EKUMI • Island scenery. One instanced batch per area, shared unit cube.
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.06,155)
const pi=Math.PI, sin=Math.sin, cos=Math.cos, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'low-power'})
document.body.prepend(renderer.domElement)
scene.background=new T.Color(0xffe3b2)
scene.fog=new T.FogExp2(0xffe1bf,.016)
const sky=new T.Mesh(new T.SphereGeometry(125,24,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying float h; void main(){h=position.y/125.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.865,.66),vec3(.21,.67,.96),smoothstep(-.065,.47,h)),1.);}'
}))
scene.add(sky)
scene.add(new T.HemisphereLight(0xfff6ea,0xffbcad,1.82))
const sun=new T.DirectionalLight(0xffe3ad,2.05)
sun.position.set(-21,29,5);sun.target.position.set(0,0,-10)
Object.assign(sun.shadow.camera,{left:-36,right:36,top:48,bottom:-48,near:.1,far:100})
sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.025;sun.shadow.bias=-.0003
sun.castShadow=true;scene.add(sun,sun.target)
renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),ghost=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.47,depthWrite:false})
let seed=38271
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rnd()*a.length)]
let batch=[],tmp=new T.Object3D(),color=new T.Color()
function b(x,y,z,w,h,d,c,ry=0,rz=0,rx=0){batch.push([x,y,z,w,h,d,c,ry,rz,rx])}
function flush(parent=scene,material=mat,shadow=true){
 if(!batch.length)return
 let m=new T.InstancedMesh(cube,material,batch.length)
 batch.forEach(([x,y,z,w,h,d,c,ry,rz,rx],i)=>{
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,color.set(c))
 })
 m.receiveShadow=true;m.castShadow=shadow;parent.add(m);batch=[];return m
}
function group(p=scene,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
function clearGroup(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh){o.geometry.dispose();o.material.dispose()}});g.clear()}
const wood=0x935330,dark=0x552c29,teal=0x008b87,ochre=0xe59840,white=0xffefd0,red=0xc84229,gold=0xffb811
const blockers=[]
function wall(x,z,w,d,h=3){blockers.push({x,z,w,d,h})}
function basket(x,y,z){
 b(x,y+.21,z,.64,.42,.55,0xcd8636)
 for(let i=0;i<3;i++)b(x,y+.1+i*.16,z,.68,.045,.59,0xffbd51)
 for(let i=0;i<8;i++)b(x+(i%3-1)*.19,y+.49+(i>5?.13:0),z+(i<3?-.11:.1),.18,.18,.17,[gold,0xff611b,0x8da320][i%3],i)
}
function palm(x,z,h){
 wall(x,z,.45,.45,1)
 const dir=rnd()*6
 for(let i=0;i<h*3;i++)b(x+sin(dir)*i*.052,i/3+.12,z+cos(dir)*i*.052,.39,.38,.39,i%3?wood:0x693425)
 x+=sin(dir)*h*.156;z+=cos(dir)*h*.156
 for(let j=0;j<9;j++){
  let a=j*2.4,len=j%2?6:5
  for(let k=0;k<len;k++){
   let l=.52*k;b(x+sin(a)*l,h+.35+sin(k*.8)*.34-k*.08,z+cos(a)*l,.89-k*.048,.32,.78,[0x2e713a,0x82a321,0x418936,0x639a31][j%4],a)
  }
 }
 for(let i=0;i<3;i++)b(x+sin(i*2)*.33,h-.11,z+cos(i*2)*.33,.35,.43,.37,0xbca029)
}
function flowers(x,z){
 b(x,.28,z,.73,.55,.71,0xcd552b);b(x,.53,z,.79,.1,.77,0xef7941)
 for(let i=0;i<9;i++)b(x+rnd()*.75-.38,.7+rnd()*.47,z+rnd()*.76-.38,.33,.32,.33,i<5?0x4c9038:0xe7336c)
}
function house(x,z,w,d,h,accent,front=false){
 wall(x,z,w,d,h+.7)
 const sign=x>0?-1:1,ix=x+sign*w/2
 b(x,h/2-.07,z,w,h+.14,d,pick([0xffefcb,0xf5dab5,0xfff7dd,0xffd29b]))
 b(x,.26,z,w+.1,.52,d+.1,0xd88b42)
 b(x,h,z,w+.34,.24,d+.36,white)
 for(let i=0;i<6;i++)b(x,h+.18+i*.17,z,w+.5-(w*.155*i),.22,d+.47,i%2?0xc84827:0xd85a30)
 for(let j of [-1,0,1]){
  const door=j===0,u=z+j*d*.323
  b(ix,door?1.13:1.62,u,.19,door?2.26:1.44,1.23,accent)
  b(ix,2.42,u,.42,.19,1.6,ochre)
  b(ix,door?.08:.93,u,.36,.17,1.5,white)
  if(door)b(ix+sign*.12,1.16,u-.41,.16,.14,.14,gold)
  else for(let k=-3;k<=3;k++)b(ix+sign*.13,1.62+k*.166,u,.1,.075,1.06,0x104854)
  if(h>5){b(ix,h-1.42,u,.15,1.54,1.26,accent);b(ix,h-2.2,u,.45,.16,1.52,white)}
 }
 for(let j of [-1,1]){
  let zz=z+j*d*.5
  for(let u of [-1,1]){b(x+u*w*.24,1.75,zz,1.28,1.44,.17,accent);b(x+u*w*.24,2.52,zz,1.54,.16,.32,white)}
 }
 if(front){
  b(ix+sign*.19,2.26,z+1.23,.07,2,1.18,0xb92824)
  for(let i=0;i<5;i++)for(let j=0;j<8;j++)if((j+i)%2===0)b(ix+sign*.24,1.4+j*.24,z+.79+i*.22,.07,.17,.17,(i+j)%4?gold:teal,0,0,.78)
  for(let j=0;j<19;j++)b(ix+sign*rnd()*.4,h-j*.08,z-d*.47+rnd()*1.3,.54,.56,.48,pick([0xb31c63,0x477932,0xe43782,0xff6194]))
 }
 flowers(ix+sign*.61,z-d*.38)
}
function boat(x,z,a){
 let g=group(scene,x,-.43,z);g.rotation.y=a
 for(let i=-4;i<=4;i++){
  b(i*.57,.04+Math.abs(i)*.047,0,.61,.46,1.57-Math.abs(i)*.31,wood)
  b(i*.57,.25+Math.abs(i)*.047,0,.61,.12,1.64-Math.abs(i)*.31,teal)
 }
 b(0,2.29,0,.095,4.22,.11,wood)
 for(let j=0;j<15;j++)b(.9-j*.073,1.02+.223*j,.07,2.5-j*.158,.24,.045,white)
 b(1,2.61,0,.08,4.6,.08,wood,0,.625)
 flush(g);return g
}
// Sea, beaches, coral streets and the wooden jetty
b(0,-.86,0,260,1,260,0x00a8af)
b(0,-.542,-11,35,.34,80,0x24c3be)
for(let i=0;i<460;i++)b(rnd()*97-55,-.347,rnd()*124-73,rnd()*1.64+.19,.025,.1+rnd()*.21,pick([0x85ede5,0x4ad1cc,0xc4f4df]))
for(let i=0;i<38;i++)b(rnd()*125-62,9+rnd()*11,rnd()*161-95,4+rnd()*9,.29+rnd()*.36,2+rnd()*3,0xfff7ea)
flush(scene,mat,false)
b(3,-.77,-10,23,1.54,58,0xf2c585)
b(0,-.77,22,5,1.5,10,wood)
for(let i=0;i<26;i++)b(0,-.05,19.12+i*.3,5,.1,.274,i%3?0xb27340:0xd3914f)
for(let i of [-1,1])for(let j=0;j<4;j++)b(2.35*i,.02,19+j*2.4,.28,1.32,.28,wood)
for(let i=0;i<55;i++){
 let z=18.5-i
 b(-8.9,-.56,z,1.5+rnd(),.62,1.01,0xffdf9c)
 if(i%7!==2)b(-8,.17,z,.64,.4,.996,pick([0xe3af79,0xffcd88,0xefc389]))
}
for(let i=0;i<530;i++)b(rnd()*21-7.6,.002,rnd()*56-38,.09+rnd()*.57,.006,.14+rnd()*.23,pick([0xe7b877,0xf9d495,0xf7cf93]))
flush(scene,mat,false)
for(let j=0;j<7;j++){
 house(10,15-j*8.3,7,7.9,j%3===1?6.1:3.7,[teal,0x216c9a,0xb9372f,0x27916c][j%4],j%2===0)
}
for(let x of [-4.4,4.4])house(x,-34,5.3,6,3.55,teal,true)
house(-6,-7.5,3.2,5,3.7,0x177e88,true)
for(let [x,z,h] of [[-6,15,5.5],[-7,4,5],[-6.3,-13,6],[5.9,11,6.7],[6,-17,5.2],[-7,-29,6.2],[5.9,-30,5]])palm(x,z,h)
for(let z of [17,13,9,7,1,-5,-8,-17,-22])flowers(-7.3,z)
for(let i=0;i<3;i++)basket(-4.4+i*.83,.01,17.4)
// Mercado
for(let x of [2.8,5.6])for(let z of [2.8,5.2])b(x,1.44,z,.15,2.88,.15,wood)
for(let j=0;j<9;j++)b(4.2,2.84+Math.min(j,8-j)*.13,2.4+j*.39,3.8,.2,.432,j%2?0xffbd09:0xffd12c)
for(let j=0;j<12;j++)b(2.44+j*.32,2.66,5.57,.312,j%2?.29:.42,.15,gold)
b(4.2,.58,4.56,3.01,1.17,.73,wood);b(4.2,1.17,4.56,3.32,.12,.89,0xc7864d)
wall(4.23,4.1,3.17,2.55)
for(let i=0;i<3;i++){b(3.1+i,.27,5.3,.95,.54,.72,0xad6730);for(let j=0;j<6;j++)b(2.81+i+j%3*.3,.64+Math.floor(j/3)*.16,5.32,.28,.26,.29,[0x9cab18,gold,0xe84016][i])}
// Oficina
b(4.35,.5,-9,3,.99,1.38,wood);wall(4.35,-9,3,1.38)
for(let i=0;i<5;i++)b(4.72,1.1+.19*i,-9,1.92,.174,1.07,i%2?0xd69955:0xaf5d30)
for(let i of [-1,1])b(4.1+i*1.6,1.6,-9,.2,3.2,.2,wood)
for(let i=0;i<10;i++)b(2.3+i*.4,3.22,-9,.407,.14,3.2,i%2?teal:white)
for(let j of [-1,1])for(let k of [-1,1])b(j*4,.35,-23+4*k,.19,.7,.19,wood)
for(let i=-4;i<=4;i++){
 b(i,.013,-23,.027,.022,8,white);b(0,.013,-23+i,8,.022,.027,white)
}
flush()
// Fortaleza, adarve and gate
b(2.5,-.75,-46,20,1.5,15,0xe2ae74)
for(let [x,z,w,d] of [[-3.98,-39.4,6.84,1.38],[7.39,-39.4,10.22,1.38],[11,-46,1,13],[2,-51,18,1],[-7,-46,1,13]]){
 wall(x,z,w,d,4.5)
 for(let i=0;i<8;i++)b(x,.28+i*.55,z,w+(8-i)*.045,.56,d+(8-i)*.047,i%3?0xc88651:0xd99a5f)
 b(x,4.48,z,w+.22,.2,d+.22,white)
 for(let j=0;j<Math.max(w,d)-.4;j+=1.3)b(x+(w>d?j-w/2+.45:0),4.85,z+(d>w?j-d/2+.45:0),.72,.64,.71,0xd6935b)
}
b(.86,3.77,-39.4,2.92,1.6,1.45,0xc88651)
b(-6,5.49,-39.6,1.57,2,1.62,white);b(-6,5.5,-38.76,.35,.64,.14,dark)
for(let j=0;j<4;j++)b(-6,6.61+j*.2,-39.6,1.91-j*.44,.21,1.91-j*.44,ochre)
palm(-4,-47,6)
flush()
const boats=[boat(-12,9,.83),boat(-19,-18,-.34),boat(6,24,1),boat(-27,-39,1)]
const delivery=group();basket(3.28,1.23,4.54);basket(4.14,1.23,4.54);flush(delivery)
const skins=[0x49281f,0x6d3725,0x8c4326,0xa55831,0xbe754a,0xda9762],shirts=[0xffb408,0x009578,0xffedc9,0xf05237]
function avatar(style,role=''){
 const {skin,hair,shirt,model}=style, root=group(), body=group(root),face=skins[skin],fabric=shirts[shirt],hairC=0x23171a
 const legs=[],arms=[],denim=model?0xd9964c:0x115969
 for(let i of [-1,1]){
  const leg=group(body,i*.128,.84,0),arm=group(body,i*.35,1.36,0)
  b(0,-.35,0,.231,.7,.27,denim);b(0,-.75,.058,.247,.175,.41,white);b(0,-.68,.07,.253,.056,.33,teal);flush(leg);legs.push(leg)
  b(0,-.37,0,.157,.59,.17,face);b(0,-.09,0,.201,.31,.247,fabric);b(0,-.21,0,.21,.066,.25,0x881e1c);b(0,-.21,.12,.074,.055,.025,gold);b(0,-.68,.01,.18,.18,.19,face)
  flush(arm);arms.push(arm)
 }
 b(0,1.14,0,.53,.62,.34,fabric);for(let u=-3;u<=3;u++)b(u*.072,.88,0,.071,.06,.349,u%2?gold:0x87241d);b(0,1.46,0,.21,.18,.23,face)
 b(0,1.75,0,.56,.54,.51,face);b(0,1.71,.26,.093,.074,.064,face)
 b(0,1.605,.262,.14,.035,.02,white);for(let j of [-1,1])b(j*.082,1.628,.262,.036,.034,.024,dark)
 for(let i of [-1,1]){
  b(i*.134,1.77,.261,.104,.101,.015,white);b(i*.128,1.77,.275,.068,.1,.023,hairC)
  b(i*.128,1.859,.26,.143,.03,.03,hairC)
  b(i*.295,1.73,0,.067,.143,.1,face);if(model)b(i*.295,1.64,.01,.071,.075,.11,gold)
 }
 const hc=role==='amina'?0x254f9f:hairC
 b(0,2.014,-.02,.615,.21,.58,hc);b(0,1.84,-.219,.59,.3,.17,hc)
 for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++)if(i*i+k*k<8)b(i*.133,2.11+(i*k%3)*.02,k*.125,.145,.16,.15,hc)
 if(hair===1||role==='amina'){b(0,2.19,-.09,.37,.12,.4,gold);b(0,2.35,-.12,.53,.35,.55,hc);b(0,2.38,-.12,.39,.44,.49,hc)}
 if(hair===2)for(let j=-2;j<=2;j++){b(j*.156,1.73,-.342,.12,.78,.13,hc);b(j*.156,1.41,-.31,.125,.082,.14,gold)}
 if(hair===3)for(let i of [-1,1])b(i*.31,2.153,-.1,.33,.33,.36,hc)
 if(!role){
  for(let i of [-1,1])b(i*.185,1.18,0,.064,.58,.379,red)
  b(0,1.14,-.276,.469,.55,.212,red);b(0,1.41,-.235,.18,.14,.08,wood);b(0,1.25,-.397,.485,.2,.07,0xe5562e);b(0,1.002,-.388,.351,.175,.078,0xbb3221);b(0,1.15,-.447,.086,.116,.057,gold)
 }else if(role==='shop'){b(0,1,.2,.433,.74,.077,red);b(0,.846,.251,.35,.16,.033,wood)}
 else if(model){
  let base=role==='amina'?0x254f9f:teal
  b(0,.64,0,.62,.69,.454,base);b(0,.35,0,.63,.075,.461,gold)
  for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)if((i+j)%2===0)b(i*.12,.449+j*.15,0,.082,.082,.47,role==='amina'?white:gold,0,.785)
 }
 flush(body,mat,false)
 function pose(step,amp){legs[0].rotation.x=sin(step)*amp;legs[1].rotation.x=-sin(step)*amp;arms[0].rotation.x=-sin(step)*amp;arms[1].rotation.x=sin(step)*amp;body.position.y=Math.abs(sin(step))*.094*amp}
 const spot=new T.Mesh(new T.CircleGeometry(.43,12),new T.MeshBasicMaterial({color:0x522c46,transparent:true,opacity:.23,depthWrite:false}))
 spot.rotation.x=-pi/2;spot.position.y=.026;root.add(spot)
 return {root,body,pose,arms}
}
let people=[]
function resident(x,z,skin,hair,shirt,model,role,yaw=0){
 let p=avatar({skin,hair,shirt,model},role);p.root.position.set(x,0,z);p.root.rotation.y=yaw
 people.push(p);wall(x,z,.55,.51,1.85);return p
}
resident(-2.51,16.55,1,1,2,1,'amina',.48)
resident(2.15,5.33,3,0,3,1,'celina',-.62)
resident(2.1,-8.21,2,1,1,1,'shop',-.55)
resident(5.23,13,2,2,2,0,'villager',-1.7)
resident(-5.14,2.57,1,3,2,1,'villager',-.43)
resident(4,-15,3,0,0,0,'villager',.47)
resident(-4.7,-28,2,2,0,1,'villager',1.03)
for(let i=0;i<14;i++){
 const a=i*2.4
 b(-1+sin(a)*12,0,-57+cos(a)*3,6,1.1,4,0xe4b76c)
}
flush()
let hero, home=group(), homePreview=group()
function rebuildHero(style){if(hero){clearGroup(hero.root);scene.remove(hero.root)}hero=avatar(style)}
function drawHome(s,preview=false){
 clearGroup(home);clearGroup(homePreview)
 const n=s.parts,angle=s.turn*pi/2
 for(let g of [home,homePreview]){g.position.set(s.hx,0,s.hz);g.rotation.y=angle}
 function part(i){
  if(i===0)b(0,.089,0,4,.166,4,0xcd8a49)
  if(i>=1&&i<=3){
   let a=(i-2)*pi/2
   b(sin(a)*1.88,1.63,-cos(a)*1.88,4,2.98,.22,white,-a)
   b(sin(a)*2.01,1.8,-cos(a)*2.01,1.23,1.12,.12,teal,-a)
   for(let k=0;k<6;k++)b(sin(a)*2.085,1.42+k*.15,-cos(a)*2.085,1.04,.067,.07,0x044d4c,-a)
   for(let k of [1.2,2.43])b(sin(a)*2.02,k,-cos(a)*2.02,1.48,.14,.21,ochre,-a)
  }
  if(i===4){
   for(let d of [-1,1])b(d*1.29,1.62,1.9,1.4,2.97,.2,white)
   b(0,2.82,1.9,4,.57,.22,white);b(0,1.32,1.89,1.19,2.4,.13,s.blue?0x206abf:teal);b(.39,1.2,2,.16,.16,.14,gold);b(0,2.625,2,1.56,.2,.25,ochre)
  }
  if(i===5)for(let j=0;j<8;j++)b(0,3.17+j*.155,0,4.54-j*.55,.19,4.5,j%2?red:0xdd6134)
 }
 for(let i=0;i<n;i++)part(i);flush(home)
 if(n<6){part(n);batch.forEach(p=>p[6]=0x5cffe1);flush(homePreview,ghost,false)}
 homePreview.visible=preview;renderer.shadowMap.needsUpdate=true
}


                                                              
                                                                                                                                                                                                                             
const fresh=()     =>({version:1,model:0,skin:2,hair:0,shirt:0,coins:500,cargo:false,jobs:0,bought:false,blue:false,parts:0,turn:0,hx:0,hz:-23,entered:false,x:0,z:22.8,yaw:0,seconds:0,updated:0})
function valid(g     ){
 if(!g||typeof g!=='object')return false
 for(const [k,v] of Object.entries(fresh()))if(typeof g[k]!==typeof v||typeof v==='number'&&!Number.isFinite(g[k]))return false
 let inside=(v,n)=>Number.isInteger(v)&&v>=0&&v<n
 return Number.isInteger(g.hx)&&Number.isInteger(g.hz)&&g.version===1&&inside(g.skin,6)&&inside(g.hair,4)&&inside(g.shirt,4)&&inside(g.model,2)&&inside(g.turn,4)&&inside(g.parts,7)&&inside(g.jobs,1000000)&&g.coins===500+g.jobs*150-Number(g.bought)*600&&g.coins>=0&&(g.bought||!g.parts)&&(!g.entered||g.parts===6)&&Math.abs(g.hx)<=1&&Math.abs(g.hz+23)<=1&&Math.abs(g.x)<=13&&g.z<=26.6&&g.z>=-51&&g.seconds>=0&&g.updated>=0&&g.updated<9e13
}
let game=fresh(),slot=1,slots=[null,null,null,null],mode='boot',returnMode='title',db,localFallback=false,saveQueue=Promise.resolve(),errorSave=false
const native=window.__TAURI__?.core?.invoke
let en=false,quality=1,sound=true
try{let prefs=JSON.parse(localStorage.getItem('ekumi.options')||'{}');en=!!prefs.en;sound=prefs.sound!==false;quality=[0,1,2].includes(prefs.quality)?prefs.quality:1}catch{}
const L=(pt       ,english       )=>en?english:pt
function prefs(){try{localStorage.setItem('ekumi.options',JSON.stringify({en,quality,sound}))}catch{}document.documentElement.lang=en?'en':'pt-MZ'}
function requestValue(request){return new Promise((res,rej)=>{request.onsuccess=()=>res(request.result);request.onerror=()=>rej(request.error)})}
async function load(){
 if(!native)try{
  let req=indexedDB.open('ekumi',1);req.onupgradeneeded=()=>req.result.createObjectStore('saves')
  db=await requestValue(req)
 }catch{localFallback=true}
 for(let i=1;i<=3;i++){
  try{
   const data=native?await native('read_slot',{slot:i}):localFallback?localStorage.getItem('ekumi.'+i):await requestValue(db.transaction('saves').objectStore('saves').get(i))
   if(data){const s=JSON.parse(data);if(valid(s))slots[i]=s;else throw Error('invalid')}
  }catch{errorSave=true}
 }
}
function write(i,s){
 const data=JSON.stringify(s)
 if(native)return native('write_slot',{slot:i,data})
 if(localFallback)return localStorage.setItem('ekumi.'+i,data)
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('saves','readwrite')
  tx.oncomplete=()=>resolve(true);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)
  tx.objectStore('saves').put(data,i)
 })
}
function save(manual=false){
 game.updated=Date.now()
 const s={...game},i=slot;slots[i]=s
 saveQueue=saveQueue.then(()=>write(i,s)).then(()=>{errorSave=false;if(manual)note(L('Partida guardada','Game saved'))}).catch(()=>{errorSave=true;note(L('Gravação indisponível. Exporta a partida.','Save failed. Export your game.'))})
 return saveQueue
}
const by=id=>document.getElementById(id),ui=by('ui')
let noteTimer,audioCtx
function note(msg){by('note').textContent=msg;by('note').className='show';clearTimeout(noteTimer);noteTimer=setTimeout(()=>by('note').className='',2800)}
function chime(success=false){
 if(!sound)return
 try{
  audioCtx??=new AudioContext()
  let now=audioCtx.currentTime
  for(let [i,f] of (success?[392,493.88,587.33,784]:[493.88]).entries()){
   let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=now+.085*i
   o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.044,t);g.gain.exponentialRampToValueAtTime(.0001,t+.34)
   o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+.36)
  }
 }catch{}
}
function locationIndex(s=game){return s.cargo?1:!s.jobs?0:!s.bought?2:!s.entered?3:!s.blue?4:0}
function door(s=game){return [s.hx+sin(s.turn*pi/2)*2.59,s.hz+cos(s.turn*pi/2)*2.59]}
function locations(){return [[-2.51,16.55],[2.15,5.33],[2.1,-8.21],game.parts===6?door():[0,-23],[1,-43]]}
function label(i){return [L('Cais','Pier'),L('Mercado','Market'),L('Oficina','Workshop'),L('Talhão','Plot'),L('Fortaleza','Fortress')][i]}
function dist(i){let [x,z]=locations()[i];return Math.hypot(game.x-x,game.z-z)}
function nearest(){return locations().findIndex((_,i)=>dist(i)<[3.4,3.5,3.5,game.parts===6?2:6.3,3.7][i])}
function free(x,z){
 if(!(z<=18.92&&z>=-38.9&&x>=-7.27&&x<=13||z>18.9&&z<26.42&&Math.abs(x)<2.08||z<=-38.4&&z>=-50.1&&x>=-6.09&&x<=10))return false
 if(game.parts&&Math.abs(x-game.hx)<2.28&&Math.abs(z-game.hz)<2.28)return false
 return !blockers.some(r=>Math.abs(x-r.x)<r.w/2+.29&&Math.abs(z-r.z)<r.d/2+.29)
}
function recover(){if(!free(game.x,game.z)){game.x=0;game.z=22;game.yaw=0}}
function targetText(){
 return [L('Fala com a Amina no cais.','Talk to Amina at the pier.'),L('Leva os dois cestos à Celina.','Bring both baskets to Celina.'),L('Compra os materiais na oficina.','Buy supplies at the workshop.'),game.parts===6?L('Entra na tua casa.','Enter your home.'):L('Constrói a casa no talhão.','Build your house on the plot.'),L('Descobre o azul do Índico.','Discover Indian Ocean blue.')][locationIndex()]
}
function actionText(i){return [game.cargo?L('Amina · Encomenda','Amina · Delivery'):'Amina',game.cargo?L('Entregar à Celina','Deliver to Celina'):'Celina',label(2),game.parts===6?L('Entrar em casa','Enter home'):L('Construir','Build'),L('Miradouro','Lookout')][i]}
function exportSlot(i){
 const data=JSON.stringify(slots[i])
 if(native)return native('export_save',{data}).then(name=>note('Downloads / '+name)).catch(()=>note(L('Falha ao exportar','Export failed')))
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
 a.href=url;a.download='EKUMI-'+i+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
let importSlot=0
by('importer').onchange=async e=>{
 let file=e.target.files[0],i=importSlot;e.target.value=''
 if(!file||!i||mode!=='slots')return
 try{
  if(file.size>65536)throw Error()
  let raw=JSON.parse(await file.text())
  if(!valid(raw))throw Error()
  let copy=fresh();for(let k of Object.keys(copy))copy[k]=raw[k]
  if(mode!=='slots'||slots[i]&&!confirm(L('Substituir esta partida?','Replace this save?')))return
  await saveQueue;await write(i,copy);slots[i]=copy;show('slots');note(L('Partida importada','Game imported'))
 }catch{note(L('Não foi possível importar esta partida.','Could not import this save.'))}
}


const logo='<svg class="emblem" viewBox="0 -16 241 74" aria-label="EKUMI"><path fill="#ffefcc" d="M0 4H4V0H43V13H16V21H38V34H16V42H43V55H4V51H0Z M49 0H65V19H69V14H74V9H79V4H84V0H99V6H94V12H89V18H84V23H79V30H84V35H89V41H94V46H99V55H82V50H77V45H72V40H67V36H65V55H49Z M104 0H120V38H124V42H134V38H138V0H154V43H150V49H144V55H114V50H108V44H104Z M161 55V0H176V5H181V11H186V17H191V11H196V5H201V0H216V55H200V26H196V32H191V39H186V32H181V26H177V55Z M223 0H239V55H223Z"/><path fill="#ffbf2d" d="M226 -16H236V-13H239V-6H236V-3H226V-6H223V-13H226Z"/></svg>'
const btn=(id,t,c='')=>'<button data-act="'+id+'" class="'+c+'">'+t+'</button>'
const weave='<div class="weave"></div>',back=()=>btn('back','‹ '+L('Voltar','Back')),money=()=>'<span class="coin">● '+game.coins+' MT</span>'
const panel=(title,body,cls='center')=>'<section class="panel '+cls+'">'+weave+'<h1>'+title+'</h1>'+body+'</section>'
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const line=(name,v)=>'<div class="line"><strong>'+name+'</strong><div class="choices">'+v+'</div></div>'
const key=k=>'<kbd>'+k+'</kbd> '
const playLabel=()=>L('Começar a aventura','Start adventure')
const lang=()=>btn('lang',en?'PT · <u>EN</u>':'<u>PT</u> · EN','language')
function menu(){
 const any=slots.some(Boolean)
 return '<div class="back"></div><main class="start">'+logo+weave+'<p class="tag">'+L('Uma terra. Mil histórias. A tua vida.','One land. A thousand stories. Your life.')+'</p>'+
 (any?btn('continue','<b>▶</b>'+L('Continuar','Continue'),'gold'):'')+
 btn('new','<b>'+(any?'+':'▶')+'</b>'+L('Novo jogo','New game'),any?'':'gold')+
 btn('slots','<b>▤</b>'+L('Partidas','Saved games'))+btn('settings','<b>⚙</b>'+L('Definições','Settings'))+btn('credits','<b>★</b>'+L('Créditos','Credits'))+'</main>'+lang()+'<div class="where">◆ &nbsp; Ilha de Moçambique</div>'
}
function choices(k,a){return a.map((v,i)=>btn(k+i,v,game[k]===i?'on':'')).join('')}
function colors(k,a){return a.map((v,i)=>'<button aria-label="'+(k==='shirt'?L('Camisola','Shirt'):L('Tom de pele','Skin tone'))+' '+(i+1)+'" class="check '+(game[k]===i?'chosen':'')+'" style="background:#'+v.toString(16).padStart(6,'0')+'" data-act="'+k+i+'"></button>').join('')}
function mapView(){
 const pts=locations()
 // Rotate island for a horizontal view: pier on lower left, fortress upper right.
 const xy=(x,z)=>[68+(26-z)*6.87,225+x*6-(26-z)*1.84]
 const point=p=>xy(p[0],p[1]).join(',')
 let svg='<svg class="map" viewBox="0 0 640 332"><defs><pattern id="sea" width="65" height="39" patternUnits="userSpaceOnUse"><path d="M1 5h15M28 27h7" stroke="#5cced1" stroke-width="2"/></pattern></defs><rect width="640" height="332" fill="url(#sea)"/><path d="M113 163L491 61L491 57L591 33L605 133L516 160L511 177L118 300Z" fill="#f7d891" stroke="#ffeac8" stroke-width="10"/><path d="M60 228L130 207" stroke="#9b5835" stroke-width="21"/>'
 for(let j=0;j<7;j++){let [x,y]=xy(10,15-j*8.3);svg+='<g transform="translate('+x+' '+y+') rotate(-15)"><rect x="-21" y="-18" width="42" height="35" fill="#fff1ce"/><rect x="-21" y="-17" width="42" height="22" fill="#d46237"/><rect x="-5" y="6" width="10" height="11" fill="#007572"/></g>'}
 let i=locationIndex()
 svg+='<polyline points="'+[[game.x,game.z],[0,game.z],...(i===4&&game.parts&&game.z>-18?[[0,-17.5],[-3.8,-17.5],[-3.8,-29],[0,-29]]:[]),[0,pts[i][1]],pts[i]].map(point).join(' ')+'" fill="none" stroke="#ba561b" stroke-width="5" stroke-dasharray="5 6"/>'
 pts.forEach(([x,z],j)=>{
  let [u,v]=xy(x,z),a=[-49,-50,-52,-37,-39][j],off=[-25,-6,2,-4,0][j]
  svg+='<g transform="translate('+u+' '+v+')"><path d="M0 0L'+off+' '+(a+14)+'" stroke="#06383a" stroke-width="2"/><rect x="'+(off-51)+'" y="'+(a-13)+'" width="102" height="28" rx="4" fill="'+(i===j?'#ffbb1a':'#06383a')+'"/><text x="'+off+'" y="'+(a+6)+'" fill="'+(i===j?'#06383a':'white')+'" text-anchor="middle" font-size="16">'+label(j)+'</text><circle r="6" fill="#083439"/></g>'
 })
 return svg+'<circle cx="'+xy(game.x,game.z)[0]+'" cy="'+xy(game.x,game.z)[1]+'" r="8" fill="#f74140" stroke="white" stroke-width="3"/></svg>'
}
let createRot=.35
function show(next){
 keys.clear();joyX=joyY=0;drag=null;stickId=null;mode=next
 let html='',s=game
 document.documentElement.lang=en?'en':'pt-MZ'
 if(next==='title')html=menu()
 else if(next==='create'){
  rebuildHero(s)
  html=panel(L('Cria a tua personagem','Create your character'),
   line(L('Modelo','Model'),choices('model',[L('Rapaz','Male'),L('Rapariga','Female')]))+
   line(L('Tom de pele','Skin tone'),colors('skin',skins))+
   line(L('Penteado','Hair'),choices('hair',[L('Curto','Short'),L('Puff','Puff'),L('Tranças','Braids'),L('Dois puffs','Twin puffs')]))+
   line(L('Camisola','Shirt'),colors('shirt',shirts))+
   row(btn('rotate','↻ '+L('Rodar','Rotate')),back())+btn('begin',playLabel()+' →','gold full'),'right')
 }else if(next==='play'){
  let title=s.cargo||!s.jobs?L('Do cais ao mercado','Pier to market'):s.entered?(s.blue?L('Vida na Ilha','Island life'):L('Azul do Índico','Indian Ocean blue')):L('A primeira casa','Your first home')
  html='<div class="hud task">'+title+'<small>'+targetText()+'</small></div><div class="hud cash">'+money()+'</div><div class="marker" id="pin">◆</div>'+
  '<div class="keys">'+btn('map',key('M')+L('Mapa','Map'))+btn('bag',key('I')+L('Mochila','Bag')+(s.cargo?' · 2':''))+btn('pause','Ⅱ')+'</div><button class="hint gold" id="prompt" data-act="interact"></button><div class="touch" id="stick"><i></i></div>'
  if(s.seconds<12)html+='<div class="help">W A S D · '+L('Andar   /   Arrasta para olhar','Move   /   Drag to look')+'</div>'
 }else if(next==='build'){
  const pieces=[L('Piso','Floor'),L('Parede','Wall'),L('Fachada','Front'),L('Telhado','Roof')]
  html='<div class="hud task">'+L('Construir','Build')+' · '+s.parts+'/6<small>'+pieces[[0,1,1,1,2,3][s.parts]]+'</small></div><div class="hud cash">'+money()+'</div><div class="bottom panel">'+(s.parts===0?'<small>'+L('Clica na grelha para escolher o centro.','Click the grid to choose the centre.')+'</small>':'')+row(btn('put',L('Colocar','Place'),'gold'),btn('turn',key('R')+L('Rodar','Rotate')),btn('undo',key('Z')+L('Desfazer','Undo')),btn('exitbuild',L('Sair','Exit')))+'</div>'
 }else{
  html=['slots','credits'].includes(next)||next==='settings'&&returnMode==='title'?'<div class="back"></div>':''
  html+='<div class="dim"></div>'
  if(next==='credits')html+=panel(L('Créditos','Credits'),'<h2>EKUMI · 0.1</h2><p>Daniel Marcos · DanielPro</p><p>'+L('Uma aventura inspirada na Ilha de Moçambique. O mapa é uma interpretação livre.','An adventure inspired by Ilha de Moçambique. The map is an artistic interpretation.')+'</p><p class="mini">Three.js r160 · MIT · © 2010–2023 Three.js Authors</p>'+back())
  if(next==='slots'){
   html+=panel(L('Partidas','Saved games'),slots.slice(1).map((v,i)=>'<div class="slot"><div>0'+(i+1)+' · '+(!v?L('Livre','Empty'):v.coins+' MT <small>'+Math.floor(v.seconds/60)+' min · '+new Date(v.updated).toLocaleDateString(en?'en-GB':'pt-PT')+'</small>')+'</div><div class="bar">'+(v?btn('resume'+(i+1),L('Jogar','Play'),'gold')+btn('replace'+(i+1),L('Novo','New'))+btn('export'+(i+1),L('Exportar','Export')):btn('fresh'+(i+1),L('Novo','New'),'gold'))+btn('import'+(i+1),L('Importar','Import'))+'</div></div>').join('')+'<p class="mini">'+L('Gravação local. Exporta uma cópia antes de mudares de dispositivo ou limpares os dados do navegador.','Local saves. Export a copy before switching devices or clearing browser data.')+'</p>'+back())
  }
  if(next==='settings')html+=panel(L('Definições','Settings'),line(L('Idioma','Language'),btn('pt','Português',!en?'on':'')+btn('en','English',en?'on':''))+line(L('Gráficos','Graphics'),[L('Leves','Low'),L('Médios','Medium'),L('Altos','High')].map((t,i)=>btn('quality'+i,t,i===quality?'on':'')).join(''))+line(L('Som','Sound'),btn('sound',sound?L('Ligado','On'):L('Desligado','Off')))+'<p class="mini">'+L('WASD ou setas para andar. Arrasta para olhar. E para interagir, B para construir, M para o mapa e I para a mochila.','WASD or arrows to walk. Drag to look. E to interact, B to build, M for map and I for bag.')+'</p>'+back())
  if(next==='pause')html+=panel(L('Pausa','Paused'),'<p>'+money()+' · '+Math.floor(s.seconds/60)+' min</p>'+btn('play',L('Continuar','Continue'),'full gold')+row(btn('save',L('Guardar','Save')),btn('export'+slot,L('Exportar','Export')))+row(btn('settings',L('Definições','Settings')),btn('reset',L('Voltar ao cais','Return to pier')))+btn('leave',L('Guardar e ir ao menu','Save and quit to menu'),'full'))
  if(next==='map')html+=panel('Ilha de Moçambique',mapView()+'<p class="mini">'+L('Ponto vermelho · Tu     /     Linha tracejada · Destino','Red dot · You     /     Dotted line · Destination')+'</p>'+row(back(),btn('orient',L('Olhar para o destino','Face destination'),'gold')),'center mapbox')
  if(next==='bag')html+=panel(L('Mochila','Bag'),line(L('Saldo','Balance'),money())+line(L('Cestos de manga','Mango baskets'),s.cargo?'2':'0')+line(L('Entregas concluídas','Deliveries completed'),s.jobs)+line(L('Peças disponíveis','Building pieces'),s.bought?6-s.parts:0)+(s.blue?'<p>'+L('Cor · Azul do Índico','Colour · Indian Ocean blue')+'</p>':'')+'<p>'+targetText()+'</p>'+row(back(),btn('map',L('Ver no mapa','View map'),'gold')))
  if(next==='amina')html+=panel('Amina · '+label(0),'<p>'+L('Podes levar estes dois cestos de manga à Celina? Procura o toldo amarelo no mercado. Pago-te 150 MT pela entrega.','Could you take these two baskets of mangoes to Celina? Look for the yellow market canopy. I’ll pay 150 MT.')+'</p>'+row(btn('play',L('Agora não','Not now')),btn('accept',L('Aceitar','Accept')+' · 150 MT','gold')))
  if(next==='celina')html+=panel('Celina · '+label(1),'<p>'+L('Obrigada pelas mangas! Recebeste 150 MT. Segue a rua até à oficina para comprares os materiais da tua casa.','Thanks for the mangoes! You earned 150 MT. Follow the street to the workshop for your building materials.')+'</p>'+line(L('Saldo','Balance'),money())+btn('play',L('Continuar','Continue'),'full gold'))
  if(next==='shop')html+=panel(label(2),'<h2>'+L('A primeira casa','Your first home')+'</h2><p>'+L('Piso, três paredes, fachada e telhado.','Floor, three walls, front and roof.')+'</p>'+line(L('Saldo','Balance'),money())+line(L('Materiais','Materials'),'600 MT')+line(L('Saldo final','Final balance'),(s.coins-600)+' MT')+row(btn('play',L('Cancelar','Cancel')),btn('buy',L('Comprar','Buy'),'gold')))
  if(next==='home')html+=panel(L('Já tens casa na Ilha!','You have a home on the island!'),'<p>'+L('Este é o teu novo ponto de regresso. Podes continuar a explorar a Ilha e a fazer entregas.','This is your new home base. Keep exploring the island and making deliveries.')+'</p>'+row(btn('play',L('Explorar','Explore'),'gold'),btn('leave',L('Guardar e sair','Save and exit'))))
 }
 ui.innerHTML=html
 if(hero)hero.root.visible=next!=='build'
 homePreview.visible=next==='build'
 if(next==='play'){delivery.visible=s.jobs>0;updateHints()}
 fit()
}
function start(i){
 slot=i;game={...slots[i]};rebuildHero(game);drawHome(game);recover();show('play')
}
function interact(){
 const s=game,i=nearest()
 if(i<0)return note(targetText())
 if(i===0){if(s.cargo)return note(targetText());show('amina')}
 if(i===1){
  if(!s.cargo)return note(L('A Amina tem trabalho no cais.','Amina has work at the pier.'))
  s.cargo=false;s.jobs++;s.coins+=150;delivery.visible=true;save();chime(true);show('celina')
 }
 if(i===2){
  if(s.bought)return note(L('Já compraste o conjunto.','You already bought the kit.'))
  if(s.coins<600)return note(L('Precisas de 600 MT. Procura a Amina.','You need 600 MT. Find Amina.'))
  show('shop')
 }
 if(i===3){
  if(!s.bought)return note(L('Compra os materiais na oficina.','Buy supplies at the workshop.'))
  if(s.parts===6){s.entered=true;save();chime(true);return show('home')}
  s.x=0;s.z=-18.52;s.yaw=0;drawHome(s,true);show('build')
 }
 if(i===4){
  s.blue=true;drawHome(s);save();chime(true);show('play');note(L('Porta desbloqueada · Azul do Índico','Door unlocked · Indian Ocean blue'))
 }
}
function editBuild(action){
 if(mode!=='build')return
 let s=game
 if(action==='put')s.parts++
 if(action==='turn')s.turn=(s.turn+1)%4
 if(action==='undo')s.parts=Math.max(0,s.parts-1)
 drawHome(s,true);save()
 if(s.parts===6||action==='exitbuild'){
  if(s.parts===6){[s.x,s.z]=door(s);s.yaw=-s.turn*pi/2;chime(true);note(L('Casa pronta! Usa E junto à porta.','House complete! Press E at the door.'))}
  recover();show('play')
 }else show('build')
}
function act(a){
 chime()
 let s=game,k=parseInt(a.slice(-1)),cmd=a.slice(0,-1)
 if(['model','hair','shirt','skin'].includes(cmd)){
  s[cmd]=k;if(cmd==='model'){s.hair=k;s.shirt=k}
  return show('create')
 }
 if(cmd==='quality'){quality=k;prefs();return show('settings')}
 if(cmd==='export')return exportSlot(k)
 if(cmd==='import'){importSlot=k;return by('importer').click()}
 if(cmd==='resume')return start(k)
 if(cmd==='replace'){if(!confirm(L('Começar outra partida neste espaço? Ao iniciar, perdes a anterior.','Start over in this slot? Starting will replace your old save.')))return;return act('fresh'+k)}
 if(cmd==='fresh'||a==='new'){
  slot=cmd==='fresh'?k:[1,2,3].find(j=>!slots[j])
  if(!slot){show('slots');return note(L('Escolhe um espaço. Exporta uma cópia antes de recomeçar.','Select a slot. Export a copy before starting over.'))}
  game=fresh();createRot=.35;drawHome(game);return show('create')
 }
 switch(a){
 case 'continue':return start([1,2,3].sort((a,b)=>(slots[b]?.updated||0)-(slots[a]?.updated||0))[0])
 case 'lang':en=!en;prefs();return show('title')
 case 'en':case 'pt':en=a==='en';prefs();return show('settings')
 case 'sound':sound=!sound;prefs();return show('settings')
 case 'settings':returnMode=mode;return show(a)
 case 'back':return show(mode==='settings'?returnMode:['bag','map'].includes(mode)?'play':'title')
 case 'rotate':createRot+=pi/2;return
 case 'begin':save();chime(true);return start(slot)
 case 'interact':return interact()
 case 'accept':if(!s.cargo)s.cargo=true;save();return show('play')
 case 'buy':if(!s.bought&&s.coins>=600){s.bought=true;s.coins-=600;save();chime(true)}return show('play')
 case 'orient':{const [x,z]=locations()[locationIndex()];s.yaw=Math.atan2(x-s.x,s.z-z);return show('play')}
 case 'reset':s.x=0;s.z=22;s.yaw=0;save();return show('play')
 case 'save':return save(true)
 case 'leave':save();return show('title')
 case 'put':case 'turn':case 'undo':case 'exitbuild':return editBuild(a)
 case 'pause':save();return show('pause')
 default:return show(a)
 }
}
ui.onclick=e=>{let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)}


const keys=new Set        ()
let lastTime=0,step=0,drag=null,stickId=null,joyX=0,joyY=0,tilt=.29,zoom=5.15
const v=new T.Vector3(),aim=new T.Vector3()
function fit(){
 let w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.fov=w<h?65:54;camera.updateProjectionMatrix()
 const scale=Math.min([.8,1,1.5][quality],Math.sqrt([610000,1190000,2100000][quality]/(w*h)))
 renderer.setPixelRatio(scale);renderer.setSize(w,h,false)
 renderer.shadowMap.enabled=quality>0;renderer.shadowMap.needsUpdate=true
}
addEventListener('resize',fit)
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 const k=e.code
 if(k==='Escape'){
  e.preventDefault()
  if(mode==='play')act('pause')
  else if(mode==='build')editBuild('exitbuild')
  else if(['settings','bag','map','slots','create','credits'].includes(mode))act('back')
  else if(!['title','boot'].includes(mode))show('play')
  return
 }
 if(mode==='play'){
  keys.add(k)
  if(e.repeat)return
  if(k==='KeyE')act('interact')
  if(k==='KeyM')show('map')
  if(k==='KeyI')show('bag')
  if(k==='KeyB')nearest()===3?interact():note(L('Dirige-te ao talhão.','Go to the plot.'))
 }else if((mode==='map'&&k==='KeyM'||mode==='bag'&&k==='KeyI')&&!e.repeat)show('play')
 else if(mode==='build'&&!e.repeat){
  if(k==='KeyR')editBuild('turn')
  if(k==='KeyZ')editBuild('undo')
  if(k==='KeyB')editBuild('exitbuild')
 }
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();drag=null;stickId=null;joyX=joyY=0;if(['play','build'].includes(mode))save()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['play','build'].includes(mode))save()})
setInterval(()=>{if(['play','build'].includes(mode))save()},60000)
addEventListener('wheel',e=>{if(mode==='play')zoom=clamp(zoom+e.deltaY*.004,2.6,7.8)})
addEventListener('pointerdown',e=>{
 if(e.target.closest('button,section'))return
 if(e.target.closest('#stick')){stickId=e.pointerId;return}
 if(mode==='build'&&e.target===renderer.domElement&&e.button===0){
  if(!game.parts){
   const ray=new T.Raycaster()
   ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
   let p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
   if(p&&Math.abs(p.x)<4&&Math.abs(p.z+23)<4){
    game.hx=clamp(Math.round(p.x),-1,1);game.hz=-23+clamp(Math.round(p.z+23),-1,1)
   }else return
  }
  editBuild('put')
 }else if(mode==='play'||mode==='create')drag={id:e.pointerId,x:e.clientX,y:e.clientY}
})
addEventListener('pointermove',e=>{
 if(e.pointerId===stickId&&by('stick')){
  const rect=by('stick').getBoundingClientRect(),x=e.clientX-rect.left-60,y=e.clientY-rect.top-60,d=Math.max(40,Math.hypot(x,y))
  joyX=x/d;joyY=-y/d;by('stick').firstChild.style.transform='translate('+joyX*35+'px,'+(-joyY*35)+'px)'
 }
 if(!drag||drag.id!==e.pointerId)return
 if(mode==='play'){game.yaw+=(e.clientX-drag.x)*.007;tilt=clamp(tilt+(e.clientY-drag.y)*.004,.06,.9)}
 if(mode==='create')createRot+=(e.clientX-drag.x)*.015
 drag.x=e.clientX;drag.y=e.clientY
})
function release(e){if(drag?.id===e.pointerId)drag=null
 if(stickId===e.pointerId){stickId=null;joyX=joyY=0;if(by('stick'))by('stick').firstChild.style.transform=''}}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
function updateHints(){
 const near=nearest(),el=by('prompt'),pin=by('pin'),i=locationIndex(),[x,z]=locations()[i]
 if(!el)return
 if(el.dataset.near!==String(near)){el.dataset.near=String(near);el.innerHTML=near>=0?key('E')+actionText(near):''}
 v.set(x,i===1?3.8:2.8,z).project(camera)
 let on=v.z<1&&Math.abs(v.x)<.92&&Math.abs(v.y)<.83
 if(on){
  pin.style.left=(v.x+1)*50+'%';pin.style.top=(1-v.y)*50+'%';pin.style.fontSize='1.82em'
  pin.textContent='◆'
 }else{
  pin.style.left='46%';pin.style.top='24%';pin.style.fontSize='1em'
  pin.textContent=(Math.sin(Math.atan2(x-game.x,game.z-z)-game.yaw)<0?'◀ ':'▶ ')+label(i)
 }
 pin.hidden=near===i
 if(game.seconds>12)document.querySelector('.help')?.remove()
}
const held=(a,b)=>Number(keys.has(a)||keys.has(b))
function advance(dt){
 const g=game
 let f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+joyY,r=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joyX
 let d=Math.hypot(f,r),speed=(keys.has('ShiftLeft')?6:3.7)*dt/Math.max(1,d)
 const dx=(f*sin(g.yaw)+r*cos(g.yaw))*speed,dz=(-f*cos(g.yaw)+r*sin(g.yaw))*speed
 if(free(g.x+dx,g.z))g.x+=dx
 if(free(g.x,g.z+dz))g.z+=dz
 g.seconds+=dt;step+=dt*11
 hero.root.position.set(g.x,0,g.z);hero.root.rotation.y=d>.08?Math.atan2(dx,dz):pi-g.yaw
 hero.pose(step,d>.08?.59:0)
 let len=zoom*cos(tilt),ax=-sin(g.yaw),az=cos(g.yaw)
 // Pull the camera forward rather than passing through a house.
 for(let n=.65;n<len;n+=.19){
  let x=g.x+ax*n,z=g.z+az*n
  if(blockers.some(o=>o.h>1.5+n*Math.tan(tilt)&&Math.abs(x-o.x)<o.w*.5+.2&&Math.abs(z-o.z)<o.d*.5+.21)||
     (g.parts&&Math.abs(x-g.hx)<2.22&&Math.abs(z-g.hz)<2.22)){len=Math.max(.53,n-.22);break}
 }
 hero.root.visible=len>1.28
 camera.position.set(g.x+ax*len,1.43+len*Math.tan(tilt),g.z+az*len)
 camera.lookAt(g.x-ax*1.9,1.16,g.z-az*1.9)
 camera.updateMatrixWorld();updateHints()
}
function frame(ms){
 requestAnimationFrame(frame)
 if(!hero||['boot','title','settings','slots','credits'].includes(mode)||document.hidden){lastTime=ms;return}
 if(ms-lastTime<(quality===0?31:15))return
 const dt=Math.min(.08,(ms-lastTime)/1000);lastTime=ms
 if(mode==='create'){
  let portrait=innerWidth/innerHeight<.8
  hero.root.position.set(-.1,0,21.9);hero.root.rotation.y=createRot;hero.pose(0,0)
  camera.position.set(-.1,1.4,portrait?26.6:25.55);camera.lookAt(-.1,portrait?-.35:1.21,21.9)
  if(!portrait)camera.rotateY(-Math.atan(.225*camera.aspect))
 }else if(mode==='play')advance(dt)
 else if(mode==='build'){
  let k=Math.max(1,1.15/camera.aspect)
  camera.position.set(-3.6*k,8.12*k,-23+8.5*k);camera.lookAt(0,1.27,-22.3)
 }
 sky.position.copy(camera.position)
 boats.forEach((a,i)=>{a.position.y=-.43+.052*sin(ms*.0012+i);a.rotation.z=.024*sin(ms*.0014+i)})
 people.forEach((p,i)=>{p.arms[1].rotation.x=.085*sin(ms*.002+i);p.body.position.y=.011*sin(ms*.002+i)})
 renderer.render(scene,camera)
}
fit()
load().then(()=>{show('title');if(errorSave)note(L('Verifica o acesso às gravações.','Check save storage.'));requestAnimationFrame(frame)})
if(!native&&location.protocol.startsWith('http')&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>note(L('Modo offline indisponível','Offline mode unavailable')))

