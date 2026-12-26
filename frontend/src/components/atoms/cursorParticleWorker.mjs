import {createCursorTrailEngine} from './cursorParticleEngine.mjs';
let engine;
self.onmessage=({data})=>{
 try{if(data.type==='init'){engine?.stop();engine=createCursorTrailEngine(data.canvas,{onActive:active=>self.postMessage({type:'active',active})});return;}
 if(!engine)return;
 if(data.type==='emit')engine.emit(data.input);
 else if(data.type==='resize')engine.resize(data.width,data.height);
 else if(data.type==='clear')engine.clear();
 else if(data.type==='stop'){engine.stop();engine=null;}
 }catch{self.postMessage({type:'error'});}
};
