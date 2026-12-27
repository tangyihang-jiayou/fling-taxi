// Canvas primitives shared by the stage, touch controls and score slips.
const Art=(()=>{
 const {clamp,lerp}=Taxi, ink='#101126',yellow='#ffea27',red='#ff4138', white='#fffdf5',green='#24f59e';
 const pi=Math.PI,tau=2*pi,cs=Math.cos,sn=Math.sin;
 let c,w,h,pic,T;
 function bind(canvas,W,H,images,clock){
   c=canvas;w=W;h=H;pic=images;T=clock;
   c.lineJoin='round';c.lineCap='round';c.textBaseline='middle';
 }
 function at(x,y,a=0,z=1,b=z){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(z,b)}
 function pop(){c.restore()}
 function paint(fill,stroke=ink,lw=3){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke&&lw){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function box(x,y,w,h,r,...style){c.beginPath();c.roundRect(x,y,w,h,r);paint(...style)}
 function oval(x,y,rx,ry,...style){c.beginPath();c.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),0,0,tau);paint(...style)}
 function dot(x,y,r,...style){oval(x,y,r,r,...style)}
 function path(P,closed=true){
   c.beginPath();c.moveTo(P[0],P[1]);
   for(let i=2;i<P.length;i+=2)c.lineTo(P[i],P[i+1]);
   if(closed)c.closePath();
 }
 function poly(P,...style){path(P);paint(...style)}
 function line(P,col=ink,lw=3){path(P,false);paint(null,col,lw)}
 function grad(y1,y2,...colors){
   const g=c.createLinearGradient(0,y1,0,y2);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function font(size,race=false){c.font='900 '+size+'px '+(race?'Racer,':'')+'Heavy,"PingFang SC","Microsoft Yahei",sans-serif'}
 function label(s,x,y,size,col=ink,stroke=0,border=ink,align='center',max=5000,race=false){
   font(size,race);c.textAlign=align;
   if(stroke){c.strokeStyle=border;c.lineWidth=stroke;c.strokeText(s,x,y,max)}
   c.fillStyle=col;c.fillText(s,x,y,max)
 }
 function num(s,x,y,size,col=white,stroke=0,border=ink,align='center',max=5000){
   label(s,x,y,size,col,stroke,border,align,max,true)
 }
 function shout(s,x,y,sz,col,max,angle=-.065){
   at(x,y,angle);c.transform(1,0,-.12,1,0,0);
   label(s,0,sz*.108,sz,ink,sz*.21,ink,'center',max);
   label(s,0,sz*.078,sz,'#f2321b',sz*.111,'#f2321b','center',max);
   label(s,0,-.015*sz,sz,col,sz*.132,ink,'center',max);pop()
 }
 function sprite(im,x,y,width,height){
   const o=pic[im];if(o?.naturalWidth)c.drawImage(o,x-width/2,y-height/2,width,height)
 }
 function star(x,y,r,n=5,col=yellow,outline=ink,lw=3,angle=0,k=.5){
   const P=[];for(let i=0;i<n*2;i++){const a=i*pi/n+angle,d=i%2?r*k:r;P.push(x+sn(a)*d,y-cs(a)*d)}
   poly(P,col,outline,lw)
 }
 function spark(x,y,r,a=0){
   star(x,y,r,4,'#ffec2d',ink,r*.09,a,.27);star(x,y,r*.58,4,'white',null,0,a,.24)
 }
 function chevrons(x,y,z,col,n=2){
   at(x,y,0,z);for(let i=0;i<n;i++){poly([0,-12,8,-12,17,0,8,12,0,12,9,0],col,null);c.translate(13,0)}pop()
 }
 function check(x,y,n,sz,col){
   for(let i=0;i<n;i++)rect(x+i*sz,y+(i%2)*sz,sz+.5,sz+.5,col)
 }
 function head(i,x,y,d,a=0){
   let im=pic.heads;if(!im?.naturalWidth)return;
   const s=im.width/2;
   at(x,y,a);c.drawImage(im,i%2*s,(i>1?s:0),s,s,-d/2,-d/2,d,d);pop()
 }
 function sweat(x,y,r,a){
   at(x,y,a,r/20);c.beginPath();c.moveTo(0,-23);c.bezierCurveTo(-4,-10,-20,11,0,12);c.bezierCurveTo(18,10,5,-12,0,-23);paint('#64ecfc',ink,2.3);dot(-3,4,3,white,null);pop()
 }
 // An articulated paper-doll. Joint positions depend on flight phase, not screen size.
 function passenger(x,y,z,u,pose,action,progress,rotation=0){
   const v=sn(26*T),r=clamp(progress*4),air=pose==='fly';
   const face=pose==='win'?2:pose==='lose'?3:air?0:1;
   let a=air?1.09+.34*(u-.45)+sn(T*11)*.07:0;
   const headTilt=a;
   if(action==='flip')a+=tau*(.5-.5*cs(clamp(progress)*pi));
   if(action==='gas')a-=.24*r;
   if(action==='chute')a=lerp(a,.06,r);
   if(pose==='lose')a=1.2;
   at(x,y,a+rotation,z);
   const skin='#ffad6a';
   function arm(side,ang,bend){
      at(0,-15,ang);line([0,0,0,26],ink,20);line([0,0,0,26],skin,13);
      box(-12,-4,24,23,3,white,ink,3.5);rect(-9,11,17,5,'#b6cce8');
      at(0,26,bend);
      line([0,0,0,26],ink,18);line([0,-2,0,26],skin,11);
      if(side===1){
        at(0,31,-.23);box(-12,-7,24,42,4,'#455072',ink,3);box(-8,-3,16,31,2,'#86e9ff',ink,2);
        line([-5,17,4,9],white,3);dot(0,31,1.7,white,null);pop();
        box(-10,19,22,15,6,skin,ink,3);line([-4,24,10,24],ink,1.5);
      }else{
        for(let i=-2;i<3;i++){let a=i*.65;line([0,27,sn(a)*18,28+cs(a)*20],ink,10)}
        for(let i=-2;i<3;i++){let a=i*.65;line([0,27,sn(a)*18,28+cs(a)*20],skin,5)}
        dot(0,29,9,skin,null)
      }
      pop();pop()
   }
   function leg(side){
     const angle=side*(air?.55+.3*sn(19*T+side):.36);
     at(10*side,20,angle);
     box(-12,-5,24,44,8,'#323858',ink,4);at(0,29,air?.92+.62*sn(17*T+side):-.12);
     box(-11,-8,22,40,5,'#2c3357',ink,4);rect(-6,-3,4,28,'#50587d');
     box(-10,24,27,17,5,'#101329',ink,3);oval(12,35,14,8,'#17192a',ink,3);
     line([-6,36,18,39],white,2.5);pop();pop()
   }
   const chute=action==='chute'&&progress>.09;
   leg(1);leg(-1);
   arm(1,chute?-2.8:air?-1.98+.4*v:-1.34,air?-.6:-1);
   box(-23,-27,46,55,12,white,ink,4);
   poly([-21,5,-13,10,21,4,19,21,-19,21],'#bed6ee',null);
   box(-22,16,44,10,3,'#202943',ink,3);box(-6,17,13,9,1,yellow,ink,2);
   arm(-1,chute?2.8:air?.25+.4*v:1.15,air?.6:.85);
   at(2,-22,air?.82+.31*sn(20*T):.1*v);
   poly([-3,2,-8,37,-2,59,6,48,4,6],'#fd232e',ink,2.8);
   poly([-7,0,6,0,3,10,-4,10],red,ink,2.3);pop();
   head(face,3,-52+sn(20*T)*1.1,air?100:98,air?-headTilt*.56+.09*v:-.09+.03*v);
   if(face===0){sweat(-55,-53,13,-1.7);sweat(-47,-78,9,-1.1)}
   pop();
   if(chute){
     at(x,y,0,z*clamp(progress*6));line([-85,-137,0,-3,85,-137],ink,3.5);
     line([-28,-137,0,-3,28,-137],ink,2.5);
     c.beginPath();c.arc(0,-124,88,pi,tau);
     for(let i=0;i<4;i++)c.quadraticCurveTo(66-i*44,-145,44-i*44,-124);
     paint('#ff4231',ink,4);
     for(let side of [-1,1]){
       c.beginPath();c.moveTo(0,-211);c.quadraticCurveTo(side*42,-196,side*44,-124);c.quadraticCurveTo(side*22,-145,0,-124);paint(white,ink,2)
     }
     pop()
   }
 }
 function coin(x,y,r){
   at(x,y,0,r/23);dot(0,2,23,'#ff8025',ink,3);dot(0,-1,22,'#ffe82d',ink,3);
   dot(0,-1,16,'#ffb60e','#ff8223',2);
   star(0,-1,14,5,'#fff882','#ee7812',1.5,-.18,.52);
   line([-14,-14,-9,-18,-4,-19],white,3);pop()
 }
 function bubble(x,y,txt,tail,scale,maxW){
   font(24);const bw=Math.min(maxW/scale,c.measureText(txt).width+44);
   at(x,y,-.037,scale);let b=clamp((tail-x)/scale,-bw/2+28,bw/2-25);
   box(-bw/2, -30,bw,64,19,ink,ink,4);box(-bw/2,-34,bw,64,19,white,ink,4);
   poly([b-10,30,b+5,53,b+13,30],white,ink,4);rect(b-10,26,23,7,white);
   label(txt,0,-3,24,ink,0,ink,'center',bw-27);pop()
 }
 function halftone(x,y,width,height,sz,color){
   c.fillStyle=color;c.beginPath();
   for(let i=0;i<height/sz;i++)for(let j=0;j<width/sz;j++){
     const px=x+sz*(j+.5*(i%2)),py=y+sz*i;
     c.moveTo(px,py);c.arc(px,py,sz*.29*clamp((i+1)*sz/height),0,tau)
   }
   c.fill()
 }
 return {bind,pi,tau,cs,sn,ink,yellow,white,red,green,at,pop,paint,rect,box,oval,dot,path,poly,line,grad,label,num,shout,sprite,star,spark,chevrons,check,head,sweat,passenger,coin,bubble,halftone,
   get ctx(){return c},get images(){return pic},get W(){return w},get H(){return h},get time(){return T}};
})();
