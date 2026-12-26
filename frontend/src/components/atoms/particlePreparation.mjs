import {decodePortrait,particleCount,particleTargets} from './particleField.js';
// Pure worker-side computation. No canvas, DOM, RAF or visible side effect.
export function prepareParticleState({width,height,variant='hero',tone=255,portrait}){
 const decoded=decodePortrait(portrait),count=particleCount(width,height),light=tone===0;
 const field=particleTargets({width,height,variant,count,portrait:null,light});
 const target=particleTargets({width,height,variant,count,portrait:decoded,light});
 return {width,height,variant,tone,portrait:decoded,field,target,mode:variant==='hero'&&decoded?.points?.length?'portrait':'field'};
}
