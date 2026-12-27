// Each catcher's mouth straddles the world origin. The passenger goes between layers.
(() => {
  'use strict';
  const ink = '#111326', milk = '#fff9e7', red = '#ff4033', ruby = '#bd1546', gold = '#ffc829';
  const { PI, sin, cos } = Math;
  const paths = new Map();
  let c;
  function paint(fill, w, edge, path) {
    if (fill) {
      c.fillStyle = fill;
      if (path) c.fill(path); else c.fill();
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = edge;
      if (path) c.stroke(path); else c.stroke();
    }
  }
  function p(d, fill, w = 0, edge = ink) {
    let path = paths.get(d);
    if (!path) { path = new Path2D(d); paths.set(d,path); }
    paint(fill,w,edge,path);
  }
  function line(d,w=2,edge=ink) { p(d,null,w,edge); }
  function ellipse(x,y,a,b,fill,w=0,edge=ink) {
    c.beginPath(); c.ellipse(x,y,a,b,0,0,2*PI); paint(fill,w,edge);
  }
  function dot(x,y,r,fill,w=0,edge=ink) { ellipse(x,y,r,r,fill,w,edge); }
  function rect(x,y,a,b,r,fill,w=0,edge=ink) {
    c.beginPath(); c.roundRect(x,y,a,b,r); paint(fill,w,edge);
  }
  function at(x,y,r,s=1,sy=s) { c.save(); c.translate(x,y); if (r) c.rotate(r); c.scale(s,sy); }
  function end() { c.restore(); }
  const sides = [-1,1];

  function star(x,y,r,color=milk,rot=0) {
    at(x,y,rot,r);
    p('M0 -1 Q.1 -.13 .76 0 Q.1 .1 0 1 Q-.1 .1 -.76 0 Q-.1 -.13 0 -1',color);
    end();
  }
  function bolt(x,y) {
    dot(x,y,3.1,'#9cadce',1.5);
    dot(x-1,y-1,1,'white');
    at(x,y,-.72); line('M-1.8 0H1.8',1.1); end();
  }

  // Flip-clock style seven-segment display. Path is built once per segment.
  function displayDigit(x,digit,color) {
    at(x,38,0);
    c.transform(1,0,-.09,1,2,0);
    const segments = [119,36,93,109,46,107,123,37,127,111][digit];
    for (let i=0;i<7;i++) {
      const y = ~~(i/3)*17;
      const vertical = i%3;
      at(vertical === 2 ? 18 : 0,y,vertical? PI/2 : 0);
      p('M1 0L4 -2.7H13.6L16.6 0L13.6 2.7H4Z',segments & (1<<i)?color:'#3c3040');
      end();
    }
    end();
  }
  function timeclock(front,t,j,ok) {
    const lamp = ok ? '#5dff94' : '#ffde53';
    if (!front) {
      // Two actual alarm bells, on springs
      for (const s of sides) {
        at(81*s,-15,-s*(.45+.1*sin(30*t)*j),1.08*s,1.08);
        rect(-4,-6,9,22,2,'#94a4c2',3);
        dot(0,-21,5,gold,2.8);
        p('M-20 0C-20 -29 20 -29 20 0Z',red,3.6);
        p('M-10 -18Q0 -15 -7 -2H-18Q-18 -14 -10 -18',ruby);
        line('M6 -16Q11 -14 13 -9',3.6,'#ffdd98');
        rect(-22,-3,44,7,3,gold,3.2);
        end();
      }
      rect(-98,-10,196,66,14,'#fe5241',5);
      line('M-85 -5 H83',2,'#ffb270');
      rect(-74,-16,148,29,6,'#adb9ca',3.5);
      rect(-67,-10,134,25,4,ink,2);
      rect(-62,-8,124,4,1,'#452636');
      return;
    }
    rect(-85,96,31,18,4,'#465274',4);
    rect(54,96,31,18,4,'#465274',4);
    rect(-98,6,196,100,13,'#bf1b41',5);
    rect(-97,7,193,90,11,red);
    p('M-95 48V17Q-95 7 -83 8H84Q95 8 95 19V27L70 19H-75L-88 30Z','#ff815a');
    line('M-88 14H-55M-47 14H-41',3.8,milk);
    rect(-89,18,178,77,9,'#d98e7f',3);
    rect(-89,18,178,71,9,milk,2.7);
    p('M-85 72L-78 79H71Q84 79 86 71V81Q86 87 78 87H-77Q-86 87 -86 80Z','#ffd8a4');
    rect(-80,26,130,58,8,'#676880',3);
    rect(-77,29,124,50,6,'#231f36',2.5);
    p('M-75 58L-52 31H-10L-49 77H-70Q-75 77 -75 72Z M0 31H11L-26 77H-37Z','#31283f');
    displayDigit(-69,0,lamp);
    displayDigit(-44,8,lamp);
    displayDigit(-7,5,lamp);
    displayDigit(18,9,lamp);
    for (let i=0;i<2;i++) dot(-16,47+i*15,3.4,sin(t*8)<-.7?'#91534c':lamp);
    dot(68,42,12,'#737895',2.6);
    dot(68,41,9,ok?'#20df7c':sin(t*9)>0?'#ff4c2a':'#ba1f39',2);
    if(ok) line('M63 41L67 45L74 37',3,milk);
    else dot(65,38,2.6,'#ffa48b');
    for(let k=0;k<3;k++) rect(57,61+k*6,22,3,1.5,'#55445b');
    bolt(-82,24); bolt(82,24);
    rect(-73,2,146,9,3,'#fff3bf',3.5);
    rect(-66,5,132,2,1,'#e29b69');
  }

  function fishcake(x,y,r) {
    at(x,y,r);
    p('M-14 1Q-19 -5 -12 -7Q-13 -14 -7 -12Q-4 -19 1 -14Q7 -18 9 -11Q17 -12 14 -4Q20 1 14 5Q16 12 9 12Q5 18 1 14Q-4 19 -7 13Q-15 15 -13 7Q-20 5 -14 1',milk,2.6);
    line('M-9 6C-15 -4 -3 -15 6 -8S8 8 0 7S-6 -3 -1 -3Q3 -4 3 1',3.1,'#ff7094');
    end();
  }
  function pepper(x,y,r) {
    at(x,y,r);
    p('M-15 6C0 7 0 -10 11 -7C24 -3 7 17 -15 6Z','#ed243b',2.5);
    line('M9 -4Q5 -4 3 0',2,'#ffbd6a');
    p('M8 -6Q13 -14 16 -9L22 -13Q25 -7 16 -6L16 -2L13 -5L12 -3Z','#83d53e',1.7);
    end();
  }
  function hotpot(front,t,j) {
    if (!front) {
      for (let i=0;i<3;i++) {
        const a=(t*.66+i*.39)%1;
        at((i-1)*34+4*sin(7*a+i),-14-a*32,0,.85+a*.2);
        c.globalAlpha *= .9*sin(a*PI);
        line('M0 0C-16 -15 16 -18 1 -33',7,'#fffcee');
        end();
      }
      for (const s of sides) {
        at(93*s,26,s*.03,s,1);
        rect(-12,-17,38,38,10,null,12);
        rect(-12,-17,38,38,10,null,6,'#fb9a32');
        line('M8 -18H13Q24 -18 25 -11',2,'#fff7ae');
        end();
      }
      ellipse(0,0,100,18,'#ffb445',4.5);
      ellipse(0,0,94,13,'#ad2930',3);
      ellipse(0,3,92,10,'#f74a23');
      for (let k=0;k<3;k++){
        at(51+5*k,-5, .25*k-.15+.07*cos(t*3+k));
        p('M0 0Q-5 -14 -8 -27Q-9 -35 -2 -32Q2 -42 7 -34Q16 -33 10 -21L6 0Z',['#77c728','#aae63e','#48ba53'][k],2.4);
        line('M3 -2L1 -26',2.8,'#faffab');
        end();
      }
      for (let i=0;i<4;i++) {
        at(-58+7*i,-3,(i-3)*.15+sin(t*3)*.04);
        rect(-3,-28+i%2*7,6,30,2,'#fffcd3',1.8);
        ellipse(0,-27+i%2*7,6,5,'#ffd476',2);
        end();
      }
      fishcake(-24,-10+1.5*sin(5*t),-.46+t*.22);
      pepper(10,-14+sin(4*t),-.18);
      for(let k=0;k<11;k++) {
        let u=(t*1.9+k*.58)%1;
        const x=(k*47)%164-82;
        ellipse(x,3-6*sin(k*7)-sin(u*PI)*4,(1-u)*5+1,3*(1-u)+1,'#ffda54');
      }
      return;
    }
    ellipse(0,102,63,11,'#5d2432',4);
    p('M-54 75L-61 101Q0 117 61 101L54 75Z','#8f223d',3.5);
    p('M-97 1Q-96 95 0 95Q96 95 97 1Q5 22 -97 1Z',red,4.6);
    p('M-94 11C-90 88 0 84 51 51Q79 32 78 9L94 8Q91 93 0 92Q-88 91 -94 11','#bb1644');
    p('M-27 85Q62 91 86 41Q69 100 -27 85','#741840');
    line('M-79 25Q-76 45 -60 54',7,'#ff9950');
    line('M-81 25L-80 29',4.5,milk);
    p('M-100 0Q-100 12 -88 16Q0 36 88 16Q100 12 100 0Q49 19 -26 11Q-75 9 -100 0Z',gold,3.6);
    line('M-82 11Q-49 18 -29 17M41 17L56 16',3.2,'#fffbd9');
    p('M4 77C-17 80 -30 66 -20 49Q-18 59 -14 59C-16 43 4 44 0 29Q16 37 12 53Q20 52 20 46C32 59 23 78 4 77Z',gold,3);
    p('M-1 74C-11 72 -13 63 -6 57Q-4 62 -2 61Q3 56 3 50Q20 70 -1 74',milk);
    for(const s of sides) {
      at(47*s,48,-s*.2,s,1);
      line('M-15 10Q0 8 14 2M-9 -1L10 -7',3,'#ffcd50');
      end();
    }
    pepper(-53,5+cos(t*3),-.1);
    ellipse(74,6,7,4,'#83c73c',2);
    ellipse(74,6,3,1.9,'#ffff9c');
    for(let k=0;k<6;k++){
      const u=(t*.6+k*.39)%1, x=(k%2?1:-1)*(36+8*k);
      const h=u*(1-u)*76 + j*(k%3+1)*6;
      dot(x,3-h,3.6-u*2,'#ffae27',1.3,'#a72b27');
    }
  }

  function toilet(front,t,j,ok) {
    const porcelain='#fcfdff', cold='#94c2f0';
    if(!front) {
      // Side hinge partly exposes the raised lid
      at(57,1,-.04-.02*sin(t*2)-j*.18);
      p('M-20 -3C-27 -34 -24 -77 17 -77Q52 -77 52 -39L47 9Z',cold,4.3);
      p('M-27 -3C-34 -34 -31 -77 10 -77Q45 -77 45 -39L40 9Z',porcelain,3.3);
      p('M-19 -9C-24 -42 -17 -68 9 -68Q40 -68 36 -35L32 -3Z','#c2e6ff',2,'#719acf');
      p('M-16 -20C-16 -43 -12 -57 7 -59Q35 -60 34 -26L30 -7H-16Z','#e7f5ff');
      line('M-12 -22L8 -49 M-1 -20L20 -48',4.5,porcelain);
      end();
      rect(50,-9,44,14,4,'#7d9ebc',3.6);
      ellipse(-12,1,94,17,porcelain,4.5);
      ellipse(-12,0,80,11,'#4976c3',3);
      ellipse(-15,2,74,9,'#45deff');
      ellipse(-15,4,48,6,'#089ae8');
      for (let i=0;i<6;i++) {
        const a=t*3+i*PI/3;
        ellipse(-14+53*cos(a),3+4*sin(a),7,1.6,'#eaffff');
      }
      return;
    }
    p('M-25 47H92L78 91Q97 104 88 109Q37 119 -34 110Q-39 95 -20 84Z',porcelain,4.6);
    p('M-19 51H88L74 93Q79 97 82 102Q31 105 8 101L21 85L-14 88Z',cold);
    p('M-19 53H79Q56 89 -16 84Z','#517dcd');
    line('M-28 105Q30 111 83 105',3,'#a4caff');
    p('M-103 4Q-103 79 -26 79Q19 80 49 54Q64 44 94 50L97 5Q-10 23 -103 4Z',porcelain,4.8);
    p('M-96 10Q-74 65 -35 64Q3 68 29 42Q38 31 49 23Q18 32 -60 26L-53 16L94 9L91 47Q60 40 43 55Q14 79 -27 76Q-87 75 -96 10Z',cold);
    p('M-33 74C19 71 36 38 63 38Q75 37 91 41V47Q58 41 43 54Q13 79 -33 74Z','#668cda');
    line('M57 61H53Q44 61 38 68Q28 80 40 91H59',9);
    line('M57 61H53Q44 61 38 68Q28 80 40 91H59',4,'#fff');
    line('M-85 26Q-78 49 -55 55',4,'#bbe7ff');
    p('M-106 0C-109 22 -75 24 -14 26Q75 26 82 11H98V0Q71 5 43 8Q-57 17 -106 0Z',porcelain,3.9);
    p('M-100 8Q-68 26 59 14Q34 29 -73 20Q-98 17 -100 8','#b2d2ff');
    // Toilet paper roll with a perforated, waving end
    at(84,24,.04+.04*sin(t*4)+.18*j);
    p('M-15 4H17Q18 27 23 34L17 32L12 36L6 32L2 37L-4 34L-11 38Q-17 27 -15 4',milk,2.5);
    line('M-12 23H-8M-4 23H1M6 23H10M14 23H17',1.8,'#ad9b9a');
    rect(-18,-12,36,27,8,porcelain,3);
    ellipse(14,1,10,13.5,'#e3eeff',2.8);
    ellipse(14,1,4.5,6.5,'#92604f',2.4);
    line('M-11 10H3',3,'#b5c9ec');
    end();
    for(let i=0;i<4;i++) {
      const x=[-69,-47,36,47][i], u=(t*.72+i*.31)%1;
      const h=(ok?34:12)*u*(1-u)*4+12*j;
      dot(x,-h+2,2+2*cos(u*1.7),'#faffff',1.5,'#289ddb');
    }
    star(-80,39,8+3*sin(t*5),'#59cdff');
    star(-92,21,5+2*cos(t*5),porcelain);
  }

  function heart(x,y,r,size,fill) {
    at(x,y,r,size);
    p('M0 10C-5 5 -13 1 -11 -6Q-8 -14 0 -7Q8 -14 11 -6C13 1 5 5 0 10Z',fill,2.2);
    line('M-7 -4Q-7 -6 -5 -6',2.5,milk);
    end();
  }
  function berry(x,y,r,s=1) {
    at(x,y,r,s);
    p('M0 11C-9 8 -16 -11 0 -11C16 -11 9 8 0 11Z','#ff2846',2.3);
    p('M-2 8Q4 5 7 -5Q11 -1 0 10Z','#bf1550');
    for (let i=0;i<3;i++) dot((i-1)*4,i===1?3:-1,1.1,'#ffe393');
    p('M-8 -9L-4 -13L-1 -11L1 -15L3 -11L8 -11L5 -6L0 -8L-3 -6Z','#6ac85a',1.8);
    end();
  }
  function cream(x,y,r=0,s=1) {
    at(x,y,r,s);
    p('M-9 2Q-11 -2 -7 -5Q-6 -10 3 -13Q0 -9 7 -6Q11 -4 9 -1Q15 7 3 8Q-9 10 -9 2Z',milk,2.2);
    line('M-8 1Q-2 3 3 -1M-5 -5Q-2 -4 0 -6',2,'#f5b99c');
    end();
  }
  function cake(front,t,j,ok) {
    if (!front) {
      ellipse(0,0,67,12,'#ffdae4',4);
      ellipse(0,1,49,8,'#ff7a9e',2.3);
      for(const s of sides) {
        const a=s*(.24+.08*sin(3*t))+.2*j;
        at(s*32,-5,a);
        line('M0 3V-26',5);
        line('M0 3V-26',1.8,gold);
        heart(0,-31,0,1.35,s===1?'#ff2b5f':'#ff91ad');
        end();
        cream(s*13,-10,0,.8);
        berry(s*57,-7,s*.42,1.02);
        star(s*30,-46,5+sin(5*t),milk);
      }
      return;
    }
    ellipse(0,102,109,13,'#c16a42',4);
    ellipse(0,98,109,13,gold,3.5);
    p('M-98 54H98V95C98 112 -98 112 -98 95Z','#ffc5d4',4);
    p('M38 57H96V94Q94 101 41 104Z','#f97a9f');
    p('M-96 89Q0 103 96 89V95Q0 111 -96 95Z','#ff406b');
    for(let k=-4;k<=4;k++){
      heart(k*20,85-k*k*.38,-.03*k,.53,'#f9355b');
    }
    ellipse(0,54,98,14,'#fff0cc',3.7);
    p('M-98 54Q-100 68 -89 66Q-85 82 -72 69Q-60 82 -51 72Q-29 85 -22 73Q-4 87 11 73Q21 85 31 74Q50 84 59 71Q68 84 77 69Q94 79 98 54Q5 76 -98 54Z',milk,2.8);
    p('M-67 1Q0 21 67 1V48C67 64 -67 64 -67 48Z','#ff759b',3.9);
    p('M20 13L65 4V46Q58 53 27 54L28 24Z','#d44176');
    line('M-64 36Q0 46 64 36',5.5,'#fff0c7');
    p('M-67 0V13Q-61 32 -50 19Q-40 36 -32 21Q-25 24 -21 21Q-17 41 -6 24Q5 31 10 23Q18 38 26 22Q37 27 42 20Q51 38 57 18Q66 22 67 10V0Q48 16 -23 10Q-55 7 -67 0Z',milk,3.3);
    line('M-53 9L-29 13M38 12L47 11',2.8,'#f8ceb2');
    for(let i=-4;i<=4;i++){
      const x=i*19;
      const y=56-i*i*.59;
      if(i%2) berry(x,y,.075*i,.88);
      else cream(x,y,.095*i,1);
    }
    for(const s of sides) {
      cream(92*s,55,s*.4,.86);
      star(79*s,80,4+cos(t*4+1),milk);
    }
    if(ok || j>0) {
      for(let i=0;i<5;i++) {
        const u=(t*.74+i*.212)%1;
        heart((i%2?1:-1)*(44+11*i)+4*sin(5*u),-8-56*u,.2*sin(i),.55*sin(u*PI),'#ff5781');
      }
    }
  }

  // Stuffed toys are drawn behind a second, translucent glass panel
  function plush(x,y,rot,type,ok) {
    at(x,y,rot);
    const fur = ['#ff8dbe','#ffe9ae','#fdfafa'][type];
    for(const s of sides) {
      at(13*s,-12,s*.29);
      if(type===2) {
        ellipse(0,-6,6.9,14,fur,2.8);
        ellipse(0,-7,3.3,9,'#ff90af');
      } else if(type===1) {
        p('M-8 3L1 -12L8 3V10H-8Z',fur,3);
        p('M-4 0L1 -7L4 1Z','#ff897f');
      } else {
        dot(0,0,9,fur,2.9); dot(0,0,5,'#dd4c79');
      }
      end();
    }
    rect(-16,8,32,26,10,fur,2.8);
    ellipse(0,0,22,16,fur,2.8);
    for(const s of sides) {
      ellipse(14*s,4,4.1,2.6,'#ff637c');
      if (ok) {
        at(s*9,0,0); line('M-3 0Q0 -5 3 0',2.7); end();
      } else ellipse(9*s,-1,2.1,3,ink);
      ellipse(13*s,21,7.8,6.5,fur,2.5);
    }
    if(type===0) ellipse(0,5,7.7,6,'#ffddc7');
    line('M-5 5Q-2 8 0 4Q2 8 5 5',1.7);
    ellipse(0,2,2.7,1.7,ink);
    end();
  }
  function arcade(front,t,j,ok) {
    if(!front) {
      rect(-96,-7,192,115,6,'#34bdd8',4.5);
      rect(-85,-1,170,82,3,'#345999',3.2);
      // Chrome overarm and claw offset to one side of the opening
      p('M81 4V-65Q81 -72 72 -72H38V-59H68V4Z','#6cd5f5',3.6);
      line('M74 -9V-64H65',2.4,'#e2fff8');
      rect(34,-74,23,20,5,gold,3);
      line('M39 -61L44 -68 M47 -61L52 -68',2.7,'#ab5e42');
      at(45,-53,.12*sin(t*3)+.3*j);
      line('M0 -1V18',4);
      for(const s of sides) {
        at(0,15,-s*j*.35,s,1);
        p('M0 0L16 11L14 19L8 24L12 13L0 7Z','#aad6f8',2.5);
        end();
      }
      rect(-8,12,16,9,3,'#ff4778',2.3);
      dot(0,16.5,2,milk);
      end();
      rect(-99,-8,198,12,5,'#ff6992',3.5);
      rect(-79,-5,158,12,3,ink,2);
      return;
    }
    // Curled plush pile occupies only the bottom of the cabinet
    rect(-95,6,190,99,5,'#8bdffb',3.6);
    rect(-85,7,170,75,3,'#407dcb',3);
    rect(-78,9,156,63,4,'#42b3db');
    for(let i=0;i<11;i++) dot(-73+15*i,61+8*sin(i*7),11,[gold,'#ff5c7b','#4cd3d7'][i%3],2.7);
    plush(-56,43-4*j,.24,0,ok);
    plush(48,44-6*j,.25,2,ok);
    plush(-9,50-12*j,-.21,1,ok);
    p('M-81 9H-36L-72 70H-81Z M-26 9H-13L-50 71H-62Z M47 9H77L40 73H10Z','#ddf8ff43');
    for(const s of sides) {
      rect(s*90-8,4,16,81,4,'#ff477e',3.2);
      for(let k=0;k<5;k++) dot(90*s,16+12*k,3.1,Math.floor(t*7+k)%3===0?'white':'#ffda38',1.4);
    }
    rect(-97,2,194,10,4,'#79fff0',3.6);
    line('M-77 6H-45 M-33 6H-25',2.5,'white');
    rect(-87,102,30,11,4,ink);
    rect(57,102,30,11,4,ink);
    rect(-97,74,194,34,6,'#ff477e',4.2);
    rect(-38,88,76,17,6,'#a51c4d',2.7);
    rect(-31,91,62,7,3,ink);
    rect(64,91,17,10,3,'#ffe064',2);
    rect(70,93,5,6,1,ink);
    p('M-96 69H96L103 81Q104 87 99 87H-99Q-104 87 -103 81Z','#17bfc2',3.6);
    p('M-94 70H94L100 80H-100Z','#72fff5');
    rect(-72,72,28,8,3,'#7382bf',2.5);
    at(-58,74,.1*sin(t*2)-.25);
    rect(-3,-15,6,16,2,'#a0b6cc',2.2);
    dot(0,-15,9.4,'#ff344a',2.8);
    dot(-3,-18,3,'#ffb997');
    end();
    rect(36,69,22,9,4,'#ff324a',2.5);
    rect(64,69,22,9,4,gold,2.5);
    star(17,26,6+3*sin(t*4),'#e0ffff');
    star(62,50,5+cos(t*4),'#ffffff');
  }

  function rocket(front,t,j,ok) {
    if (!front) {
      // The cap flips up, so the astronaut can board through the nose
      at(75,0,.07*sin(t*3)-.05*j);
      p('M-4 -3Q-16 -35 36 -70Q33 -44 40 -24Q44 -16 34 -11L10 1Z',red,4.1);
      p('M35 -64L35 -36Q36 -25 39 -22L34 -16L19 -10Q31 -29 35 -64Z',ruby);
      line('M4 -19Q6 -31 15 -38',4.2,'#ffac7d');
      p('M-6 -8L36 -24L41 -14L0 3Z','#bde5ff',3.4);
      end();
      // Booster fins
      for(const s of sides) {
        at(s*60,54,0,s,1);
        p('M-1 -24Q49 -16 49 51L30 41L18 33L-7 29Z',red,4.3);
        p('M4 -18Q12 7 31 19L47 43L18 28H-4Z',ruby);
        line('M20 -8Q37 3 39 19',5,'#ff9468');
        end();
      }
      ellipse(0,1,77,17,'#b5d3f3',4.1);
      ellipse(0,2,68,11,'#35406c',3.5);
      ellipse(-11,4,51,7,ink);
      return;
    }
    for (const s of sides) {
      at(s*30,99,0,1,.76+.12*cos(t*42+s)+(ok ? .19 : 0));
      p('M-22 -4Q-24 23 -8 32L-8 23Q-3 38 7 45L9 30Q20 26 21 -2Z','#ff6335',3.3);
      p('M-17 -3Q-17 14 -8 19L-7 12Q-4 26 3 32L8 13Q8 22 15 16L17 -3Z','#ffdb46');
      p('M-9 -4Q-4 14 1 18L3 10L10 12L12 -4Z',milk);
      end();
      at(s*30,89,0);
      p('M-18 -5H17L25 13Q0 21 -25 13Z','#505a87',3.7);
      line('M-17 9Q1 14 18 9',2.4,'#a6e3ff');
      end();
    }
    p('M-77 0Q-77 73 -50 94Q0 105 50 94Q77 75 77 0Q0 26 -77 0Z','#f5faff',4.4);
    p('M21 15Q9 83 -59 79L-50 92Q0 102 49 92Q76 65 75 3Z','#9dc3f1');
    p('M-66 62Q0 79 66 62Q64 75 55 86Q0 97 -55 86Q-63 75 -66 62',red,2.9);
    p('M11 72L64 64L56 83L4 89Z',ruby);
    p('M-77 0Q-76 8 -76 13Q-5 34 76 13V0Q0 25 -77 0Z','#e94d40',3.6);
    line('M-62 9Q-51 13 -36 14',3,'#ffb658');
    dot(0,48,30,'#445787',3.8);
    dot(0,46,26,'#ffbf31',2.7);
    for (let i=0;i<8;i++) dot(22.6*cos(i*PI/4),46+22.6*sin(i*PI/4),1.6,ink);
    dot(0,46,19.7,'#1165c8',2.8);
    ellipse(-2,43,15.8,13.7,'#47c7fa');
    line('M-12 47Q-11 35 1 34',3.5,'#f3fcff');
    dot(10,51,2.5,'#c7fffc');
    if(ok) star(2,45,12,'#fff9c3',.15*sin(6*t));
    for(const s of sides) {
      bolt(s*62,25); bolt(s*56,55);
      at(s*45,41,.22*s,1,1);
      for(let k=-1;k<=1;k++) rect(-6,k*5,12,2.6,1,'#485280');
      end();
    }
  }

  const stops = [timeclock, hotpot, toilet, cake, arcade, rocket];
  window.drawTarget = function drawTarget(ctx,kind,layer,time=0,impact=0,success=false) {
    c=ctx;
    c.save();
    c.lineJoin='round';
    c.lineCap='round';
    c.scale(1+.048*impact,1-.12*impact);
    stops[kind](layer==='front',time,impact,success);
    c.restore();
    c=null;
  };
})();
