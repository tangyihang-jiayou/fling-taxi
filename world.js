const Stage=(()=>{
 const {clamp,lerp,coins,deviation}=Taxi;
 const {pi,tau,cs,sn,ink,yellow,white,red,green,at,pop,paint,rect,box,oval,dot,poly,line,grad,label,num,shout,sprite,star,spark,chevrons,check,head,sweat,passenger,coin,bubble}=Art;
 const ease=t=>t*t*(3-2*t);
 const frac=t=>t-Math.floor(t);
 function skyline(g,roadY,drift,W,extra){
   const {images,ctx:c}=Art,city=g.s.city;
   const img=images[['morning','sunset','midnight'][city]];
   const h=roadY+26+extra,w=Math.max((roadY+26)*2.5,W),x=-(w-W)*[.24,.75,.12][city]-drift*.057;
   if(!img?.naturalWidth){rect(0,0,W,h,'#21c4ff');return}
   const start=Math.floor(-x/w);
   for(let i=start;i<=start+1;i++){
     at(Math.floor(x+i*w)+(i%2?w:0),0,0,i%2?-1:1,1);
     c.drawImage(img,0,0,w+1,h);pop()
   }
 }
 function highway(g,y,drift,W,H){
   const night=g.s.city===2,sky=night?'#8799d4':'#ccedff',shade=night?'#474880':'#7594c0';
   const rail=y-34;
   for(let i=-1;i<W/580+1;i++){
     const x=i*580-((drift*.55+g.s.id*113)%580)+268;
     at(x,rail,0,.93);
     poly([-6,0,-3,-164,5,-164,6,0],shade,'#254565',3);
     line([1,-144,8,-166,25,-181,82,-181],'#294165',8);
     line([1,-146,9,-166,26,-181,82,-181],sky,3);
     box(42,-186,53,13,7,'#8092b7','#234262',3);
     box(48,-178,44,6,3,'#ffffb2',null);
     if(night){poly([48,-173,93,-173,160,0,-8,0],grad(-173,0,'#fff49365','#ffcc2200'),null)}
     pop()
   }
   rect(0,rail-1,W,42,shade);
   rect(0,rail,W,7,sky);
   rect(0,rail+7,W,2,'#344e76');
   rect(0,rail+12,W,17,night?'#42416b':'#a8c1db');
   for(let i=-1;i<W/132+2;i++){
     let x=i*132-drift%132;
     rect(x,rail+8,4,22,'#465075');rect(x+5,rail+8,2,22,sky);
     box(x+12,rail+14,22,9,2,i%2?'#fff1c0':'#ff6451','#393656',2)
   }
   rect(0,y-5,W,5,'#262c48');rect(0,y,W,H-y,grad(y,y+155,night?'#3d355b':'#7481a0','#34334f','#15152c'));
   rect(0,y+5,W,3,'#f4e5c4');
   at(0,y+50);Art.ctx.transform(1,0,-.85,1,0,0);
   for(let i=-1;i<W/200+3;i++){rect(i*200-drift%200,0,112,10,'#cbd8ed')}
   pop();
   for(let i=0;i<25;i++){
     let x=frac(i*.763-drift/W*1.22)*W,a=y+frac(i*.218)*99;
     poly([x,a,x+15+(i%8)*12,a+2,x+6,a+3],'#18192f45',null)
   }
 }
 function mark(x,y,z,clock,ok){
   at(x,y+6*sn(clock*5),0,z);
   line([-25,2,0,22,25,2],ink,15);line([-25,2,0,22,25,2],yellow,8);
   at(0,-37,0,1.1);Art.ctx.beginPath();Art.ctx.arc(0,0,24,pi*.78,pi*2.22);Art.ctx.lineTo(0,34);Art.ctx.closePath();paint(ok?green:red,ink,4);
   dot(0,-1,10,white,ink,3);pop();pop()
 }
 function smoke(x,y,size,n,clock,color='#fffdf6'){
   const {ctx:c}=Art;
   for(let i=0;i<n;i++){
     const f=frac(i*.367+clock);
     const xx=x-f*size*4,yy=y-f*size*(1.1+i%2*.47),r=size*(.2+f*.9);
     c.save();c.globalAlpha*=clamp(1.55-1.55*f);
     dot(xx,yy,r,color,ink,2.1);
     dot(xx+r*.5,yy+r*.25,r*.61,color,null);
     oval(xx-r*.3,yy+r*.45,r*.53,r*.22,'#a0accf80',null);c.restore()
   }
 }
 function taxi(g,x,y,size,T){
   const c=Art.ctx,rolling=g.mode==='charge',u=g.u,braking=g.mode==='fly'||g.mode==='land';
   const d=braking?g.mode==='land'?2:g.t:0;
   const kick=sn(clamp(d*2.4)*pi)*Math.exp(-d*2);
   const scale=size/400;
   at(x,y,0,scale);
   oval(0,4,211,13,'#0d0e26a8',null);
   if(rolling||d>0&&d<.45){
     const l=rolling?g.p:1-kick;
     at(-175,-45,0,.35+.8*l,1);
     poly([0,0,-90,-22,-70,-9,-158,7,-76,9,-88,20,0,12],'#ff4625',ink,3);
     poly([0,3,-58,-9,-37,1,-110,7,-39,8,-55,12,0,9],yellow,null);pop()
   }
   if(braking){rect(-300,-5,456,5,'#1516299f');rect(-238,1,410,4,'#1516298f')}
   if(rolling||braking&&d<.62){
      smoke(-132,-3,rolling?16+22*g.p:62,10,T*2)
   }
   at(0,rolling?sn(T*47)*(1+g.p*2)-4:-4-kick*22,rolling?-.03*g.p+sn(T*47)*.006:kick*.205,1,rolling?1-.032*g.p:.998-.07*kick);
   sprite('cab',0,-99,400,200);
   for(const side of [-1,1]){
     const cx=side===1?115.5:-116.2;
     at(cx,-30.5,g.road*.029);c.beginPath();c.arc(0,0,23.2,0,tau);c.clip();
     const im=Art.images.cab;
     if(im?.naturalWidth)c.drawImage(im,-200-cx,-168.5,400,200);pop()
   }
   if(!braking){
     at(-65,-124);
     c.beginPath();c.roundRect(-36,-22,66,44,8);c.clip();
     head(1,2,1+sn(T*6)*2,49,-.09);pop()
   }
   if(!rolling&&sn(T*2)>.9)spark(63,-130,10);
   pop();
   if(braking&&d<.48){
     smoke(115,-6,30,5,T*2.4);
     for(let i=0;i<7;i++)atSpark(117,0,-30-i*24,-14-(i%3)*19,i*.094+d*2)
   }
   pop()
 }
 function atSpark(x,y,dx,dy,u){
   u=frac(u);line([x+dx*u,y+dy*u,x+dx*(u+.12),y+dy*(u+.12)],yellow,3)
 }
 function burst(x,y,t,good,R){
   if(t>1.5)return;
   const c=Art.ctx,k=clamp(t/.28);
   c.save();c.globalAlpha*=clamp((.54-t)/.4);
   star(x,y,R*(.4+.7*k),15,good?'#ffdc15':'#fc5353',ink,4,t,.65);
   star(x,y,R*(.26+.54*k),12,white,null,0,-t,.54);
   c.restore();
   at(x,y);
   for(let i=0;i<44;i++){
     const a=i*2.4,d=R*(.7+frac(i*.742)*2.5),life=1+frac(.33*i)*.5;
     const b=t/life;
     if(b>=1)continue;
     const p=clamp(b*2.1);
     const xx=cs(a)*d*p,yy=sn(a)*d*p-1.7*d*b+R*b*b*5;
     at(xx,yy,a+b*5,clamp((1-b)*2)*R/135);
     if(i%6===0)star(0,0,15,5,yellow,ink,2);
     else if(good)box(-6,-9,12,18,1,[red,green,yellow,'#63e6ff','#ff8fec',white][i%6],ink,1.7);
     else{box(-10,-12,20,26,1,white,ink,1.6);rect(-7,-7,11,2,red);rect(-7,-2,14,2,'#879be0')}
     pop()
   }
   pop()
 }
 function rush(x,y,W,H,time,force){
   if(force<=.05)return;
   const c=Art.ctx;c.save();c.globalAlpha*=force*.74;
   for(let i=0;i<58;i++){
     const a=i*2.4,F=frac(time*1.7+i*.36);
     const dx=cs(a)*W,dy=sn(a)*H;
     const d=.31+.39*F;
     poly([x+dx*d,y+dy*d,x+dx*(d+.42)-sn(a)*6,y+dy*(d+.42)+cs(a)*6,x+dx*(d+.4),y+dy*(d+.4)],i%5===0?ink:white,null)
   }c.restore()
 }
 function draw(g,W,H,safe){
   const {ctx:c,time:T}=Art,t=g.t,mode=g.mode,level=g.s.id;
   const mobile=W/H<.9,ground=mobile?H*.698:H*.735;
   const cabsize=Math.min(W*(mobile?.46:.31),H*.52,430),unit=cabsize/360;
   const cabX=cabsize*.59+W*.018;
   const propScale=Math.min(unit*1.12,W*.28/207,1.34);
   const X=cabX-cabsize*.14,Y=ground-cabsize*.38;
   const endX=W-128*propScale-W*.048;
   const endY=ground-propScale*(116+[0,12,29,0,16,46][level]);
   const D=endX-X;
   const peak=Math.min(Y,endY)-Math.max(safe.top+H*.256,mobile?H*.278:169);
   const active=mode==='fly',land=mode==='land'||mode==='end',hit=g.result?.hit;
   const u=g.u,err=deviation(g,u),impact=land?clamp(1-4*t):0;
   const prog=g.air==null?0:clamp((u-g.air)/Math.min(.44,1-g.air));
   const arc=f=>lerp(Y,endY,f)-4*f*(1-f)*peak;
   const fx=f=>X+D*f,reach=clamp(D*.92,450,980);
   let px=fx(u)+err*reach;
   const liftoff=land&&hit&&level===5?ease(clamp((t-.34)*1.2))*H*.135:0;
   let py=arc(u),size=unit*(.77+(mobile?.85:.48)*sn(pi*u));
   if(land&&hit){px=lerp(px,endX,clamp(t*5));py=endY+8+sn(t*16)*10*impact-liftoff;size*=1+.26*clamp(t*4)}
   if(land&&!hit){
     const side=err<0?-1:1;
     px=endX+side*(Math.max(Math.abs(err*reach),propScale*136)+clamp(t*3)*23);
     py=lerp(endY,ground-18*unit,clamp(t*5))-Math.abs(sn(pi*clamp((t-.2)*2.3)))*38*unit;
   }
   const follow=active?sn(pi*u):0;
   const zoom=1+follow*.25+(land?.23*ease(clamp(t*4)):0);
   const camX=clamp(px-W*.64,0,1e5)+follow*.18*(px-W*.54);
   const openChute=g.action==='chute'?clamp(prog*6):0;
   const camY=land?clamp(t*4)*H*.075:-follow*H*((mobile?.024:.09)+openChute*(mobile?.064:.118));
   const drift=g.road+Math.max(0,camX)*.7;
   const shake=active?clamp(1-t*4):land?impact:0;
   const sx=sn(144*T)*shake*8,sy=sn(174*T)*shake*7;
   skyline(g,ground,drift,W,Math.max(0,(ground-H/2)*(zoom-1)-camY-36));
   const screenX=()=>W/2+(px-W/2)*zoom-camX;
   // Track an overshoot without moving the HUD or exposing any outside edges.
   at(W/2+sx-camX,H/2+sy-camY,0,zoom);c.translate(-W/2,-H/2);
   c.save();c.translate(camX/zoom-14,0);highway(g,ground,drift,W+28,H+40);c.restore();
   if(mode==='ready'||mode==='charge'){
     const pwr=mode==='ready'?0:g.p-g.s.goal;
     const ok=Math.abs(pwr)<g.s.radius;
     for(let i=0;i<26;i++){
       const f=(i+frac(T*1.85))/26;
       if(f<.047||f>.93)continue;
       const xx=fx(f)+reach*pwr*f,yy=arc(f);
       dot(xx,yy,4.7*unit,mode==='ready'?white:ok?green:'#fff46d',ink,1.6*unit)
     }
     if(mode==='charge'){
       const x=endX+pwr*reach;
       line([x-18,endY,x+18,endY],ink,8);line([x-17,endY,x+17,endY],ok?green:red,4)
     }
   }
   if(!land)for(let i=0;i<coins.length;i++){
     let f=coins[i],x=fx(f),y=arc(f);
     if(g.coinFX.includes(i)){
       const q=clamp((u-f)*3);
       if(q<1){at(x,y-q*60);c.globalAlpha*=1-q;num('+5',0,0,36,yellow,5);pop()}
     }else{
       coin(x,y+sn(T*5+i)*5,22*unit);
       spark(x+14*unit,y-15*unit,(9+5*sn(T*6+i))*unit,T*.6)
     }
   }
   const pulse=sn(T*3);
   oval(endX,ground+2,109*propScale,12*propScale,'#10112680',null);
   if(liftoff>0)smoke(endX+35,ground,26,6,T*3);
   at(endX,endY-liftoff,0,propScale);drawTarget(c,level,'back',T,impact,!!hit);pop();
   if(!land&&u<.64)mark(endX,endY-([100,107,148,119,139,130][level])*propScale,propScale*.86,T,mode==='charge'&&Math.abs(g.p-g.s.goal)<g.s.radius);
   taxi(g,cabX,ground,cabsize,T);
   if(mode==='ready'){
     const bs=Math.min(1.21,W/760+.11);
     bubble(Math.max(cabX,W*.21),Y-120*unit-8*pulse,g.s.line,X,bs,Math.min(W*.51,420));
   }
   if(active||land){
     if(active){
       for(let i=0;i<7;i++){
         const b=u-i*.015;
         if(b<=0)continue;
         const xx=fx(b)+deviation(g,b)*reach,yy=arc(b);
         dot(xx,yy,(8-i)*3.6*size,i%2?'#ffec40aa':'#fffceccc',null)
       }
       if(g.action==='gas'){
         smoke(px-size*40,py,42*size,10,T*2,'#c8ff42');
         if(prog<.75)shout('噗！',px-96*unit,py-58*unit,43*unit,green,90*unit)
       }
       if(g.action==='flip'){
          for(let j=0;j<6;j++)spark(px+cs(T*8+j*1.047)*107*size,py+sn(T*8+j*1.047)*107*size,11*size,T*2)
       }
     }
     if(land)burst(px,py,t,hit,140*unit);
     const launch=active?clamp(.26+t*5):1;
     passenger(px,py,size*launch,u,land?(hit?'win':'lose'):'fly',active?g.action:'',prog,land?sn(t*21)*.18*clamp(1-t*1.5):0);
     if(land&&!hit)for(let i=0;i<3;i++)star(px+46*cs(T*6+i*2.1)*unit,py-86*unit+sn(T*6+i*2.1)*11,13,5,yellow,ink,2,T*3)
   }
   at(endX,endY-liftoff,0,propScale);drawTarget(c,level,'front',T,impact,!!hit);pop();
   pop();
   if(active)rush(screenX(),H/2+(py-H/2)*zoom-camY,W,H,T,clamp(sn(u*pi)*1.3));
   if(mode==='charge'&&g.p>.6)rush(W*.56,Y,W,H,T,(g.p-.6)*1.7);
   if(land&&t<.115)rect(0,0,W,H,'rgba(255,252,203,'+(.65*(1-t/.115))+')');
   if(active&&t<.51) {
      const r=clamp((.51-t)*6)*(.74+.32*sn(t*6));
      at(cabX*.91,Y-74*unit,-.16,r);
      star(0,0,99*unit,12,'#ff571c',ink,3,.3,.49);
      shout('甩!!',0,0,66*unit,yellow,140*unit);pop()
   }
 }
 return {draw}
})();
