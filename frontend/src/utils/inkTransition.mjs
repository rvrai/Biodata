// Deterministic, star-shaped organic contour: no assets or continuous GPU work.
export function inkContours(x,y,width,height,points=84){
  x=Math.max(0,Math.min(width,x));y=Math.max(0,Math.min(height,y));
  const radius=Math.max(...[[0,0],[width,0],[0,height],[width,height]].map(([a,b])=>Math.hypot(a-x,b-y)));
  const edge=(angle,phase)=>1+.18*Math.sin(5*angle+phase)+.11*Math.cos(9*angle-phase)+.075*Math.sin(17*angle+phase*2)+.045*Math.cos(31*angle-phase);
  return [0,.28,.57,1].map((progress,k)=>'polygon('+Array.from({length:points},(_,i)=>{
    const a=i*2*Math.PI/points,r=progress*radius*1.92*edge(a,k*.47);
    return `${(x+r*Math.cos(a)).toFixed(2)}px ${(y+r*Math.sin(a)).toFixed(2)}px`;
  }).join(',')+')');
}
let running;
export function revealTheme(event,apply){
  const root=document.documentElement;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||!document.startViewTransition){apply();return;}
  if(running){running.skipTransition();running=undefined;}
  const bounds=event.currentTarget.getBoundingClientRect();
  const x=event.detail?event.clientX:bounds.left+bounds.width/2,y=event.detail?event.clientY:bounds.top+bounds.height/2;
  inkContours(x,y,window.innerWidth,window.innerHeight).forEach((shape,i)=>root.style.setProperty('--ink-'+i,shape));
  root.dataset.inkTransition='true';
  let t;
  try{t=document.startViewTransition(apply);running=t;}
  catch{delete root.dataset.inkTransition;apply();return;}
  t.finished.catch(()=>{}).finally(()=>{
    if(running===t){running=undefined;delete root.dataset.inkTransition;for(let i=0;i<4;i++)root.style.removeProperty('--ink-'+i);}
  });
}
