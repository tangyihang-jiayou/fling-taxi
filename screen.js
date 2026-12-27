const Screen=(()=>{
 const {clamp,lerp}=Taxi;
 const {pi,tau,cs,sn,ink,yellow,white,red,green,at,pop,paint,rect,box,oval,dot,poly,line,grad,label,num,shout,sprite,star,spark,chevrons,check,head,sweat,coin,bubble,halftone}=Art;
 let c,W,H,T,tall,B,safe,info;
 const hot=(id,title,x,y,w,h)=>B.push({id,title,x:x-w/2,y:y-h/2,w,h});
 function icon(name,x,y,z=1,col=ink){
    at(x,y,0,z);
    if(name==='pause'){box(-12,-14,9,28,2,col,null);box(3,-14,9,28,2,col,null)}
    if(name==='play')poly([-9,-14,14,0,-9,14],col,col,3);
    if(name==='sound'||name==='mute'){
      poly([-15,-6,-9,-6,0,-14,0,14,-9,6,-15,6],col,col,3);
      if(name==='sound'){
        for(let i of [8,15]){c.beginPath();c.arc(-1,0,i,-.93,.93);paint(null,col,4)}
      }else{line([7,-6,17,6],col,4);line([17,-6,7,6],col,4)}
    }
    if(name==='help')num('?',-1,-2,45,col);
    if(name==='close'){line([-10,-10,10,10],col,6);line([10,-10,-10,10],col,6)}
    if(name==='share'){
      line([13,-12,-11,0,13,12],col,4);for(let [x,y] of [[12,-12],[-11,0],[12,12]])dot(x,y,6,col,null)
    }
    if(name==='replay'){c.beginPath();c.arc(0,1,13,-1.94,2.87);paint(null,col,4);poly([-13,0,-16,-14,-2,-4],col,col,2)}
    if(name==='crown'){
       poly([-18,-10,-9,-3,0,-16,9,-3,18,-10,14,9,-14,9],yellow,ink,2.5);
       line([-12,12,12,12],yellow,3);dot(0,1,3,red,null)
    }
    if(name==='hand'){
       c.beginPath();c.moveTo(-10,10);c.lineTo(-21,-5);c.quadraticCurveTo(-22,-14,-10,-7);c.lineTo(-9,-24);c.quadraticCurveTo(-5,-33,0,-24);c.lineTo(0,-9);c.quadraticCurveTo(18,-11,17,-1);c.lineTo(15,10);c.lineTo(10,16);c.lineTo(-6,16);c.closePath();paint(white,ink,3.5);
       line([4,-8,4,-2],ink,2.3);line([10,-7,10,0],ink,2.3);
       box(-8,15,20,9,3,'#2ca6fc',ink,3);
       line([-19,-22,-25,-24],ink,3);line([10,-22,16,-25],ink,3)
    }
    pop()
 }
 function round(id,title,ic,x,y,r=29,base=white){
   at(x,y,0,r/30);
   dot(0,4,29,ink,ink,4);dot(0,-1,29,base,ink,4);
   icon(ic,0,-1,1);pop();hot(id,title,x,y,r*2.2,r*2.2)
 }
 function sound(x,y,r){round('sound',info.muted?'开启声音':'关闭声音',info.muted?'mute':'sound',x,y,r)}
 function button(id,title,x,y,w,h,color=yellow,ic='go',angle=0){
   const k=h/86;
   at(x,y,angle,k);c.transform(1,0,-.12,1,0,0);
   const L=w/k/2,fill=color===yellow?'#ff9108':color===green?'#08a8a3':color===red?'#cc2448':'#79a6ce';
   box(-L,9-42,2*L,86,14,ink,ink,7);
   box(-L,-41,2*L,86,14,fill,ink,6);
   box(-L,-43,2*L,77,13,color,ink,5);
   c.save();c.clip();halftone(L-79,3,88,34,7,'#ca390537');
   const f=(T*.69)%3;
   if(f<1){
     let x=-L-70+f*(2*L+180);
     poly([x,-50,x+20,-50,x-31,40,x-55,40],'#ffffff80',null)
   }
   pop();line([-L+13,-35,L-17,-35],'#ffffffa8',4);
   if(ic==='go')chevrons(L-65,-3,1.43,ink);
   else if(ic)icon(ic,-L+44,-3,1.2);
   const s=title.length<=4?46:39;
   label(title,ic==='go'?-21:ic?23:0,-5,s,ink,1.1,ink,'center',L*2-(ic?96:44));
   pop();if(id)hot(id,title,x,y,w+8,h+12)
 }
 function tag(x,y,z,text){
   at(x,y,-.053,z);c.transform(1,0,-.16,1,0,0);
   box(-139,-20,278,46,4,ink,ink,3);
   box(-139,-24,278,45,4,red,ink,4);
   check(-127,-11,4,10,white);check(88,-11,4,10,white);
   label(text,0,-3,23,white,0,ink,'center',170);pop()
 }
 function cover(){
   const r=W/H,portrait=r<1.08;
   let loX,loY,loW,bx,by,bw,bh;
   if(portrait){
      const iw=Math.max(W,H*.54),ih=H;
      sprite('vertical',W*.5,H*.5,iw,ih);
      loW=Math.min(W*.88,H*.463);loX=W*.489;loY=H*.182+safe.top*.49;
      if(H<1080){loY=H*.19+safe.top*.43;loW*=1.02}
      let zh=Math.min(1,H/1070);
      tag(safe.left+25+139*zh,safe.top+49,zh*.97,'滴滴司机大挑战');
      bh=Math.min(97,H*.083);
      bw=Math.min(W*.71,bh*4.32);
      bx=W*.5;by=H-safe.bottom-Math.max(H*.093,bh*1.04);
   }else{
      const iw=Math.max(W,H*1.49),ih=Math.max(H,iw/2.08);
      sprite('cover',W/2-(iw-W)*.12,H*.5-(ih-H)*.012,iw,ih);
      loW=Math.min(W*.417,H*.83);loX=W*.225+safe.left*.52;loY=H*.295+safe.top*.3;
      tag(loX-loW*.126,loY-loW*.25,Math.min(1.16,loW/530),'滴滴司机大挑战');
      bx=W*.802-safe.right*.43;by=H*.799-safe.bottom*.55;bw=Math.min(W*.31,H*.59);bh=bw*.256;
   }
   const f=sn(T*2.9);
   at(loX,loY+f*3,-.038+.004*sn(T*3),1+.007*f);
   sprite('logo',0,0,loW,loW*.464);
   for(let [x,y,t] of [[.31,-.17,0],[-.34,.20,2.9],[.405,.09,4.4]]){
      const k=clamp(sn(T*3+t));
      if(k>.04)spark(x*loW,y*loW,k*loW*.041,T*.43)
   }
   pop();
   const s=portrait?1:clamp(W/1240,.89,1.1);
   if(!info.film)sound(W-safe.right-51*s,safe.top+50*s,29*s);
   if(!info.film)round('help','怎么玩','help',W-safe.right-123*s,safe.top+50*s,29*s);
   if(info.best&&!info.rival&&!info.film){
      const z=bh/96;
      const tx=portrait?W*.5:bx,ty=portrait?by-.95*bh:by-.98*bh;
      at(tx,ty,-.043,z);
      box(-112,-22,224,44,22,ink,white,2.6);
      icon('crown',-82,0,.85);label('最高车费',-22,-1,19,white);num('¥'+info.best,61,-2,31,yellow);pop()
   }
   if(info.rival){
      const rw=Math.min(bw*.95,330);
      button('watch','看对手回放  ¥'+info.rival.score,bx,by-bh*1.06,rw,rw*.19,white,'play',-.04)
   }
   if(info.film){
      shout('六单能赚多少钱？',bx,by-6,51,yellow,550);return
   }
   const pulse=1+.025*sn(T*4);
   button('start',info.rival?'接下挑战':'出车接单',bx,by,bw*pulse,bh*pulse,yellow,'go',-.051);
   const z=bh/100;
   at(bx,by+bh*.792,-.044,z);
   label('按住加速  ·  松手甩客',0,0,23,white,7,ink);
   pop()
 }
 function hud(g){
   const sc=clamp((W-194)/490,.88,1.06),y=safe.top+51;
   at(safe.left+24,y,0,sc);c.transform(1,0,-.09,1,0,0);
   box(0,-31,308,68,12,ink,ink,4);
   box(1,-33,306,62,11,white,ink,4);
   box(1,-33,118,62,11,yellow,ink,4);rect(99,-31,17,58,yellow);
   line([117,-31,117,27],ink,4);
   num('0'+(g.s.id+1),35,-6,48,ink);num('/ 06',84,0,29,ink);
   label(g.s.name,211,-4,27,ink,0,ink,'center',164);
   for(let i=0;i<6;i++)box(4+i*50,34,43,8,3,g.rides[i]?g.rides[i].hit?green:red:i===g.s.id?yellow:white,ink,3);
   pop();
   const x=W-safe.right-49;
   if(!info.film)round('pause','暂停','pause',x,y,29);
   if(W>810&&!info.film)sound(x-74,y,29);
   const cx=info.film?x-55:x-(W>810?200:131);
   at(cx,y,0,sc);
   box(-77,-25,154,52,26,ink,ink,3);coin(-56,0,25);num('¥ '+g.score,16,-3,38,yellow);pop();
   if(g.demo&&!info.film){
     at(W/2,safe.top+(W<1000?142:52));
     box(-74,-22,148,44,22,ink,white,2);dot(-48,0,7,red,null);label('精彩回放',11,-1,21,white);
     pop()
   }else if(g.streak>1&&g.mode!=='land'){
     shout(g.streak+' 连中！',cx,y+62,26,yellow,140)
   }
 }
 function meter(g,x,y,w,z){
    const p=g.p,s=g.s,ok=Math.abs(p-s.goal)<s.radius;
    at(x,y,0,z);
    const len=w/z;
    box(-len/2-10,-28,len+20,62,12,ink,ink,4);
    box(-len/2-10,-31,len+20,60,12,white,ink,4);
    box(-len/2,-22,len,42,5,'#232647',ink,3);
    c.save();c.clip();
    for(let i=0;i<39;i++){
      const k=len/39;
      const a=i/39;
      const color=a<.4?'#ffa119':a<.78?'#ff7720':'#ff3f36';
      rect(-len/2+i*k,-22,k-2.6,42,i/39<=p&&g.mode!=='ready'?color:i>31?'#963041':'#484c6e')
    }
    const m=len*(s.goal-.5),d=len*s.radius;
    rect(m-d,-22,d*2,43,ok?'#89ff64':green);
    for(let j=0;j<6;j++)rect(m-d+2*d*j/6,-22,2,43,'#16aa7b63');
    rect(m-d,-22,4,42,white);rect(m+d-4,-22,4,42,white);
    rect(m-d*.38,-22,d*.76,42,'#f8ff76');
    star(m,0,14,5,yellow,ink,2);
    rect(-len/2,-21,len,6,'#ffffff4a');
    pop();
    at((p-.5)*len,0);
    poly([-14,-42,14,-42,5,-22,5,28,-5,28,-5,-22],white,ink,4);
    poly([-7,-37,7,-37,0,-28],red,null);pop();
    pop()
 }
 function dock(g){
    const idle=g.mode==='ready',mobile=tall||W<900;
    const low=H-safe.bottom,y=mobile?low-Math.min(106,H*.09):H*.87-safe.bottom*.56;
    const w=mobile?W*.794:Math.min(560,W*.447),x=mobile?W/2:W/2-165;
    const z=mobile?clamp((H-safe.bottom-safe.top)/1150,.62,1.08):1;
    if(idle||g.mode==='charge'){
      const ok=Math.abs(g.p-g.s.goal)<=g.s.radius+.00001;
      const line1=idle?'指针到绿区时松手':ok?'松手！':g.p>g.s.goal?'过头啦！等它回来':'瞄准绿区…';
      const gy=mobile?y-106*z:y+17;
      meter(g,x,gy,w,z);
      label(line1,x,gy-67*z,26*z,ok?green:white,7,ink);
      const bx=mobile?W/2:W/2+w/2+25,by=mobile?y+4:y;
      button('gas',idle?'按住油门':ok?'松手甩人！':'踩住油门',bx,by,(mobile?351:265)*z,82*z,ok?green:yellow,idle?'hand':null,-.025);
      if(!mobile&&W>1160&&idle&&safe.bottom<28)label('空格键也行',bx,y+74,17,'#d0daf0');
    }else if(g.mode==='fly'){
      const e=g.error;
      const act=g.action||(Math.abs(e)<=g.s.radius+.00001?'flip':e<0?'gas':'chute');
      const text=({flip:'点一下 · 空翻加赏',gas:'点一下 · 放屁加速',chute:'点一下 · 开伞减速'})[act];
      const done=({flip:'空翻小费 +18',gas:'氮气已排出！',chute:'内裤降落伞！'})[act];
      if(g.air==null&&g.u<.91&&!info.film){
        button('trick',text,W/2,y,406*z,76*z,act==='flip'?green:yellow,'hand',-.02);
        const remain=clamp(1-g.u/.91);
        if(act!=='flip'){
          // Predict the remaining drift if the player acts on this frame.
          const projected=e-Math.sign(e)*.405*(1-g.u),radius=g.s.radius;
          const ready=Math.abs(projected)<=radius;
          const urgent=Math.abs(e)>.405*(1-g.u)+radius;
          at(W/2,y-85*z,0,z);
          box(-148,-11,296,22,10,ink,ink,3);
          const w=radius*425;
          box(-w,-10,2*w,20,4,green,ink,2);dot(0,0,6,yellow,null);
          dot(clamp(projected*425,-135,135),0,12,white,ink,3);
          label(urgent?'快点！':ready?'现在点！':'到绿区再点',0,-37,22,ready?green:white,6,ink);pop()
        }
        box(W/2-165*z,y+54*z,330*z,10,4,ink,ink,3);
        box(W/2-165*z,y+54*z,330*z*remain,10,4,remain>.25?green:red,null)
      }else shout(g.action?done:info.film?g.s.line:'准备着陆！',W/2,y,42*z,yellow,490*z);
    }else if(g.mode==='land'){
       const r=g.result;
       const k=clamp((g.t-.06)*6);
       const yy=mobile?H*.253:safe.top+169;
       const scl=lerp(1.5,1,k)*z;
       at(W/2,yy,-.055,scl);c.globalAlpha=k;
       const tone=r.perfect?yellow:r.hit?green:white;
       const cap=r.perfect?'五星好评！':r.hit?'成功送达！':Taxi.deviation(g,1)<0?'没甩到！':'甩过头啦！';
       shout(cap,0,0,69,tone,460,0);
       for(let i=0;i<5;i++)star((i-2)*46,73,23,5,i<r.grade?yellow:'#9397ae',ink,4,-.12,.52);
       pop();
       if(g.t>.19){
         at(W/2,y-13,-.028,Math.min(1.1,z*1.1));
         box(-245,-40,490,85,11,ink,ink,4);box(-245,-46,490,83,11,white,ink,5);
         label(r.line,-60,-7,31,ink,0,ink,'center',337);
         box(115,-44,128,80,7,r.hit?yellow:'#ffd7d4',ink,4);
         num('+¥'+r.gain,178,-9,44,ink,0,ink,'center',110);pop()
       }
    }
 }
 function sheet(x,y,w,h,col=white){
   box(x-w/2+5,y-h/2+9,w,h,20,ink,ink,5);
   box(x-w/2,y-h/2,w,h,20,col,ink,6);
 }
 function overlay(){
   rect(0,0,W,H,'#080e2ab8');B=[];
   const z=Math.min(1,(W-56)/532,(H-safe.top-safe.bottom-36)/621);
   const ax=W/2,ay=(H+safe.top-safe.bottom)/2;
   at(ax,ay,0,z);
   sheet(0,0,520,580);
   function btn(id,txt,y,color,ic,w=334,h=68){
     button(null,txt,0,y,w,h,color,ic,-.024);
     hot(id,txt,ax,ay+z*y,z*w,z*h)
   }
   round('dismiss','返回','close',210,-240,27);
   B.pop();hot('dismiss','返回',ax+210*z,ay-240*z,60*z,60*z);
   if(info.panel==='help'){
     shout('司机速成班',-22,-221,48,yellow,335);
     const rows=[
       ['按住油门','按住屏幕任意处或空格键，加速！'],
       ['绿区松手','松开急刹，甩进目的地。星标最赚！'],
       ['空中再点一次','甩短放屁，过头开伞，瞄准就空翻。']
     ];
     rows.forEach(([a,b],i)=>{
       let y=-124+i*105;
       dot(-197,y-2,23,yellow,ink,3);
       num(i+1,-198,y-5,35,ink);
       label(a,-157,y-5,27,ink,0,ink,'left');
       label(b,-157,y+33,21,'#45455a',0,ink,'left',386)
     });
     btn('dismiss2','懂了，师傅',207,yellow,'go');
     label('纯属夸张漫画，请勿模仿。非滴滴官方出品。',0,264,15,'#61677b')
   }else{
     shout('中场休息',-21,-208,52,yellow,341);
     head(1,0,-83,133,.08*sn(T*4));
     btn('dismiss2','继续跑单',47,yellow,'play');
     btn('sound',info.muted?'开启声音':'关闭声音',137,white,info.muted?'mute':'sound');
     btn('home','返回车库',224,white,'replay')
   }
   pop()
 }
 function getRank(g){
   const perfect=g.rides.filter(r=>r.perfect).length,n=g.rides.filter(r=>r.hit).length;
   return perfect===6?'人形高铁':n===6?'六单封神':n>=5?'陆地飞行员':n>=4?'漂移老司机':n>=2?'随缘送达':'反向导航';
 }
 function end(g){
   const extra=info.video?104:0;
   const z=Math.min((W-54)/558,(H-safe.bottom-safe.top-34)/(746+extra),1.38);
   const x=W/2,y=(H+safe.top-safe.bottom)/2+(info.film?105-extra*.5:-extra*.5)*z;
   const isHigh=g.high&&!g.demo;
   const n=g.rides.filter(r=>r.hit).length;
   rect(0,0,W,H,'#0f102eac');
   at(x,y,0,z);
   sheet(0,-32,533,649,'#fffbee');
   const banner=info.film?'滴滴司机 · 收车小票':info.rival&&!g.demo?(g.score>info.rival.score?'挑战成功':g.score===info.rival.score?'打成平手':'挑战失败'):g.demo?'回放结束':'滴滴司机 · 收车小票';
   box(-151,-369,302,48,6,ink,ink,3);
   check(-140,-352,4,8,white);check(108,-352,4,8,white);label(banner,0,-347,21,white,0,ink,'center',203);
   head(n>=4?2:3,-158,-224,159,-.19);
   shout(getRank(g),66,-260,49,yellow,302);
   label('今日车费',-10,-183,21);
   num('¥'+g.score,126,-191,79,ink,0,ink,'center',180);
   c.setLineDash([8,7]);line([-228,-130,228,-130],ink,2);c.setLineDash([]);
   const stats=[['成功送达',n+'/6'],['最长连中',g.bestStreak],['五星好评',g.rides.filter(q=>q.perfect).length]];
   for(let i=0;i<3;i++){
     const x=(i-1)*152;
     label(stats[i][0],x,-96,21,'#636277');num(stats[i][1],x,-47,51,ink);
     if(i<2)rect(x+76,-100,2,60,'#d9d0c7')
   }
   for(let i=0;i<6;i++){
     const rx=-189+i*75;
     const r=g.rides[i],col=r.hit?'#1c9278':'#e63340';
     at(rx,40,(i%2?1:-1)*.114);
     dot(0,0,31,null,col,3.5);dot(0,0,26,null,col,1.2);num(i+1,0,-9,24,col);label(r.hit?'送达':'甩飞',0,10,15,col);
     pop()
   }
   let scoretxt=info.film?'你能赚得比我多吗？':isHigh?'刷新纪录  ¥'+g.score:'最高车费  ¥'+info.best;
   if(info.rival)scoretxt=g.demo&&!info.saved?'对手车费  ¥'+info.rival.score:'对手  ¥'+info.rival.score+'   ·   我  ¥'+(g.demo?info.saved.score:g.score);
   label(scoretxt,0,112,22,ink);
   if(info.film){
     sprite('logo',0,212,291,135);pop();return
   }
   button(null,g.demo?'我也来一局':'再跑六单',0,196,396,80,yellow,'go',-.03);
   hot('again','再跑六单',x,y+z*196,408*z,91*z);
   button(null,'回放',-133,310,211,64,white,'replay',-.02);
   hot('replay','回放',x-133*z,y+310*z,222*z,76*z);
   button(null,'发起挑战',111,310,254,64,green,'share',-.02);
   hot('share','发起挑战',x+111*z,y+310*z,270*z,76*z);
   pop();
   if(info.video){
     const cy=y+416*z;
     button('film','生成竖屏视频',x,cy,352*z,61*z,yellow,'play',-.016)
   }
   round('home','返回车库','close',W-safe.right-50,safe.top+49,28);
 }
 function movie(v){
    rect(0,0,W,H,ink);
    const h=Math.min(H-safe.top-safe.bottom-208,W*16/9),w=h*9/16;
    const y=safe.top+72,x=W*.5;
    c.drawImage(v.canvas,x-w/2,y,w,h);
    label(v.ready?'竖屏视频已生成':'正在生成第 '+(v.game.s.id+1)+' / 6 单，请保持页面打开',x,safe.top+35,24,white,0,ink,'center',W-28);
    const by=y+h+67;
    if(v.ready)button('save','保存视频',x-93,by,268,65,yellow,'go');
    button('back',v.ready?'返回':'取消生成',x+(v.ready?149:0),by,v.ready?157:239,65,white,null)
 }
 function draw(ctx,width,height,imgs,time,state){
   W=width;H=height;tall=W/H<.9;T=time;c=ctx;B=[];safe=state.safe;info=state;
   Art.bind(ctx,W,H,imgs,T);
   const g=state.game;
   if(info.clip)movie(info.clip);
   else if(!g)cover();
   else{
     Stage.draw(g,W,H,safe);
     if(g.mode==='end')end(g);
     else{hud(g);dock(g)}
   }
   if(state.panel)overlay();
   if(state.pending){rect(0,0,W,H,'#0c142cd9');label('正在接乘客…',W/2,H/2,32,white);B=[]}
   if(state.toast){
     const s=state.toast;
     box(W/2-185,H*.53-31,370,62,31,ink,white,3);
     label(s,W/2,H*.53,23,white,0,ink,'center',336)
   }
   return B
 }
 return {draw,getRank}
})();
