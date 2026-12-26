// Wait for the current typography/layout to settle, then cross a real paint
// boundary. This is not an arbitrary performance-score timeout.
export function afterRenderedFrame(onReady,{fontsReady=Promise.resolve(),requestFrame=globalThis.requestAnimationFrame?.bind(globalThis),cancelFrame=globalThis.cancelAnimationFrame?.bind(globalThis)}={}){
 let stopped=false,frame=0;
 const schedule=()=>{if(stopped)return;frame=requestFrame(()=>{if(stopped)return;frame=requestFrame(()=>{frame=0;if(!stopped)onReady();});});};
 Promise.resolve(fontsReady).then(schedule,schedule);
 return ()=>{stopped=true;if(frame)cancelFrame(frame);};
}
