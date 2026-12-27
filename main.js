(()=>{
 'use strict';
 const canvas=document.querySelector('#game'),controls=document.querySelector('nav'),status=document.querySelector('#status');
 const ctx=canvas.getContext('2d',{alpha:false}),images={};
 let W,H,pixel,scale,buttons=[],oldKey='',hold=null,clock=0,prev=0,timer,running=false;
 const read=k=>{try{return localStorage.getItem('taxi.'+k)}catch{return null}};
 const write=(k,v)=>{try{localStorage.setItem('taxi.'+k,v)}catch{}};
 const state={game:null,safe:{},panel:'',muted:read('mute')==='1',best:Number(read('best'))||0,
   video:Clip.available&&location.protocol!=='file:',clip:null,rival:Taxi.decode(location.hash.slice(1)),saved:null,toast:''};
 const sound=k=>SFX.play(k);
 SFX.mute(state.muted);
 function resize(){
   const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
   scale=Math.min(w/620,h/768);
   W=w/scale;H=h/scale;
   const dpr=Math.min(devicePixelRatio||1,2.6,Math.sqrt(3500000/(w*h)));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);pixel=canvas.width/W;
   const inset=getComputedStyle(document.querySelector('#safe'));
   for(const edge of ['Top','Right','Bottom','Left'])state.safe[edge.toLowerCase()]=parseFloat(inset['padding'+edge])/scale||0;
   oldKey='#';if(running)draw()
 }
 const announce=s=>{status.textContent=s};
 function toast(s){state.toast=s;announce(s);clearTimeout(timer);timer=setTimeout(()=>{state.toast=''},1900)}
 function draw(){
   ctx.setTransform(pixel,0,0,pixel,0,0);
   buttons=Screen.draw(ctx,W,H,images,clock,state);
   const key=buttons.map(t=>t.title).join('/')+(state.game?.mode||'');
   if(key!==oldKey){
     const focused=document.activeElement?.dataset?.id;
     controls.replaceChildren(...buttons.map(b=>{
       const el=document.createElement('button');
       el.dataset.id=b.id;el.ariaLabel=b.title;
       Object.assign(el.style,{left:b.x*scale+'px',top:b.y*scale+'px',width:b.w*scale+'px',height:b.h*scale+'px'});
       el.onclick=e=>{if(!e.detail){activate(b.id,'assist');if(hold==='assist')lift('assist')}};
       return el;
     }));
     if(focused)controls.querySelector('[data-id="'+focused+'"]')?.focus({preventScroll:true});
     oldKey=key
   }
 }
 function tick(ms){
   const dt=Math.min(.1,(ms-prev)/1000||0);prev=ms;
   if(!state.panel&&!document.hidden){
     clock+=dt;
     const g=state.game;
     if(state.clip)state.clip.step(dt);
     else if(g&&g.mode!=='end'){
       let last=g.mode;
       Taxi.update(g,dt,sound);
       if(g.mode==='charge')SFX.engine(g.p);
       if(g.mode!==last){
         if(g.mode==='land')announce(g.result.line+' 车费'+g.result.gain+'元');
         if(g.mode==='ready')announce(g.s.name+'。'+g.s.line);
         if(g.mode==='end')settle(g)
       }
     }
   }
   if(!document.hidden)draw();
   requestAnimationFrame(tick)
 }
 function settle(g){
   if(!g.demo){
     if(g.score>state.best){g.high=true;state.best=g.score;write('best',g.score)}
     state.saved=g
   }
   announce(Screen.getRank(g)+'，六单共赚'+g.score+'元')
 }
 let artLoaded=false;
 function begin(demo){
   if(!artLoaded){state.pending={demo};return}
   state.panel='';hold=null;
   state.game=Taxi.newShift(demo?.seed??state.rival?.seed,demo?.rides||null);
   SFX.pause(false);sound('horn');
   announce(state.game.s.line+' 按住加速，绿区松手');
 }
 function cancel(){
   hold=null;
   const g=state.game;
   if(g?.mode==='charge'&&!g.demo){g.mode='ready';g.p=g.t=0;g.lastCue=-1;SFX.engine(-1)}
 }
 function pause(){
    cancel();state.panel='pause';SFX.pause(true)
 }
 function dismiss(){state.panel='';SFX.pause(false);sound('tap')}
 function toggle(){
   state.muted=!state.muted;write('mute',state.muted?1:0);
   SFX.mute(state.muted);if(!state.muted)sound('tap')
 }
 async function share(g){
   const link=(location.protocol==='file:'?'https://tangyihang-jiayou.github.io/fling-taxi/':location.href.split(/[?#]/)[0])+'#'+Taxi.code(g);
   const text=g.demo?'《师傅，甩我这儿！》来挑战这张 ¥'+g.score+' 的小票。':'《师傅，甩我这儿！》我跑了六单，赚了 ¥'+g.score+'。看我的回放，敢接同样的单吗？';
   if(navigator.share){
     try{await navigator.share({title:'师傅，甩我这儿！',text,url:link});return}catch(e){if(e.name==='AbortError')return}
   }
   try{await navigator.clipboard.writeText(text+' '+link);toast('已复制挑战链接，含六单回放')}
   catch{window.prompt('复制挑战链接，含六单回放',link)}
 }
 function activate(id,key){
   if(!running||state.pending)return;
   SFX.unlock();
   if(state.clip){
     if(id==='back'){state.clip.close();state.clip=null}
     if(id==='save')state.clip.save();
     return
   }
   if(id==='sound'){toggle();return}
   if(id==='dismiss'||id==='dismiss2'){dismiss();return}
   if(id==='home'){SFX.engine(-1);state.game=null;state.saved=null;dismiss();return}
   if(state.panel)return;
   const g=state.game;
   if(!g){
     if(id==='help'){state.panel='help';sound('tap')}
     if(id==='start')begin();
     if(id==='watch'&&state.rival)begin(state.rival);
     return
   }
   if(id==='pause'){pause();return}
   if(g.mode==='end'){
     if(id==='again')begin();
     else if(id==='replay')begin(g);
     else if(id==='share')share(g);
     else if(id==='film'){
       state.clip=Clip.create(g,images,state.best,()=>{
         state.clip=null;SFX.engine(-1);toast('此浏览器暂不支持视频导出')
       })
     }
     return
   }
   if(g.demo)return;
   if(g.mode==='ready'&&hold==null){
     hold=key;Taxi.charge(g);sound('start');SFX.engine(0)
   }else if(g.mode==='fly'){
     const action=Taxi.trick(g);
     if(action)sound(action)
   }else if(g.mode==='land'&&g.t>.52){
     Taxi.advance(g,sound);
     if(g.mode==='end')settle(g)
   }
 }
 function lift(key){
    if(key!==hold||hold==null)return;
    hold=null;const g=state.game;
    if(!g||state.panel)return;
    if(Taxi.release(g)){sound('brake');SFX.engine(-1)}
 }
 // Mobile sharing needs user activation on the end of a touch gesture.
 let deferred=null;
 document.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   e.preventDefault();const x=e.clientX/scale,y=e.clientY/scale;
   const btn=buttons.slice().reverse().find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
   if(btn?.id==='save'||btn?.id==='share'){deferred={btn,id:e.pointerId};return}
   activate(btn?.id,e.pointerId)
 });
 window.addEventListener('pointerup',e=>{
   if(deferred&&deferred.id===e.pointerId){
     const b=deferred.btn;deferred=null;
     const x=e.clientX/scale,y=e.clientY/scale;
     if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)activate(b.id,e.pointerId)
   }
   lift(e.pointerId);
   if(running)SFX.unlock()
 });
 window.addEventListener('pointercancel',()=>{deferred=null;cancel()});
 document.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{
    if(!running||state.pending||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    if(state.clip&&['Escape','KeyP'].includes(e.code)){activate('back');return}
    if(e.code==='KeyM'){activate('sound');return}
    if(e.code==='Escape'||e.code==='KeyP'){
       if(state.panel)dismiss();
       else if(state.game&&state.game.mode!=='end')pause();
       else if(state.game)state.game=null;
       return
    }
    if(e.code==='Space'||e.code==='Enter'){
       e.preventDefault();
       const target=document.activeElement?.dataset.id;
       activate(target||(state.panel?'dismiss':!state.game?'start':state.game.mode==='end'?'again':'gas'),'keyboard')
    }
 });
 window.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')lift('keyboard')});
 window.addEventListener('blur',()=>{deferred=null;if(hold!==null)cancel()});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
     if(state.clip&&!state.clip.ready){state.clip.close();state.clip=null;toast('离开页面，已取消生成')}
     if(state.game&&!state.panel&&state.game.mode!=='end')pause();
     SFX.pause(true)
   }else{prev=performance.now();if(state.panel!=='pause')SFX.pause(false)}
 });
 window.addEventListener('hashchange',()=>{
    if(state.clip)state.clip.close();
    deferred=null;cancel();SFX.engine(-1);SFX.pause(false);
    Object.assign(state,{rival:Taxi.decode(location.hash.slice(1)),game:null,panel:'',clip:null,saved:null,pending:null});
 });
 window.addEventListener('resize',resize);resize();
 function load(name){
    const ob=images[name]=new Image();
    return new Promise(resolve=>{
      ob.onload=()=>resolve(true);ob.onerror=()=>resolve(false);ob.src='assets/'+name+'.webp'
    })
 }
 async function boot(){
    const first=W/H<1.08?'vertical':'cover';
    const art=name=>load(name).then(ok=>ok||load(name));
    const essential=Promise.all(['cab','heads','morning'].map(art));
    const fonts=['Heavy','Racer'].map(name=>document.fonts.load('900 24px '+name).catch(()=>{}));
    const ready=await Promise.all([art(first),art('logo'),...fonts]);
    const failure=()=>{
       running=false;
       document.querySelector('#boot').hidden=false;
       document.querySelector('#boot span').textContent='网络堵车，点此重试';
       document.addEventListener('click',()=>location.reload(),{once:true})
    };
    if(ready.slice(0,2).includes(false)){failure();return}
    essential.then(results=>{
      if(results.includes(false)){failure();return}
      artLoaded=true;
      if(state.pending){const {demo}=state.pending;state.pending=null;begin(demo)}
    });
    document.querySelector('#boot').hidden=true;running=true;draw();prev=performance.now();requestAnimationFrame(tick);
    for(const name of ['sunset','midnight',first==='cover'?'vertical':'cover']){
       const alt=name==='cover'||name==='vertical'?first:'morning';
       images[name]=images[alt];
       const img=new Image();
       img.onload=()=>images[name]=img;
       img.src='assets/'+name+'.webp'
    }
 }
 boot()
})();
