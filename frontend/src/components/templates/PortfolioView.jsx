import {useState,useCallback,lazy,Suspense} from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import SplashScreen from '../atoms/SplashScreen';
import GalaxyBackground from '../atoms/GalaxyBackground';
import Navbar from '../organisms/Navbar';
import Hero from '../organisms/Hero';
import Projects from '../organisms/Projects';
import About from '../organisms/About';
import Experience from '../organisms/Experience';
import Skills from '../organisms/Skills';
import Education from '../organisms/Education';
import Certificates from '../organisms/Certificates';
import Contact from '../organisms/Contact';
import Footer from '../organisms/Footer';
import useSectionMeta from '../../hooks/useSectionMeta';
import '../../App.css';
import './TactileTheme.css';
import {mascotEnabled,visiblePageSections} from '../mascot/mascotMotion.mjs';
const MascotCompanion=lazy(()=>import('../mascot/MascotCompanion.jsx'));
// Preview-only until the owner approves the character and an admin toggle.
const mascotPreview=()=>new URLSearchParams(window.location.search).get('mascot')==='preview';

const PortfolioView = () => {
  const { data, error } = usePortfolio();
  const [pageReady,setPageReady]=useState(false);
  const openingReady=useCallback(()=>setPageReady(true),[]);
  const pageSections=visiblePageSections(data?.sections);
  const sectionIds = pageSections
    .filter((s) => s.is_visible && s.section_type !== 'footer')
    .map((s) => s.section_type);
  const activeSection = useSectionMeta(sectionIds);

  if (error) return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'red', background: '#0a0a0a' }}>Error loading data: {error}</div>;

  return (
    <SplashScreen onReady={openingReady} pageReady={pageReady}>
      {data?.site_config?.enable_particles && <GalaxyBackground variant={activeSection} activate={pageReady} />}
      
      {data?.sections && <Navbar profile={data.profile} sections={pageSections} activeSection={activeSection} />}
      
      {pageReady && (mascotPreview() || mascotEnabled(data?.sections,data?.sectionsFresh===true)) && <Suspense fallback={null}><MascotCompanion/></Suspense>}
      <main id="main">
        {pageSections.map(section => {
          if (!section.is_visible) return null;
          
          switch(section.section_type) {
            case 'hero':
              return <Hero key={section.id} profile={data.profile} section={section} />;
            case 'projects':
              return <Projects key={section.id} projects={data.projects} profile={data.profile} />;
            case 'about':
              return <About key={section.id} profile={data.profile} />;
            case 'experience':
              return <Experience key={section.id} experiences={data.experience} />;
            case 'skills':
              return <Skills key={section.id} skills={data.skills} />;
            case 'education':
              return <Education key={section.id} education={data.education} />;
            case 'certificates':
              return <Certificates key={section.id} certificates={data.certificates} />;
            case 'contact':
              return <Contact key={section.id} socialLinks={data.social_links} />;
            case 'footer':
              return null; // Footer handled separately at the end
            default:
              return (
                <section key={section.id} id={section.section_type} className="section-padding container">
                  <h2 style={{ fontSize: '3rem', marginBottom: '3rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '1.5rem', display: 'block' }}>{section.subtitle}</span>
                    {section.title}
                  </h2>
                  <div className="glass" style={{ padding: '2rem', borderRadius: '20px', textAlign: 'center' }}>
                    Content for {section.name} coming soon.
                  </div>
                </section>
              );
          }
        })}
      </main>
      
      {data?.sections?.some(s => s.section_type === 'footer' && s.is_visible) && (
        <Footer profile={data.profile} />
      )}
    </SplashScreen>
  );
};

export default PortfolioView;
