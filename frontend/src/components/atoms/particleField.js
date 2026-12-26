const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function random(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

function hash(value) {
  let h = 2166136261;
  for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function particleCount(width, height) {
  if (width <= 0 || height <= 0) return 0;
  return Math.min(width < 768 ? 5600 : 8600, Math.max(250, Math.floor(width * height / (width < 768 ? 73 : 145))));
}

/** Budget moving frames only; the settled portrait retains all original points. */
export function particleMotionBudget(width,lowPower=false) {
  if(width<768)return lowPower?{samples:360,fps:18,duration:950}:{samples:600,fps:24,duration:1100};
  return lowPower?{samples:1000,fps:20,duration:1000}:{samples:2000,fps:24,duration:1150};
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

export function interpolateParticle(from, to, progress) {
  const t = clamp(progress, 0, 1);
  if (t === 0) return from;
  if (t === 1) return to;
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    radius: from.radius + (to.radius - from.radius) * t,
    alpha: from.alpha + (to.alpha - from.alpha) * t,
  };
}

/** Sample the actual supplied image; no face is synthesized. The corner
 * luminance estimates a simple, plain background. Transparent pixels and
 * near-background pixels are excluded; surviving points are weighted by
 * contrast. Bounded deterministic sampling makes resizing reproducible. */
export function pointsFromPixels(rgba, width, height, maximum = 2500) {
  if (!width || !height || rgba.length !== width * height * 4) return [];
  const luma = i => .2126 * rgba[i] + .7152 * rgba[i + 1] + .0722 * rgba[i + 2];
  const corners = [0,(width - 1)*4,(height - 1)*width*4,(width*height - 1)*4];
  const opaqueCorners = corners.filter(i=>rgba[i+3]>200);
  const background = opaqueCorners.length ? opaqueCorners.reduce((sum,i)=>sum+luma(i),0)/opaqueCorners.length : null;
  const rng = random(hash('portrait-calibration'));
  const points = [];
  for (let y=0; y<height; y++) for(let x=0; x<width; x++) {
    const i = (y*width + x)*4;
    const alpha = rgba[i+3]/255;
    if (alpha < .2) continue;
    const contrast = background === null ? .35+.65*luma(i)/255 : Math.abs(luma(i)-background)/255;
    if (contrast < .07) continue;
    const weight=clamp(alpha*Math.pow(contrast,.65),0,1);
    points.push({x:(x+.5)/width,y:(y+.5)/height,weight,
      score:Math.pow(Math.max(rng(),1e-6),1/Math.max(weight,.05))});
  }
  return points.sort((a,b)=>b.score-a.score).slice(0,Math.max(0,maximum)).map(({x,y,weight})=>({x,y,weight}));
}

export function particleTargets({width,height,variant='hero',count=particleCount(width,height),portrait,light=false}) {
  if (!width || !height || count<=0) return [];
  const rng=random(hash('field:'+variant));
  const size=Math.min(width,height);
  const isHero=variant==='hero';
  const photoAspect=portrait?.aspect>0 ? portrait.aspect : .75;
  const portraitHeight=Math.min(height*(width<768?.24:.43),(width<768?width*.43:width*.25)/photoAspect,360);
  const portraitWidth=portraitHeight*photoAspect;
  const centerX=width<768?width*.5:width*.81;
  const centerY=height*(width<768?.25:.46);
  const portraitPoints=isHero && portrait?.points?.length ? portrait.points : [];
  const portraitCount=Math.min(portraitPoints.length,Math.floor(count*.84));
  const pattern=hash(variant)%9;
  const result=[];
  for(let i=0;i<count;i++){
    if(i<portraitCount){
      const p=portraitPoints[i];
      const weight=light?(p.lightWeight ?? p.weight):p.weight;
      result.push({
        x:clamp(centerX+(p.x-.5)*portraitWidth,0,width),
        y:clamp(centerY+(p.y-.5)*portraitHeight,0,height),
        radius: (width<768?.28:.48) + weight * (width<768?.68:.88),
        alpha: (.10+.90*weight),
      });
      continue;
    }
    const x=rng()*width;
    const spread=rng();
    // Preserve the section's original content, but replace colored glows
    // with a restrained spatial field in a monochrome palette.
    const wave=height*(.45 + .17*Math.sin((x/width)*Math.PI*2 + pattern*.7));
    const y=isHero || spread>.42 ? rng()*height : clamp(wave+(rng()-.5)*size*.35,0,height);
    result.push({x,y,radius:.45+rng()*.8,alpha:.06+rng()*(isHero?.20:.16)});
  }
  return result;
}

/** Four packed unsigned 16-bit values retain all original points and
 * subpixel precision (maximum rounding error 0.5/65535). */
export function decodePortrait(packed) {
  if(packed?.encoding!=='u16le-xy-dark-light')return packed;
  const bytes=Uint8Array.from(atob(packed.data),c=>c.charCodeAt(0));
  if(bytes.length!==packed.count*8)return null;
  const v=new DataView(bytes.buffer);
  const points=Array.from({length:packed.count},(_,i)=>{
    const n=i*8;return {x:v.getUint16(n,true)/65535,y:v.getUint16(n+2,true)/65535,weight:v.getUint16(n+4,true)/65535,lightWeight:v.getUint16(n+6,true)/65535};
  });
  return {aspect:packed.aspect,points};
}
