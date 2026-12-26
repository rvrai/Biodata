import {useEffect,useRef,useState} from 'react';
import {canTransferParticleCanvas,createCursorTrailEngine} from './cursorParticleEngine.mjs';
// The native pointer stays intact. Particle generation/drawing uses a lazy
// dedicated OffscreenCanvas worker on supported browsers; UI sends bounded
// input and receives only the visibility state. No per-particle React updates.
export default function GlassCursor(){
 const ref=useRef(null),[fallback,setFallback]=useState(false);
 useEffect(()=>{
  const canvas=ref.current,reduced=matchMedia('(prefers-reduced-motion: reduce)');if(!canvas)return;
  let worker=null,engine=null,transferred=false,last=0,lastX=0,lastY=0,disposed=false;
  const setActive=active=>{if(disposed)return;canvas.hidden=!active;canvas.dataset.active=String(active);};
  const useFallback=()=>{if(!disposed){setActive(false);setFallback(true);}};
  function start(){if(engine)return engine;
   if(!fallback&&canTransferParticleCanvas(canvas,globalThis.Worker)){
    try{
     worker=new Worker(new URL('./cursorParticleWorker.mjs',import.meta.url),{type:'module'});
     const offscreen=canvas.transferControlToOffscreen();transferred=true;
     worker.onmessage=({data})=>{if(data.type==='active')setActive(data.active);else if(data.type==='error')useFallback();};worker.onerror=useFallback;
     worker.postMessage({type:'init',canvas:offscreen},[offscreen]);canvas.dataset.renderEngine='worker';
     engine={emit:input=>worker.postMessage({type:'emit',input}),resize:(width,height)=>worker.postMessage({type:'resize',width,height}),clear:()=>worker.postMessage({type:'clear'}),stop:()=>worker.postMessage({type:'stop'})};return engine;
    }catch{worker?.terminate();worker=null;if(transferred){useFallback();return null;}}
   }
   try{engine=createCursorTrailEngine(canvas,{onActive:setActive});canvas.dataset.renderEngine='local';return engine;}catch{return null;}
  }
  function clear(){engine?.clear();setActive(false);}
  function emit(e,pulse=false){const shell=e.target.closest?.('.portfolio-shell');if(reduced.matches||document.hidden||!shell||shell.dataset.particleUiReady!=="true")return;if(!pulse&&e.pointerType!=='mouse')return;
   const t=performance.now();if(!pulse&&(t-last<23||Math.hypot(e.clientX-lastX,e.clientY-lastY)<7))return;
   const input={x:e.clientX,y:e.clientY,dx:e.clientX-lastX,dy:e.clientY-lastY,pulse,width:innerWidth,height:innerHeight,tone:document.body.classList.contains('light-theme')?0:255};last=t;lastX=e.clientX;lastY=e.clientY;
   const activeEngine=start();if(activeEngine){setActive(true);activeEngine.emit(input);}
  }
  const move=e=>emit(e),down=e=>emit(e,true),resize=()=>engine?.resize(innerWidth,innerHeight);
  window.addEventListener('resize',resize,{passive:true});window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerdown',down,{passive:true});document.addEventListener('visibilitychange',clear);reduced.addEventListener('change',clear);
  return()=>{disposed=true;engine?.stop();worker?.terminate();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',down);document.removeEventListener('visibilitychange',clear);reduced.removeEventListener('change',clear);};
 },[fallback]);
 return <canvas key={fallback?'local':'auto'} ref={ref} className="portfolio-pointer-trail" hidden width={1} height={1} aria-hidden="true"/>;
}
