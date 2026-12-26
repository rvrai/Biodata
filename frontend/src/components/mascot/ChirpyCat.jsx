import React from 'react';
// Original articulated, shaded SVG character. All body parts are independent
// SVG joints; the outer companion owns only the screen-space travel transform.
export default function ChirpyCat(){return <svg viewBox="0 0 80 80" width="100%" height="100%" fill="none" aria-hidden="true">
 <defs>
  <linearGradient id="chirpy-shell" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#f8f9f8"/><stop offset=".42" stopColor="#c1c8c8"/><stop offset="1" stopColor="#6a7779"/></linearGradient>
  <radialGradient id="chirpy-face" cx=".34" cy=".22" r=".9"><stop stopColor="#fff"/><stop offset=".5" stopColor="#dadede"/><stop offset="1" stopColor="#737f80"/></radialGradient>
  <linearGradient id="chirpy-visor" x1="0" y1="0" x2=".4" y2="1"><stop stopColor="#44585b"/><stop offset=".55" stopColor="#152326"/><stop offset="1" stopColor="#080e10"/></linearGradient>
  <radialGradient id="chirpy-glow"><stop stopColor="#e2fff0"/><stop offset="1" stopColor="#52caa8"/></radialGradient>
 </defs>
 <ellipse cx="40" cy="74" rx="21" ry="3.2" fill="#0d1417" opacity=".24" className="chirpy-shadow"/>
 <g className="chirpy-body">
  <g className="chirpy-tail"><path d="M53 59c19 8 25-8 16-15" stroke="#273638" strokeWidth="7" strokeLinecap="round"/><path d="M53 58c17 7 24-8 16-14" stroke="url(#chirpy-shell)" strokeWidth="5" strokeLinecap="round"/></g>
  <g className="chirpy-leg chirpy-left-leg"><path d="M33 60l-3 8" stroke="#303c3e" strokeWidth="7" strokeLinecap="round"/><ellipse cx="29" cy="70" rx="8.5" ry="4.7" fill="url(#chirpy-shell)" stroke="#303c3e" strokeWidth="1.2"/></g>
  <g className="chirpy-leg chirpy-right-leg"><path d="M47 60l3 8" stroke="#303c3e" strokeWidth="7" strokeLinecap="round"/><ellipse cx="51" cy="70" rx="8.5" ry="4.7" fill="url(#chirpy-shell)" stroke="#303c3e" strokeWidth="1.2"/></g>
  <rect x="23" y="40" width="34" height="26" rx="14" fill="url(#chirpy-shell)" stroke="#28363a" strokeWidth="1.5"/><ellipse cx="40" cy="54" rx="10" ry="8" fill="#415659" opacity=".75"/><path d="M36 54h8" stroke="#8af1d1" strokeWidth="2.5" strokeLinecap="round"/>
  <g className="chirpy-arm chirpy-left-arm"><circle cx="23" cy="46" r="4.7" fill="#879496" stroke="#303c3e"/><path d="M23 46l-5 11" stroke="#303c3e" strokeWidth="7.5" strokeLinecap="round"/><path d="M23 46l-5 11" stroke="url(#chirpy-shell)" strokeWidth="5.8" strokeLinecap="round"/><ellipse cx="17" cy="59" rx="5.7" ry="5" fill="url(#chirpy-shell)" stroke="#283638" strokeWidth="1.2"/></g>
  <g className="chirpy-arm chirpy-right-arm"><circle cx="57" cy="46" r="4.7" fill="#879496" stroke="#303c3e"/><path d="M57 46l5 11" stroke="#303c3e" strokeWidth="7.5" strokeLinecap="round"/><path d="M57 46l5 11" stroke="url(#chirpy-shell)" strokeWidth="5.8" strokeLinecap="round"/><ellipse cx="63" cy="59" rx="5.7" ry="5" fill="url(#chirpy-shell)" stroke="#283638" strokeWidth="1.2"/></g>
  <g className="chirpy-head">
   <g className="chirpy-ear chirpy-left-ear"><path d="M16 23 17 5 32 15Z" fill="url(#chirpy-shell)" stroke="#303c3e" strokeWidth="1.6" strokeLinejoin="round"/><path d="m20 18 1-8 7 6" stroke="#748e8c" strokeWidth="2" strokeLinecap="round"/></g>
   <g className="chirpy-ear chirpy-right-ear"><path d="M64 23 63 5 48 15Z" fill="url(#chirpy-shell)" stroke="#303c3e" strokeWidth="1.6" strokeLinejoin="round"/><path d="m60 18-1-8-7 6" stroke="#748e8c" strokeWidth="2" strokeLinecap="round"/></g>
   <rect x="12" y="13" width="56" height="34" rx="17" fill="url(#chirpy-face)" stroke="#303c3e" strokeWidth="1.6"/>
   <path d="M21 22q7-8 22-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".72"/>
   <rect x="17" y="21" width="46" height="19" rx="9.5" fill="url(#chirpy-visor)" stroke="#1c2e31" strokeWidth="1.1"/>
   <g className="chirpy-eyes"><ellipse cx="30" cy="30.6" rx="4.1" ry="5" fill="url(#chirpy-glow)"/><ellipse cx="50" cy="30.6" rx="4.1" ry="5" fill="url(#chirpy-glow)"/><circle cx="28.8" cy="29.2" r="1.15" fill="#fff"/><circle cx="48.8" cy="29.2" r="1.15" fill="#fff"/></g>
   <path d="M36 36q4 3 8 0" stroke="#9aefd8" strokeWidth="1.4" strokeLinecap="round"/>
   <path d="M36 43h8" stroke="#899495" strokeWidth="1.3" strokeLinecap="round"/>
  </g>
 </g>
</svg>}
