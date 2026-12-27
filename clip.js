// Replay directly into a portrait canvas. Audio comes from the Web Audio mix.
// No display capture, microphone, server or uploads are involved.
const Clip=(()=>{
 const width=720,height=1280,W=620,H=620*height/width;
 const types=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'];
 const mime=window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&types.find(t=>MediaRecorder.isTypeSupported(t));
 const safe={top:0,right:0,bottom:0,left:0};
 function create(source,imgs,best,fail){
   const canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;
   const ctx=canvas.getContext('2d',{alpha:false});
   let stream,recorder;
   try{
     stream=canvas.captureStream(30);
     const audio=SFX.capture();
     if(audio)stream.addTrack(audio);
     recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5200000,audioBitsPerSecond:128000})
   }catch(e){stream?.getTracks().forEach(t=>t.stop());fail();return null}
   const g=Taxi.newShift(source.seed,source.rides);
   let started=false,stopping=false,cancelled=false,file,finished=false;
   const data=[];
   const release=()=>stream.getTracks().forEach(t=>t.stop());
   const clip={canvas,elapsed:0,game:g,save,close,step,ready:false};
   recorder.ondataavailable=e=>{if(e.data.size>0)data.push(e.data)};
   recorder.onerror=()=>{release();if(!cancelled)fail()};
   recorder.onstop=()=>{
     release();if(cancelled)return;
     if(!data.length||!finished){fail();return}
     const type=recorder.mimeType.split(';')[0]||mime.split(';')[0];
     file=new File(data,'师傅甩我这儿-'+g.score+'元.'+type.split('/')[1],{type});
     clip.ready=true;
   };
   function close(){
      cancelled=true;SFX.engine(-1);
      if(recorder.state!=='inactive')recorder.stop();
      release();
   }
   async function save(){
     if(!file)return;
     if(navigator.canShare?.({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){
        try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
     }
     const link=document.createElement('a');link.href=URL.createObjectURL(file);
     link.download=file.name;document.body.appendChild(link);link.click();link.remove();
     setTimeout(()=>URL.revokeObjectURL(link.href),60000)
   }
   function step(dt){
     if(stopping||cancelled)return;
     clip.elapsed+=dt;
     const t=clip.elapsed,intro=t<.83;
     if(!intro){
       if(!started){started=true;SFX.play('horn')}
       Taxi.update(g,dt,SFX.play);
       if(g.mode==='charge')SFX.engine(g.p);
       if(g.mode==='land'&&g.t>1.26)Taxi.advance(g,SFX.play)
     }
     ctx.setTransform(width/W,0,0,width/W,0,0);
     Screen.draw(ctx,W,H,imgs,t,{game:intro?null:g,best,safe,film:true});
     if(g.mode==='end'&&g.t>1.6){
        finished=stopping=true;recorder.stop()
     }
   }
   try{step(0);recorder.start(1200)}catch{close();fail();return null}
   return clip
 }
 return {available:!!mime,create}
})();
