type Style={model:number,skin:number,hair:number,shirt:number}
type Game=Style & {version:number,coins:number,cargo:boolean,jobs:number,bought:boolean,blue:boolean,parts:number,turn:number,hx:number,hz:number,entered:boolean,x:number,z:number,yaw:number,seconds:number,updated:number}
const fresh=():Game=>({version:1,model:0,skin:2,hair:0,shirt:0,coins:500,cargo:false,jobs:0,bought:false,blue:false,parts:0,turn:0,hx:0,hz:-23,entered:false,x:0,z:22.8,yaw:0,seconds:0,updated:0})
function valid(g:Game){
 if(!g||typeof g!=='object')return false
 for(const [k,v] of Object.entries(fresh()))if(typeof g[k]!==typeof v||typeof v==='number'&&!Number.isFinite(g[k]))return false
 let inside=(v,n)=>Number.isInteger(v)&&v>=0&&v<n
 return Number.isInteger(g.hx)&&Number.isInteger(g.hz)&&g.version===1&&inside(g.skin,6)&&inside(g.hair,4)&&inside(g.shirt,4)&&inside(g.model,2)&&inside(g.turn,4)&&inside(g.parts,7)&&inside(g.jobs,1000000)&&g.coins===500+g.jobs*150-Number(g.bought)*600&&g.coins>=0&&(g.bought||!g.parts)&&(!g.entered||g.parts===6)&&Math.abs(g.hx)<=1&&Math.abs(g.hz+23)<=1&&Math.abs(g.x)<=13&&g.z<=26.6&&g.z>=-51&&g.seconds>=0&&g.updated>=0&&g.updated<9e13
}
let game=fresh(),slot=1,slots=[null,null,null,null],mode='boot',returnMode='title',db,localFallback=false,saveQueue=Promise.resolve(),errorSave=false
const native=window.__TAURI__?.core?.invoke
let en=false,quality=1,sound=true
try{let prefs=JSON.parse(localStorage.getItem('ekumi.options')||'{}');en=!!prefs.en;sound=prefs.sound!==false;quality=[0,1,2].includes(prefs.quality)?prefs.quality:1}catch{}
const L=(pt:string,english:string)=>en?english:pt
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

