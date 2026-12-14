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

