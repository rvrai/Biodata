import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { revealTheme } from '../../utils/inkTransition.mjs';

const Icon = ({ kind }) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'home' && <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></>}
    {kind === 'moon' && <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>}
    {kind === 'sun' && <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></>}
    {kind === 'menu' && <path d="M4 6h16M4 12h16M4 18h16"/>}
    {kind === 'close' && <path d="m6 6 12 12M18 6 6 18"/>}
    {kind === 'contact' && <><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/></>}
  </svg>
);

export const visibleNavSections = sections => (sections || []).filter(section =>
  section.is_visible && section.section_type !== 'footer' && section.section_type !== 'hero'
);

const Navbar = ({ profile, sections, activeSection }) => {
  const [scrolled, setScrolled] = useState(false);
  const [isLightMode, setIsLightMode] = useState(()=>document.body.classList.contains('light-theme'));
  const [mobileOpen,setMobileOpen]=useState(false);
  const links=visibleNavSections(sections);
  const home=sections?.find(section=>section.is_visible && section.section_type==='hero');
  const first=home || links[0];

  const toggleTheme = event => {
    revealTheme(event,()=>flushSync(()=>{
      const next=!document.body.classList.contains('light-theme');
      document.body.classList.toggle('light-theme',next);
      setIsLightMode(next);
    }));
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    const closeOnEscape = event => {if(event.key==='Escape') setMobileOpen(false);};
    handleScroll();
    window.addEventListener('scroll',handleScroll,{passive:true});
    window.addEventListener('keydown',closeOnEscape);
    return () => {
      window.removeEventListener('scroll',handleScroll);
      window.removeEventListener('keydown',closeOnEscape);
    };
  }, []);

  const renderLink=section=>(
    <a key={section.id || section.section_type} href={'#'+section.section_type}
       className={'nav-tile'+(section.section_type==='contact'?' nav-contact':'')}
       aria-current={activeSection===section.section_type?'location':undefined}
       onClick={()=>setMobileOpen(false)}>
      {section.section_type==='contact' && <Icon kind="contact"/>}
      {section.name || section.title || section.section_type}
    </a>
  );

  return (
    <div className={'portfolio-nav-shell'+(scrolled?' is-scrolled':'')}>
      <nav className="assembly-nav tactile-nav" aria-label="Portfolio">
        <a href={first?'#'+first.section_type:'#main'} className="nav-brand" aria-label={profile?.name ? profile.name+' portfolio': 'Portfolio'}>
          https://rajvaibhavrai.in
        </a>
        {first && <a href={'#'+first.section_type} className="nav-tile nav-home" aria-label="Home" aria-current={activeSection===first.section_type?'location':undefined} onClick={()=>setMobileOpen(false)}><Icon kind="home"/></a>}
        <div className="nav-links">{links.map(renderLink)}</div>
        <button type="button" className="nav-tile nav-theme" aria-label="Toggle light or dark theme" aria-pressed={isLightMode} onClick={toggleTheme}><Icon kind={isLightMode?'sun':'moon'}/></button>
        <button type="button" className="nav-tile mobile-menu-btn" aria-label={mobileOpen?'Close menu':'Menu'} aria-controls="portfolio-mobile-menu" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(!mobileOpen)}><Icon kind={mobileOpen?'close':'menu'}/></button>
      </nav>
      {mobileOpen && <div className="mobile-nav-panel" id="portfolio-mobile-menu">{links.map(renderLink)}</div>}
    </div>
  );
};
export default Navbar;
