import {createParticleEngine} from './particleEngine.js';
import {prepareParticleState} from './particlePreparation.mjs';
let engine,latest,prepared=null,packedPromise=null,pendingCanvas=null,stopped=false,revision=0;
function report(){if(!prepared)return;self.postMessage({type:'prepared',mode:prepared.mode,count:prepared.target.length});}
function activateIfReady(){
 if(stopped||!pendingCanvas||!prepared||engine||latest.hidden)return;
 try{engine=createParticleEngine(pendingCanvas,{...latest.options,onMode:(variant,mode)=>self.postMessage({type:'mode',variant,mode})});if(!engine)throw new Error('Canvas unavailable');engine.activatePrepared(prepared,latest.ratio,{reduced:latest.reduced,hidden:latest.hidden});self.postMessage({type:'activated',variant:prepared.variant,mode:prepared.mode});pendingCanvas=null;prepared=null;}
 catch{self.postMessage({type:'error'});}
}
async function prepare(){
 const run=++revision;try{
   packedPromise??=fetch('/particles/raj-portrait-packed.json',{priority:'low'}).then(response=>{if(!response.ok)throw new Error('Portrait unavailable');return response.json();});
   const packed=await packedPromise;if(stopped||run!==revision||engine)return;
   prepared=prepareParticleState({width:latest.width,height:latest.height,variant:latest.variant,tone:latest.tone,portrait:packed});report();activateIfReady();
 }catch{if(!stopped)self.postMessage({type:'error'});}
}
self.onmessage=({data})=>{
 try{const {type,args=[]}=data;
  if(type==='prepare'){stopped=false;latest=data.state;prepare();return;}
  if(type==='activate'){pendingCanvas=data.canvas;const previous=latest;latest=data.state;if(!prepared||previous.width!==latest.width||previous.height!==latest.height||previous.variant!==latest.variant||previous.tone!==latest.tone){prepared=null;prepare();}else activateIfReady();return;}
  if(type==='stop'){stopped=true;++revision;engine?.stop();engine=null;prepared=null;pendingCanvas=null;return;}
  if(!latest)return;
  if(engine){if(typeof engine[type]==='function')engine[type](...args);return;}
  if(type==='resize'){const [width,height,ratio]=args;const changed=latest.width!==width||latest.height!==height;Object.assign(latest,{width,height,ratio});if(changed){prepared=null;prepare();}}
  else if(type==='setVariant'&&latest.variant!==args[0]){latest.variant=args[0];prepared=null;prepare();}
  else if(type==='setTone'&&latest.tone!==args[0]){latest.tone=args[0];prepared=null;prepare();}
  else if(type==='setReduced')latest.reduced=args[0];
  else if(type==='setHidden'){latest.hidden=args[0];if(!latest.hidden)activateIfReady();}
 }catch{self.postMessage({type:'error'});}
};
