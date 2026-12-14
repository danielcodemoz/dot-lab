const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('assert'),path=require('path')
const root=path.resolve(__dirname,'../dist')
const server=http.createServer((req,res)=>{
 let n=path.basename(req.url)||'index.html',p=path.join(root,n)
 if(!fs.existsSync(p)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':({'js':'text/javascript','webmanifest':'application/manifest+json','css':'text/css','html':'text/html','png':'image/png','webp':'image/webp'})[n.split('.').pop()]||'text/plain'})
 fs.createReadStream(p).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 b=await chromium.launch({executablePath:process.env.CHROME_EXE,headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const ctx=await b.newContext({viewport:{width:1056,height:624},acceptDownloads:true})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,260))})
 p.setDefaultTimeout(40000)
 const click=a=>p.locator('[data-act="'+a+'"]').click(),snap=async n=>{if(process.env.SNAPS){await p.waitForTimeout(390);await p.screenshot({path:'../work/'+n+'.jpg',quality:82})}}
 const state=()=>p.evaluate(()=>({mode,game,stats:renderer.info.render.calls}))
 const key=k=>p.keyboard.press(k)
 const go=async z=>{await p.evaluate(z=>{for(let i=0;i<450&&Math.abs(game.z-z)>.17;i++){keys.add(game.z>z?'KeyW':'KeyS');advance(.05);keys.clear()}},z);let x=await state();console.log('walk',x.game.z,x.mode);assert(Math.abs(x.game.z-z)<.21)}
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForSelector('[data-act=new]');await snap('title')
 await click('lang');await click('new');await click('model1');await snap('avatar');await click('model0');await click('begin');await snap('pier')
 await go(16.5);await key('e');await click('accept')
 await key('i');await click('map');await snap('map');await key('Escape')
 await go(6.4);await snap('mkt');await key('e');assert.equal((await state()).game.coins,650);await click('play')
 await go(-8);await key('e');await click('buy');assert.equal((await state()).game.coins,50)
 await go(-18.4);await key('b');await click('put');await key('z');await key('r')
 for(let i=0;i<5;i++)await click('put')
 await snap('construction');await click('put');await key('e');await click('play')
 await key('Escape');await click('save');await p.evaluate(()=>saveQueue)
 const dl=p.waitForEvent('download');await click('export1');let file=await dl
 let output=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert(output.entered);assert.equal(output.turn,1)
 await click('leave');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await ctx.setOffline(true)
 await p.reload();await click('continue');assert((await state()).game.entered)
 await key('Escape');await click('settings');await click('pt');await click('back');await click('leave');await click('slots')
 const upload=p.waitForEvent('filechooser');await click('import2');await (await upload).setFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(output))});await click('resume2')
 assert.equal((await state()).game.parts,6);await key('Escape');await click('reset');await go(-16.8)
 await p.evaluate(()=>{keys.add('KeyA');for(let j=0;j<21;j++)advance(.05);keys.clear()})
 await go(-29.5)
 await p.evaluate(()=>{keys.add('KeyD');for(let j=0;j<21;j++)advance(.05);keys.clear()})
 await go(-43);await key('e');assert((await state()).game.blue)
 await snap('fort');console.log(await state());assert.deepEqual(errors,[])
 console.log('PASS: offline reload, PT/EN, cargo, house, wallet, save, export/import, fort')
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{if(b)await b.close();server.close()}
})
