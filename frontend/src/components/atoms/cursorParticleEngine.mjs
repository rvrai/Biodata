// The same bounded math runs in a dedicated worker, or in a lightweight
// compatibility fallback. No React state or per-particle DOM updates.
const MAX_PARTICLES=45, LIFETIME=420;
export function canTransferParticleCanvas(canvas,workerConstructor){return typeof workerConstructor==='function'&&typeof canvas?.transferControlToOffscreen==='function';}
export function createCometParticles(particles,{x,y,dx=0,dy=0,pulse=false},time){
 const count=pulse?7:2;
 for(let i=0;i<count;i++){const a=i*2.399+time*.01;particles.push({x,y,t:time,r:pulse?2.3:1.7+i*.5,alpha:pulse?.48:.35,vx:Math.cos(a)*(pulse?20:7)-Math.max(-8,Math.min(8,dx)),vy:Math.sin(a)*(pulse?20:7)-Math.max(-8,Math.min(8,dy))});}
 if(particles.length>MAX_PARTICLES)particles.splice(0,particles.length-MAX_PARTICLES);
 return particles;
}
export function compactCometParticles(particles,time){let write=0;for(let i=0;i<particles.length;i++)if(time-particles[i].t<LIFETIME)particles[write++]=particles[i];particles.length=write;return particles;}
export function createCursorTrailEngine(canvas,{schedule=typeof requestAnimationFrame==='function'?requestAnimationFrame.bind(globalThis):fn=>setTimeout(()=>fn(performance.now()),24),cancel=typeof cancelAnimationFrame==='function'?cancelAnimationFrame.bind(globalThis):clearTimeout,now=()=>performance.now(),onActive=()=>{}}={}){
 let ctx=null,frame=0,active=false,tone=255;const particles=[];
 function resize(width,height){if(!active||!ctx)return;canvas.width=Math.max(1,Math.floor(width));canvas.height=Math.max(1,Math.floor(height));}
 function clear(){if(frame)cancel(frame);frame=0;particles.length=0;if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);canvas.width=canvas.height=1;ctx=null;if(active){active=false;onActive(false);}}
 function draw(time){frame=0;compactCometParticles(particles,time);if(!particles.length){clear();return;}if(!ctx){clear();return;}
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle=tone===0?'#263044':'#d2d9df';
   for(const p of particles){const age=Math.max(0,Math.min(1,(time-p.t)/LIFETIME));ctx.globalAlpha=(1-age)*p.alpha;ctx.beginPath();ctx.arc(p.x+p.vx*age,p.y+p.vy*age,p.r*(1-age*.6),0,2*Math.PI);ctx.fill();}ctx.globalAlpha=1;
   frame=schedule(draw);
 }
 function emit(input){
   if(!ctx){canvas.width=Math.max(1,Math.floor(input.width));canvas.height=Math.max(1,Math.floor(input.height));ctx=canvas.getContext('2d');if(!ctx){clear();return;}active=true;onActive(true);}
   tone=input.tone;createCometParticles(particles,input,now());if(!frame)frame=schedule(draw);
 }
 return {emit,resize,clear,stop:clear};
}
