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

