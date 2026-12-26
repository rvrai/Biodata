import {useEffect,useRef,useState} from 'react';
import {canTransferParticleCanvas} from './cursorParticleEngine.mjs';

/** Prepare in a worker promptly at page mount; the canvas is transferred and
 * painted only after real page readiness. Unsupported browsers load and run
 * their compatibility engine only after that same paint gate. */
export default function GalaxyBackground({variant='hero',activate=false}){
 const canvasRef=useRef(null),controllerRef=useRef(null);
 const [fallback,setFallback]=useState(false);
 const latestRef=useRef({variant,activate});latestRef.current={variant,activate};
 useEffect(()=>{
  const canvas=canvasRef.current,media=window.matchMedia('(prefers-reduced-motion: reduce)');if(!canvas)return;
  let worker=null,engine=null,transferred=false,active=false,loadingFallback=false,disposed=false;
  const lowPower=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
  const state=()=>({width:innerWidth,height:innerHeight,ratio:devicePixelRatio||1,variant:latestRef.current.variant,tone:document.body.classList.contains('light-theme')?0:255,reduced:media.matches,hidden:document.hidden,options:{initialReduced:media.matches,initialTone:document.body.classList.contains('light-theme')?0:255,lowPower}});
  const mark=name=>{try{performance.mark(name);}catch{}};
  const onMode=(v,m)=>{canvas.dataset.particleVariant=v;canvas.dataset.particleMode=m;};
  const show=()=>{if(disposed)return;canvas.hidden=false;canvas.dataset.renderStage='active';mark('portfolio-particle-ui-active');};
  const fail=()=>{if(disposed)return;canvas.hidden=true;if(transferred)setFallback(true);else{worker?.terminate();worker=null;canvas.dataset.renderEngine='local';if(latestRef.current.activate)activateCanvas();}};
  const canWorker=!fallback&&canTransferParticleCanvas(canvas,globalThis.Worker);
  if(canWorker){
   try{worker=new Worker(new URL('./particleWorker.js',import.meta.url),{type:'module'});canvas.dataset.renderEngine='worker';canvas.dataset.renderStage='preparing';mark('portfolio-particle-prepare-request');
    worker.onmessage=({data})=>{if(disposed)return;if(data.type==='error'){fail();return;}if(data.type==='prepared'){canvas.dataset.prepared='true';canvas.dataset.preparedCount=String(data.count);mark('portfolio-particle-prepared');}else if(data.type==='mode')onMode(data.variant,data.mode);else if(data.type==='activated'){onMode(data.variant,data.mode);show();}};
    worker.onerror=fail;worker.postMessage({type:'prepare',state:state()});
   }catch{worker?.terminate();worker=null;canvas.dataset.renderEngine='local';}
  }else canvas.dataset.renderEngine='local';
  async function activateCanvas(){if(disposed||active||loadingFallback||!latestRef.current.activate||document.hidden)return;
   if(worker){try{const offscreen=canvas.transferControlToOffscreen();transferred=true;active=true;canvas.dataset.renderStage='attaching';mark('portfolio-particle-ui-attach');worker.postMessage({type:'activate',canvas:offscreen,state:state()},[offscreen]);return;}catch{fail();return;}}
   loadingFallback=true;
   try{const [{createParticleEngine},{prepareParticleState},packed]=await Promise.all([import('./particleEngine.js'),import('./particlePreparation.mjs'),fetch('/particles/raj-portrait-packed.json',{priority:'low'}).then(r=>{if(!r.ok)throw new Error('Portrait unavailable');return r.json();})]);if(disposed)return;if(document.hidden){loadingFallback=false;return;}
    const s=state();mark('portfolio-particle-compatibility-prepare');const prepared=prepareParticleState({...s,portrait:packed});engine=createParticleEngine(canvas,{...s.options,onMode});if(!engine)return;active=true;mark('portfolio-particle-ui-attach');canvas.dataset.prepared='true';engine.activatePrepared(prepared,s.ratio,{reduced:s.reduced,hidden:s.hidden});show();
   }catch{canvas.dataset.renderStage='unavailable';}finally{loadingFallback=false;}
  }
  const post=(type,...args)=>{if(worker)worker.postMessage({type,args});else if(engine)engine[type]?.(...args);};
  const resize=()=>post('resize',innerWidth,innerHeight,devicePixelRatio||1);
  const motionChange=e=>post('setReduced',e.matches);
  const visibilityChange=()=>{post('setHidden',document.hidden);if(!document.hidden&&latestRef.current.activate)activateCanvas();};
  const themeObserver=new MutationObserver(()=>post('setTone',document.body.classList.contains('light-theme')?0:255));
  themeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',resize);document.addEventListener('visibilitychange',visibilityChange);media.addEventListener('change',motionChange);
  controllerRef.current={activate:activateCanvas,setVariant:next=>post('setVariant',next)};
  if(latestRef.current.activate)activateCanvas();
  return()=>{disposed=true;worker?.postMessage({type:'stop'});worker?.terminate();engine?.stop();themeObserver.disconnect();removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibilityChange);media.removeEventListener('change',motionChange);controllerRef.current=null;};
 },[fallback]);
 useEffect(()=>{controllerRef.current?.setVariant(variant)},[variant,fallback]);
 useEffect(()=>{if(activate)controllerRef.current?.activate()},[activate,fallback]);
 return <canvas key={fallback?'local':'auto'} ref={canvasRef} id="galaxy-canvas" hidden aria-hidden="true" className="portfolio-particle-canvas" data-render-stage="pending"/>;
}
