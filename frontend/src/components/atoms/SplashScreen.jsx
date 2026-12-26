import { useEffect, useState } from 'react';
import {afterRenderedFrame} from './pageReady.mjs';
import './SplashScreen.css';

/** The opening IS the page: no blocking overlay, duplicate hero, or temporary loading text.
 * Existing content remains in-flow throughout; motion only affects visual transforms.
 */
export default function SplashScreen({children,onReady,pageReady=false}) {
  const [assembling,setAssembling]=useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if(!assembling) return;
    const timer=window.setTimeout(()=>setAssembling(false),2050);
    const finish=()=>setAssembling(false);
    window.addEventListener('keydown',finish,{once:true});
    window.addEventListener('pointerdown',finish,{once:true});
    window.addEventListener('wheel',finish,{once:true,passive:true});
    return ()=>{
      clearTimeout(timer);
      window.removeEventListener('keydown',finish);
      window.removeEventListener('pointerdown',finish);
      window.removeEventListener('wheel',finish);
    };
  },[assembling]);
  useEffect(()=>{if(assembling)return;return afterRenderedFrame(()=>{try{performance.mark('portfolio-page-rendered');}catch{}onReady?.();},{fontsReady:document.fonts?.ready||Promise.resolve()});},[assembling,onReady]);
  return <div className={`portfolio-shell ${assembling?'opening-assembly':''}`} data-opening={assembling?'assembling':'ready'} data-particle-ui-ready={String(pageReady)}>{children}</div>;
}
