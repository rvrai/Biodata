import {decodePortrait,easeOutCubic,particleCount,particleTargets,particleMotionBudget} from './particleField';
export function createParticleEngine(canvas,{onMode=()=>{},initialReduced=false,initialTone=255,lowPower=false}={}){
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const schedule=typeof requestAnimationFrame==='function'?requestAnimationFrame.bind(globalThis):fn=>setTimeout(()=>fn(performance.now()),42);
 const cancel=typeof cancelAnimationFrame==='function'?cancelAnimationFrame.bind(globalThis):clearTimeout;
 let width=0,height=0,frame=0,activeVariant='hero',portrait=null;
 let current=[],target=[],reduced=initialReduced,lastFrame=0,hidden=false,tone=initialTone;
    // Batch dot circles by opacity to minimize canvas state and fill calls.
    // The settled frame retains every point; only moving frames use a sample.
    const buckets=Array.from({length:25},()=>[]);
    function draw(points=current,animated=false) {
      ctx.clearRect(0,0,width,height);
      const step=animated ? Math.max(1,Math.ceil(points.length/particleMotionBudget(width,lowPower).samples)) : 1;
      const reliefCount=activeVariant==='hero' && portrait?.points?.length
        ? Math.min(portrait.points.length,Math.floor(points.length*.84)) : 0;
      function pass(limit,shadow) {
        for(const b of buckets)b.length=0;
        for(let i=0;i<limit;i+=step){
          const p=points[i];if(shadow&&p.alpha<.14)continue;
          const a=shadow?p.alpha*(tone===0?.13:.17):p.alpha;
          buckets[Math.max(1,Math.min(24,Math.round(a*24)))].push(p);
        }
        ctx.fillStyle=shadow||tone===0?'#000':'#fff';
        for(let i=1;i<buckets.length;i++){
          if(!buckets[i].length)continue;
          ctx.globalAlpha=i/24;ctx.beginPath();
          for(const p of buckets[i]){
            const x=p.x+(shadow?.55:0), y=p.y+(shadow?.8:0), r=p.radius+(shadow?.1:0);
            ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);
          }
          ctx.fill();
        }
        ctx.globalAlpha=1;
      }
      // A tiny direct dot shadow only on settled portrait, not during motion.
      if(!animated&&reliefCount)pass(reliefCount,true);
      pass(points.length,false);
    }
    function stop() { if(frame) cancel(frame); frame=0; }
    function settle() { stop(); current=target; draw(); }
    function morphPrepared(next,animated=true) {
      stop();target=next;
      onMode(activeVariant,activeVariant==='hero' && portrait?.points?.length ? 'portrait' : 'field');
      if (!animated || reduced || hidden || current.length!==target.length) {
        settle(); return;
      }
      const from=current;
      const morph=target.map(p=>({...p}));
      const budget=particleMotionBudget(width,lowPower);
      let started;lastFrame=0;
      function animate(now) {
        if(started===undefined) started=now;
        const progress=Math.min(1,(now-started)/budget.duration);
        if(progress>=1){frame=0;current=target;draw();return;}
        if(now-lastFrame>=1000/budget.fps || !lastFrame){
          const t=easeOutCubic(progress), step=Math.max(1,Math.ceil(target.length/budget.samples));
          for(let i=0;i<target.length;i+=step){const a=from[i],b=target[i],p=morph[i];
            p.x=a.x+(b.x-a.x)*t;p.y=a.y+(b.y-a.y)*t;
            p.radius=a.radius+(b.radius-a.radius)*t;p.alpha=a.alpha+(b.alpha-a.alpha)*t;
          }
          draw(morph,true);lastFrame=now;
        }
        frame=schedule(animate);
      }
      frame=schedule(animate);
    }
    function retarget(animated=true) {
      morphPrepared(particleTargets({width,height,variant:activeVariant,count:particleCount(width,height),portrait,light:tone===0}),animated);
    }
    function setupCanvas(w,h,ratio=1) {
      width=Math.max(1,w);height=Math.max(1,h);
      const dpr=Math.min(width<768?1.25:1.5,ratio);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function resize(w,h,ratio=1) {setupCanvas(w,h,ratio);retarget(false);}
    // Attach precomputed field/portrait only after the UI opens the paint gate.
    function activatePrepared(state,ratio=1,options={}) {
      setupCanvas(state.width,state.height,ratio);activeVariant=state.variant;portrait=state.portrait;tone=state.tone;reduced=Boolean(options.reduced);hidden=Boolean(options.hidden);
      current=state.field;target=state.target;
      if(!reduced&&!hidden&&current.length===target.length)draw(current,true);
      morphPrepared(state.target,!hidden);
    }

 return {resize,activatePrepared,stop,setVariant(next){if(next!==activeVariant){activeVariant=next;retarget();}},setPortrait(next){portrait=decodePortrait(next);retarget();},
 setTone(next){if(next!==tone){tone=next;retarget(false);}},setReduced(next){reduced=next;settle();},setHidden(next){hidden=next;if(hidden)stop();else settle();}};
}
