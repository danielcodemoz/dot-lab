const keys=new Set<string>()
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

