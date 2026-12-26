export const PET_SIZE=54;
export const SCROLL_IDLE_MS=220;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function chooseSection(rects,height){
 let best=null,score=-1;for(const r of rects){const visible=Math.max(0,Math.min(height,r.bottom)-Math.max(88,r.top));if(!visible)continue;const distance=Math.abs(clamp(height*.5,r.top,r.bottom)-height*.5);const value=visible-distance*.35;if(value>score){score=value;best=r.id;}}return best;
}
export function cardAnchors(rect,width,height){const y=clamp(rect.top-PET_SIZE+9,90,Math.max(90,height-PET_SIZE-12));const xs=[rect.left+rect.width*.17-PET_SIZE/2,rect.right-rect.width*.17-PET_SIZE/2];const cardWidth=rect.width??rect.right-rect.left;return (Number.isFinite(rect.width)?xs:[rect.left+cardWidth*.17-PET_SIZE/2,rect.right-cardWidth*.17-PET_SIZE/2]).map(x=>({x:clamp(x,8,Math.max(8,width-PET_SIZE-8)),y}));}
export function heroAnchor(width,height){const photoHeight=Math.min(height*(width<768?.24:.43),(width<768?width*.43:width*.25)/.75,360);return {x:clamp(width*(width<768?.5:.81)-PET_SIZE/2,10,width-PET_SIZE-10),y:clamp(height*(width<768?.25:.46)+photoHeight/2-6,90,height-PET_SIZE-12)};}
export function travelType(previous,current){return current>previous+8?'drop':current<previous-8?'climb':'sit';}

export const visiblePageSections = sections => (sections || []).filter(s => s.section_type !== 'mascot');
export const mascotEnabled = (sections, fresh = true) => fresh && (sections || []).some(s=>s.section_type==='mascot' && s.is_visible===true);
