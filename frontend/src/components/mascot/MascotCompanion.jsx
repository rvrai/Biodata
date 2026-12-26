import {useEffect,useRef} from 'react';
import {PET_SIZE,SCROLL_IDLE_MS,chooseSection,cardAnchors,heroAnchor,travelType} from './mascotMotion.mjs';
import './mascot.css';
const point=p=>`translate3d(${Math.round(p.x)}px,${Math.round(p.y)}px,0)`;
import ChirpyCat from './ChirpyCat.jsx';
export default function MascotCompanion(){const layer=useRef(null),pet=useRef(null),rope=useRef(null);useEffect(()=>{
 const root=layer.current,el=pet.current,line=rope.current;if(!root||!el||!line)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let dead=false,idleTimer,hopTimer,travel,ropeTravel,epoch=0,lastY=scrollY,pinned=null;
 const clear=()=>{clearTimeout(idleTimer);clearTimeout(hopTimer);travel?.cancel();ropeTravel?.cancel();travel=ropeTravel=null;line.hidden=true;};
 const hide=()=>{root.dataset.state='scrolling';root.dataset.section='';el.style.visibility='hidden';clear()};
 const draw=(a,mode,from,done)=>{const seq=epoch;el.style.visibility='visible';el.style.transform=point(a);root.dataset.state=mode;
  if(mode==='sit'||motion.matches){root.dataset.state='sitting';done?.();return;}
  let frames,duration;if(mode==='drop'){frames=[{transform:point({x:a.x,y:-PET_SIZE-20}),opacity:0},{transform:point({x:a.x,y:a.y-20}),opacity:1,offset:.7},{transform:point(a)},{transform:point({x:a.x,y:a.y-7})},{transform:point(a)}];duration=630;}else if(mode==='climb'){const fromY=Math.min(innerHeight-PET_SIZE,a.y+260);line.hidden=false;line.style.transform=`translate3d(${a.x+PET_SIZE*.52}px, 80px, 0) scaleY(${Math.max(0,fromY-72)})`;frames=[{transform:point({x:a.x,y:fromY}),opacity:0},{transform:point({x:a.x,y:fromY-12}),opacity:1,offset:.15},{transform:point({x:a.x,y:a.y+33}),offset:.78},{transform:point(a)}];ropeTravel=line.animate([{opacity:.85},{opacity:.85,offset:.78},{opacity:0}],{duration:820,fill:'none'});duration=820;}else{const mid={x:(from.x+a.x)/2,y:Math.max(82,Math.min(from.y,a.y)-44)};frames=[{transform:point(from)},{transform:point(mid)},{transform:point(a)}];duration=480;}
  travel=el.animate(frames,{duration,easing:'cubic-bezier(.26,.65,.28,1)',fill:'none'});travel.finished.then(()=>{if(dead||seq!==epoch)return;line.hidden=true;root.dataset.state='sitting';done?.()}).catch(()=>{});
 };
 function settle(){if(dead||document.hidden||motion.matches){hide();return;}clear();const y=scrollY,kind=travelType(lastY,y);lastY=y;const sections=[...document.querySelectorAll('#main > section[id]')].map(n=>{const b=n.getBoundingClientRect();return {id:n.id,top:b.top,bottom:b.bottom,node:n}});const id=chooseSection(sections,innerHeight);const active=sections.find(s=>s.id===id);if(!active){hide();return;}let anchors=[];if(id==='hero')anchors=[heroAnchor(innerWidth,innerHeight)];else{const sel=id==='projects'?'.project-device':'.glass.hover-lift,.glass';const rects=[...active.node.querySelectorAll(sel)].map(n=>n.getBoundingClientRect()).filter(r=>r.width>130&&r.height>50&&r.top<innerHeight-PET_SIZE&&r.bottom>130);const visibleStarts=rects.filter(r=>r.top>100);const targets=(visibleStarts.length?visibleStarts:rects).slice(0,3);for(const rect of targets)anchors.push(...cardAnchors(rect,innerWidth,innerHeight));if(!anchors.length)anchors=cardAnchors(active.node.getBoundingClientRect(),innerWidth,innerHeight);}
 const first=anchors[0];root.dataset.section=id;root.dataset.direction=kind;pinned=first;draw(first,kind,null,()=>{let index=0;const hop=()=>{if(dead||document.hidden||motion.matches||index+1>=anchors.length||index>=3)return;const next=anchors[++index];const previous=pinned;pinned=next;draw(next,'hop',previous,()=>{hopTimer=setTimeout(hop,1300)});};if(anchors.length>1)hopTimer=setTimeout(hop,1300);});
 }
 const onScroll=()=>{epoch++;hide();idleTimer=setTimeout(settle,SCROLL_IDLE_MS);};
 const onResize=()=>{epoch++;hide();idleTimer=setTimeout(settle,SCROLL_IDLE_MS);};
 const onVisibility=()=>{if(document.hidden){epoch++;hide();}else onResize()};
 const onMotion=()=>{epoch++;hide();if(!motion.matches)idleTimer=setTimeout(settle,SCROLL_IDLE_MS);};
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onResize,{passive:true});document.addEventListener('visibilitychange',onVisibility);motion.addEventListener('change',onMotion);idleTimer=setTimeout(settle,SCROLL_IDLE_MS);
 return()=>{dead=true;epoch++;clear();removeEventListener('scroll',onScroll);removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisibility);motion.removeEventListener('change',onMotion);};
 },[]);return <div ref={layer} className="portfolio-mascot-layer" data-state="idle" aria-hidden="true"><div ref={rope} className="portfolio-mascot-rope" hidden/><div ref={pet} className="portfolio-mascot"><ChirpyCat/></div></div>}
