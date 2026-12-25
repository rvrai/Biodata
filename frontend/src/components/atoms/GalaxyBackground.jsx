import { useEffect, useRef } from 'react';
import { easeOutCubic, interpolateParticle, particleCount, particleTargets } from './particleField';

/**
 * One canvas, no continuous idle animation. Section changes redraw a brief
 * monochrome point-cloud morph; reduced-motion viewers get a static field.
 * portraitData contains derived monochrome points from the verified, user-authorized local portrait (not the original image).
 */
export default function GalaxyBackground({ variant = 'hero', portraitData }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width=0,height=0,frame=0,activeVariant='hero',portrait=null;
    let current=[], target=[], reduced=media.matches;
    let tone=document.body.classList.contains('light-theme') ? 0 : 255;

    function draw() {
      ctx.clearRect(0,0,width,height);
      // A tiny local shadow follows only the portrait particles, never a
      // rectangular backing surface. Ambient section fields stay unchanged.
      const reliefCount=activeVariant==='hero' && portrait?.points?.length
        ? Math.min(portrait.points.length,Math.floor(current.length*.84)) : 0;
      for(let i=0;i<reliefCount;i++) {
        const p=current[i];
        if(p.alpha<.14) continue;
        ctx.fillStyle=`rgba(0,0,0,${p.alpha*(tone===0?.13:.17)})`;
        ctx.beginPath();
        ctx.arc(p.x+.55,p.y+.8,p.radius+.10,0,Math.PI*2);
        ctx.fill();
      }
      for(const point of current) {
        ctx.fillStyle=`rgba(${tone},${tone},${tone},${point.alpha})`;
        ctx.beginPath();
        ctx.arc(point.x,point.y,point.radius,0,Math.PI*2);
        ctx.fill();
      }
    }
    function stop() { if(frame) cancelAnimationFrame(frame); frame=0; }
    function settle() { stop(); current=target; draw(); }
    function retarget(animated=true) {
      stop();
      target=particleTargets({width,height,variant:activeVariant,count:particleCount(width,height),portrait,light:tone===0});
      canvas.dataset.particleVariant=activeVariant;
      canvas.dataset.particleMode=activeVariant==='hero' && portrait?.points.length ? 'portrait' : 'field';
      if (!animated || reduced || document.hidden || current.length!==target.length) {
        settle(); return;
      }
      const from=current;
      let started;
      function animate(now) {
        if(started===undefined) started=now;
        const progress=Math.min(1,(now-started)/1150);
        const eased=easeOutCubic(progress);
        current=target.map((p,i)=>interpolateParticle(from[i],p,eased));
        draw();
        if(progress<1) frame=requestAnimationFrame(animate);
        else { frame=0; current=target; }
      }
      frame=requestAnimationFrame(animate);
    }
    function resize() {
      width=Math.max(1,window.innerWidth);height=Math.max(1,window.innerHeight);
      const dpr=Math.min(1.75,window.devicePixelRatio || 1);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      retarget(false);
    }
    function motionChange(event){ reduced=event.matches;settle(); }
    function visibilityChange(){ if(document.hidden) stop(); else settle(); }
    const themeObserver=new MutationObserver(()=>{
      tone=document.body.classList.contains('light-theme')?0:255;
      retarget(false);
    });
    themeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',visibilityChange);
    media.addEventListener('change',motionChange);
    engineRef.current = {
      setVariant(next) { if(next!==activeVariant){activeVariant=next;retarget();} },
      setPortrait(next) { portrait=next;retarget(); },
    };
    resize();

    return ()=>{
      stop();themeObserver.disconnect();
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',visibilityChange);
      media.removeEventListener('change',motionChange);
      engineRef.current=null;
    };
  },[]);

  useEffect(()=>{engineRef.current?.setVariant(variant);},[variant]);

  useEffect(()=>{
    // Assemble portrait during the same page-element opening, not after an overlay.
    if(!portraitData) {engineRef.current?.setPortrait(null);return undefined;}
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      engineRef.current?.setPortrait(portraitData);
      return undefined;
    }
    const timer=window.setTimeout(()=>engineRef.current?.setPortrait(portraitData),120);
    return ()=>window.clearTimeout(timer);
  },[portraitData]);

  return <canvas ref={canvasRef} id="galaxy-canvas" aria-hidden="true" className="portfolio-particle-canvas"/>;
}
