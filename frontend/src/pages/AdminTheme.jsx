import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Home,Moon,Sun} from 'lucide-react';
import './AdminTheme.css';

/** Admin-only material shell. Presentation preference is isolated from auth
 * and public page state; no motion/particles in the editing workspace. */
export default function AdminTheme({children,recovery=false}) {
 const [light,setLight]=useState(()=>{
  try {const saved=sessionStorage.getItem('portfolio-admin-theme');if(saved==='light'||saved==='dark')return saved==='light';}
  catch { /* unavailable storage is not an auth failure */ }
  return typeof document!=='undefined'&&document.body.classList.contains('light-theme');
 });
 const toggle=()=>{const next=!light;setLight(next);try{sessionStorage.setItem('portfolio-admin-theme',next?'light':'dark');}catch{/* preference only */}};
 return <div className="admin-shell" data-theme={light?'light':'dark'}>
  <header className="admin-topbar" aria-label="Portfolio administration">
   {recovery?<span className="admin-brand"><span className="admin-brand-mark" aria-hidden="true">RV</span><span>rajvaibhavrai.in</span></span>:<Link to="/" className="admin-brand" aria-label="Raj Vaibhav Rai public portfolio">
    <span className="admin-brand-mark" aria-hidden="true">RV</span><span>rajvaibhavrai.in</span>
   </Link>}
   <div className="admin-top-actions">
    {!recovery&&<Link className="admin-tile" to="/" aria-label="View public portfolio"><Home aria-hidden="true"/><span className="admin-link-label">Portfolio</span></Link>}
    <button className="admin-theme-toggle" type="button" aria-label="Toggle light or dark admin theme" aria-pressed={light} onClick={toggle}>{light?<Sun aria-hidden="true"/>:<Moon aria-hidden="true"/>}</button>
   </div>
  </header>
  {children}
 </div>;
}
