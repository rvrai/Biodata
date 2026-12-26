import React, {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {normalizeProjects,canEnhanceShowcase,shouldLoadShowcase} from './projectShowcase.mjs';
import {officialProjectDemo} from './officialProjectDemo.mjs';

const ProjectDirectory = ({projects}) => (
  <div className="project-hardware">
    <div className="project-device" role="group" aria-label="Portfolio project directory">
      <div className="project-camera" aria-hidden="true"><span /></div>
      <div className="project-statusbar" aria-hidden="true"><span>Portfolio</span><span>Projects</span></div>
      <div className="project-screen-content project-directory">
        {projects.map(project => {const demo=officialProjectDemo(project);return <details key={project.id}>
          <summary>{project.project_name}</summary>
          <p>{project.project_description}</p>
          {project.project_tags.length>0 && <p>{project.project_tags.join(' · ')}</p>}
          {/^https?:\/\//i.test(project.project_url || '') && <a href={project.project_url} target="_blank" rel="noreferrer">Open {project.project_name}</a>}
          {demo && <p><a href={demo.href} target="_blank" rel="noopener noreferrer">{demo.label} ↗</a></p>}
        </details>;})}
      </div>
      <div className="project-home-indicator" aria-hidden="true" />
    </div>
  </div>
);

const Projects = ({projects}) => {
  const normalized=useMemo(()=>normalizeProjects(projects),[projects]);
  const section=useRef(null);
  const loaded=useRef(null);
  const loading=useRef(false);
  const mounted=useRef(false);
  const [Phone,setPhone]=useState(null);
  const enhance=useCallback(()=>{
    const node=section.current;
    if(node && canEnhanceShowcase(loaded.current,node.contains(document.activeElement),node.querySelector('details[open]'))) {
      setPhone(()=>loaded.current);
    }
  },[]);
  const load=useCallback(()=>{
    if(loading.current||loaded.current) return;
    loading.current=true;
    import('./ProjectPhone.jsx').then(module=>{
      if(!mounted.current)return;
      loaded.current=module.default;
      enhance();
    }).catch(()=>{loading.current=false;});
  },[enhance]);
  useEffect(()=>{
    mounted.current=true;
    const node=section.current;
    if(!node) return;
    // Native directory stays usable when observation or the optional chunk fails.
    if(!('IntersectionObserver' in window)) {load();return ()=>{mounted.current=false;};}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>shouldLoadShowcase(entry.isIntersecting,false,true))) {
        observer.disconnect();load();
      }
    });
    observer.observe(node);
    return ()=>{mounted.current=false;observer.disconnect();};
  },[load]);
  const onBlur=useCallback(()=>queueMicrotask(enhance),[enhance]);
  return <section ref={section} id="projects" className="section-padding container" data-project-showcase={Phone?'interactive':'directory'} style={{display:'flex',flexDirection:'column',alignItems:'center'}} onFocus={()=>{if(shouldLoadShowcase(false,true,false))load();}} onBlur={onBlur} onToggle={enhance}>
    <h2 style={{fontSize:'3rem',marginBottom:'3rem',textAlign:'center'}}>
      <span style={{color:'var(--text-secondary)',fontSize:'1.5rem',display:'block'}}>Featured Work</span>Projects
    </h2>
    {Phone ? <Phone/> : <ProjectDirectory projects={normalized}/>}
  </section>;
};
export default Projects;
