// Simulation uses fractions of the trip. Every aspect ratio has the same hit boxes.
const Taxi = (() => {
  const orders = [
    ['全勤打卡机','九点打卡，八点五十九了！','全勤保住了！','人到了，魂还在路上','这下得请年假了',.58,.135,1.72,0],
    ['重庆牛油锅','师傅，我想吃点热乎的！','本人已涮熟！','差点火候','飞到隔壁清汤锅了',.71,.11,1.56,0],
    ['五星级马桶','快！刚才那锅太辣了！','精准入座！','裤子先到了','师傅，纸还在车上！',.43,.095,1.42,1],
    ['前任的婚礼','赶婚礼！前任说缺个惊喜！','随了个本人！','被拦在门口了','直接飞到二婚现场',.65,.084,1.35,1],
    ['巨型娃娃机','我闺女想抓个爸爸！','喜提亲爹！','投了个寂寞','被当赠品弹出来了',.51,.073,1.21,2],
    ['月球专线','老板说这周要去月球出差！','已读，已登月！','出差变出糗','下一站，火星！',.75,.065,1.1,2]
  ].map(([name,line,win,low,high,goal,radius,period,city],id)=>({name,line,win,low,high,goal,radius,period,city,id}));
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const r3=x=>Math.round(x*1000)/1000;
  const coins=[.28,.5,.72];
  const flightDuration=1.62, anticipation=.135;
  const wave=(s,sec)=>1-Math.abs((sec/s.period)%2-1);
  function stop(seed,index){
    const s=orders[index];
    const variation=(((seed*(index+131)+index*23947)%113)/112-.5)*(index?.24:.08);
    return {...s,goal:r3(s.goal+variation)};
  }
  function newShift(seed=Math.floor(Math.random()*10000),demo=null){
    const g={seed,demo,rides:[],score:0,streak:0,bestStreak:0,road:0,clock:0};
    ready(g);return g;
  }
  function ready(g){
    const s=stop(g.seed,g.rides.length);
    Object.assign(g,{s,mode:'ready',t:0,p:0,u:0,bonus:0,air:null,action:'',coins:0,passed:0,
      error:0,hold:0,result:null,release:0,coinFX:[],lastCue:-1});
  }
  function charge(g){
    if(g.mode==='ready'){g.mode='charge';g.t=0;return true}
    return false;
  }
  function release(g,p=g.p){
    if(g.mode!=='charge')return false;
    g.mode='fly';g.hold=g.t;g.t=0;g.p=r3(p);
    g.error=r3(g.p-g.s.goal);
    return true;
  }
  function trick(g,u=g.u){
    if(g.mode!=='fly'||u>.91||u<.035||g.air!=null)return '';
    g.air=r3(u);
    const e=g.error;
    // A single push or chute imparts a velocity change for the remaining airtime.
    g.action=Math.abs(e)<=g.s.radius+.00001?'flip':e<0?'gas':'chute';
    g.bonus=g.action==='flip'?0:-Math.sign(e)*.405;
    return g.action;
  }
  function deviation(g,u){
    return g.error*u+(g.air===null?0:g.bonus*Math.max(0,u-g.air));
  }
  function score(g){
    const miss=Math.abs(r3(deviation(g,1))),s=g.s;
    const hit=miss<=s.radius,perfect=miss<=s.radius*.38;
    g.streak=hit?g.streak+1:0;
    g.bestStreak=Math.max(g.streak,g.bestStreak);
    const grade=perfect?5:hit?4:miss<s.radius*1.65?3:miss<s.radius*2.7?2:1;
    const gain=(perfect?88:hit?58:0)+(g.action==='flip'?18:0)+g.coins*5+Math.max(0,g.streak-1)*10;
    const line=hit?s.win:deviation(g,1)<0?s.low:s.high;
    g.score+=gain;
    g.result={grade,gain,miss,hit,perfect,line,p:g.p,air:g.air,action:g.action,coins:g.coins};
    g.rides.push(g.result);g.t=0;g.mode='land';
  }
  function advance(g,snd){
    if(g.mode!=='land')return;
    if(g.rides.length===orders.length){g.t=0;g.mode='end';snd('finish')}
    else{ready(g);snd('horn')}
  }
  function update(g,dt,snd=()=>{}){
    g.t+=dt;g.clock+=dt;
    const rec=g.demo?.[g.s.id];
    if(g.mode==='ready'){
      if(rec&&g.t>.94){charge(g);snd('start')}
    }else if(g.mode==='charge'){
      g.p=wave(g.s,g.t);g.road+=dt*(160+g.p*1360);
      if(Math.abs(g.p-g.s.goal)<g.s.radius&&g.t-g.lastCue>.38){
        g.lastCue=g.t;snd('zone')
      }
      if(rec&&g.t>=rec.p*g.s.period){release(g,rec.p);snd('brake')}
    }else if(g.mode==='fly'){
      if(g.t-dt<anticipation&&g.t>=anticipation)snd('launch');
      g.road+=dt*Math.max(0,1-g.t*3)*1100*g.p;
      g.u=clamp((g.t-anticipation)/flightDuration);
      if(rec&&rec.air!=null&&g.air==null&&g.u>=rec.air){trick(g,rec.air);snd(g.action)}
      for(let i=g.passed;i<coins.length&&g.u>=coins[i];i++){
        g.passed++;
        if(Math.abs(deviation(g,coins[i]))<=.088){
          ++g.coins;g.coinFX.push(i);snd('coin')
        }
      }
      if(g.u>=1){score(g);if(g.result.hit)snd('land'+g.s.id);snd(g.result.perfect?'perfect':g.result.hit?'hit':'miss')}
    }else if(g.mode==='land'){
      if(g.t-dt<.28&&g.t>=.28)snd('stamp');
      if(g.t>1.82)advance(g,snd)
    }
  }
  // Challenge links store seed + control inputs only. Re-simulate to get the rival score.
  function code(g){
    return [g.seed,...g.rides.flatMap(v=>[Math.round(v.p*1000),v.air==null?999:Math.round(v.air*1000)])].map(n=>n.toString(36)).join('.');
  }
  function decode(str){
    if(!/^[0-9a-z]{1,3}(\.[0-9a-z]{1,2}){12}$/.test(str))return null;
    const [seed,...data]=str.split('.').map(n=>parseInt(n,36));
    if(seed>=10000)return null;
    const input=[];
    for(let i=0;i<data.length;i+=2){
      const p=data[i]/1000,a=data[i+1]/1000;
      if(p>1||a!==.999&&(a<.035||a>.91))return null;
      input.push({p,air:a===.999?null:a});
    }
    const run=newShift(seed,input);
    for(let i=0;i<1500&&run.mode!=='end';i++)update(run,.04);
    return run.mode==='end'?run:null;
  }
  return {orders,clamp,lerp,coins,flightDuration,anticipation,stop,newShift,charge,release,trick,deviation,advance,update,code,decode};
})();
