import React, { useState } from 'react';
import { House, BriefcaseBusiness, Link2, UserRound, Search, Signal, Wifi, BatteryFull, Smartphone } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import {normalizeProjects} from './projectShowcase.mjs';
import {projectFacts} from './projectRoleMetadata.mjs';
import {officialProjectDemo} from './officialProjectDemo.mjs';

const ProjectPhone = () => {
  const { data } = usePortfolio();
  const profile = data?.profile;
  const projects = normalizeProjects(data?.projects);
  const experience = data?.experience;
  const socialLinks = data?.social_links;

  const [selectedProject, setSelectedProject] = useState(null);
  const facts=projectFacts(selectedProject);
  const demo=officialProjectDemo(selectedProject);
  const [activeTab, setActiveTab] = useState('home');
  const [query, setQuery] = useState('');
  const filteredProjects = projects.filter(p => `${p.project_name} ${p.project_tags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()));
  const featuredProject = projects.find(p => p.is_featured && /kido/i.test(p.project_name)) || projects.find(p => p.is_featured) || projects[0];

  // Decorative simulated status indicators; no request for device permissions.
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const dockTabs = [
    { id: 'home', icon: House, label: 'Projects' },
    { id: 'experience', icon: BriefcaseBusiness, label: 'Experience' },
    { id: 'social', icon: Link2, label: 'Social' },
    { id: 'profile', icon: UserRound, label: 'Profile' }
  ];

  return (
      <div className="project-hardware">
        <div className="project-device" role="group" aria-label="Interactive portfolio phone showcase">
          <div className="project-camera" aria-hidden="true"><span /></div>
          <div className="project-statusbar" aria-hidden="true">
            <span>{time}</span><span className="project-status-icons"><Signal size={13} /><Wifi size={13} /><BatteryFull size={22} /></span>
          </div>
          <div className="project-screen-content hide-scrollbar">
            {activeTab === 'home' && !selectedProject && (
              <div className="portfolio-project-enter"
                key="home"
                style={{ display: 'flex', flexDirection: 'column' }}
              >
                <label className="project-search"><Search size={16} aria-hidden="true" /><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search projects" aria-label="Search projects" /></label>
                {!query.trim() && featuredProject && <button type="button" className="project-featured" onClick={()=>setSelectedProject(featuredProject)}>
                  <span className="project-featured-icon" aria-hidden="true">{featuredProject.project_icon && /^(https?:|\/|data:)/.test(featuredProject.project_icon) ? <img src={featuredProject.project_icon} loading="lazy" decoding="async" referrerPolicy="no-referrer" alt="" onError={e=>{e.currentTarget.hidden=true;}}/> : <Smartphone size={25}/>}</span>
                  <span><small>Featured project</small><strong>{featuredProject.project_name}</strong><span>{featuredProject.project_tags.slice(0,3).join(' · ')}</span></span>
                </button>}
                {filteredProjects.length===0 && <p className="project-empty" role="status">No matching projects.</p>}

                {/* App Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '25px 15px',
                  justifyItems: 'center',
                  paddingBottom: '20px'
                }}>
                  {filteredProjects.map(project => (
                    <button type="button"
                      key={project.id} 
                      onClick={() => setSelectedProject(project)}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', gap: '8px', background:'none',border:0,padding:0,font:'inherit' }}
                    >
                      <div style={{
                        width: '60px',
                        height: '60px',
                        background: 'var(--device-high)',
                        borderRadius: '15px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: '1.5rem',
                        border: project.id===featuredProject?.id ? '2px solid var(--tactile-highlight)' : '1px solid var(--device-edge)',
                        transition: 'transform 0.2s',
                        overflow: 'hidden'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                               {project.project_icon && (project.project_icon.startsWith('http') || project.project_icon.startsWith('/') || project.project_icon.startsWith('data:')) ? (
                                 <>
                                   <img 
                                     src={project.project_icon}
                                     loading="lazy" decoding="async" referrerPolicy="no-referrer"
                                     alt=""
                                     style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '8px' }}
                                     onError={(e) => { 
                                       e.target.style.display = 'none'; 
                                       if (e.target.nextSibling) e.target.nextSibling.style.display = 'block'; 
                                     }}
                                   />
                                   <span style={{ display: 'none', color:'var(--text-secondary)' }} aria-hidden="true"><Smartphone size={24}/></span>
                                 </>
                               ) : (
                                 <span style={{ fontSize: '1.5rem',color:'var(--text-secondary)' }} aria-hidden="true">{project.project_icon || <Smartphone size={24}/>}</span>
                               )}
                      </div>
                      <span style={{ fontSize: '0.75rem', textAlign: 'center', color: 'var(--text-primary)', maxWidth: '90px', lineHeight: '1.2' }}>
                        {project.project_name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'home' && selectedProject && (
              <div className="portfolio-project-enter project-media-detail"
                key="detail"
                style={{ paddingBottom: '40px' }}
              >
                {/* Back Button */}
                <button type="button" aria-label="Back to projects"
                  onClick={() => setSelectedProject(null)}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', cursor: 'pointer', color: 'var(--text-primary)', background:'none',border:0,padding:0,font:'inherit' }}
                >
                  <span style={{ fontSize: '1.5rem' }}>←</span>
                  <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{selectedProject.project_name}</span>
                </button>

                <div style={{
                  background: 'var(--device-surface)',
                  borderRadius: '20px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  {facts.length>0 && <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', background: 'var(--device-inset)', padding: '12px', borderRadius: '15px' }}>
                    {facts.map((fact,index)=><React.Fragment key={fact.label}>
                      {index>0&&<div style={{width:'1px',background:'var(--device-high)'}}/>}
                      <div style={{textAlign:'center',flex:1}}>
                        <div style={{fontSize:'0.7rem',color:'var(--text-secondary)',textTransform:'uppercase'}}>{fact.label}</div>
                        <div style={{color:fact.label==='My Role'?'var(--accent-primary)':'var(--text-primary)',fontWeight:'bold',fontSize:'0.9rem'}}>{fact.value}</div>
                      </div>
                    </React.Fragment>)}
                  </div>}

                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.5' }}>
                    {selectedProject.project_description}
                  </p>
                  
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ color: 'var(--text-primary)', marginBottom: '10px' }}>Tech Stack</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {selectedProject.project_tags?.map(tech => (
                        <span key={tech} style={{ 
                          padding: '5px 12px', 
                          background: 'var(--device-accent-soft)',
                          color: 'var(--accent-primary)',
                          borderRadius: '15px', 
                          fontSize: '0.8rem',
                          border: '1px solid var(--device-edge)'
                        }}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/^https?:\/\//i.test(selectedProject.project_url || '') ? <a
                    className="project-cta" href={selectedProject.project_url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '15px',
                      background: 'var(--accent-primary)',
                      color: 'var(--tactile-highlight-ink)',
                      textAlign: 'center',
                      borderRadius: '15px',
                      fontWeight: 'bold',
                      textDecoration: 'none'
                    }}
                  >
                    Open Actual Project 🚀
                  </a> : <p style={{color:'var(--text-secondary)',fontSize:'.8rem'}}>{/government|not available publicly|not publicly available/i.test(selectedProject.project_description || "") ? "Not available publicly." : "Public project link not verified."}</p>}
                  {demo && <a className="project-demo-link" href={demo.href} target="_blank" rel="noopener noreferrer">{demo.label} ↗</a>}
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="portfolio-project-enter"
                key="experience"
                style={{ display: 'flex', flexDirection: 'column', gap: '15px', paddingBottom: '40px' }}
              >
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '10px', fontSize: '1.5rem' }}>Career Journey</h3>
                {experience?.map(exp => (
                  <div key={exp.id} style={{
                    background: 'var(--device-surface)',
                    borderRadius: '15px',
                    padding: '15px',
                    borderLeft: `4px solid ${exp.is_current ? 'var(--accent-primary)' : 'var(--text-secondary)'}`,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                  }}>
                    <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{exp.role}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{exp.company}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-saffron)', marginTop: '8px', fontFamily: 'JetBrains Mono' }}>{exp.period}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'social' && (
              <div className="portfolio-project-enter"
                key="social"
                style={{ paddingBottom: '40px' }}
              >
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '20px', fontSize: '1.5rem' }}>Connect</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  {socialLinks?.map(link => (
                    <a key={link.id} href={link.url} target="_blank" rel="noreferrer" style={{
                      background: 'var(--device-surface)',
                      borderRadius: '20px',
                      padding: '25px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '15px',
                      textDecoration: 'none',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--device-edge)',
                      boxShadow: 'var(--device-shadow)',
                      transition: 'transform 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      <div style={{ fontSize: '2.5rem' }}>
                        {link.platform === 'linkedin' ? '💼' : link.platform === 'github' ? '🐙' : '✉️'}
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 'bold', textAlign: 'center' }}>
                        {link.label || link.platform}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="portfolio-project-enter"
                key="profile"
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '40px' }}
              >
                <div style={{ 
                  width: '90px', height: '90px', borderRadius: '50%', 
                  background: 'var(--device-high)',
                  display: 'flex', justifyContent: 'center', alignItems: 'center',
                  fontSize: '2.5rem', marginBottom: '15px',
                  boxShadow: 'var(--device-shadow)'
                }}>
                  👨‍💻
                </div>
                <h3 style={{ color: 'var(--text-primary)', margin: '0', fontSize: '1.5rem' }}>{profile?.name}</h3>
                <div style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', marginBottom: '25px', fontFamily: 'JetBrains Mono' }}>{profile?.title}</div>
                
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: 'var(--device-surface)', padding: '15px', borderRadius: '15px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '1.2rem' }}>📍</span> <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{profile?.location}</span>
                  </div>
                  <div style={{ background: 'var(--device-surface)', padding: '15px', borderRadius: '15px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '1.2rem' }}>📧</span> <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{profile?.email}</span>
                  </div>
                  <div style={{ background: 'var(--device-surface)', padding: '15px', borderRadius: '15px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '1.2rem' }}>📱</span> <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{profile?.phone}</span>
                  </div>
                  <div style={{ background: 'var(--device-surface)', padding: '15px', borderRadius: '15px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    {profile?.bio?.substring(0, 150)}...
                  </div>
                </div>
              </div>
            )}
        </div>

        <nav className="project-dock" aria-label="Showcase navigation">
          {dockTabs.map(tab=>{const Icon=tab.icon;return <button type="button" key={tab.id} aria-label={`${tab.id} tab`} aria-pressed={activeTab===tab.id} onClick={()=>{setActiveTab(tab.id);if(tab.id==='home'){setSelectedProject(null);setQuery('');}}}>
            <Icon size={21} aria-hidden="true" /><span>{tab.label}</span>
          </button>})}
        </nav>
        <div className="project-home-indicator" aria-hidden="true" />
        </div>
      </div>
  );
};

export default ProjectPhone;

