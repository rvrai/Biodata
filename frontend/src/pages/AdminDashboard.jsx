import React, { useState, useEffect } from 'react';
import { Layers,PanelTop,User,Info,Briefcase,History,Code2,GraduationCap,Award,Mail,Settings,Menu,X,LogOut,ChevronUp,ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ProfileEditor from '../components/admin/ProfileEditor';
import ProjectsEditor from '../components/admin/ProjectsEditor';
import ExperienceEditor from '../components/admin/ExperienceEditor';
import SkillsEditor from '../components/admin/SkillsEditor';
import EducationEditor from '../components/admin/EducationEditor';
import CertificatesEditor from '../components/admin/CertificatesEditor';
import MessagesEditor from '../components/admin/MessagesEditor';
import SocialLinksEditor from '../components/admin/SocialLinksEditor';
import HeroEditor from '../components/admin/HeroEditor';
import AboutEditor from '../components/admin/AboutEditor';

const AdminDashboard = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      const { data, error } = await supabase
        .from('sections')
        .select('*')
        .order('order', { ascending: true });
      if (error) throw error;
      setSections(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVisibility = async (id) => {
    try {
      const section = sections.find(s => s.id === id);
      const { error } = await supabase
        .from('sections')
        .update({ is_visible: !section.is_visible })
        .eq('id', id);
      if (error) throw error;
      fetchSections();
    } catch (err) {
      console.error(err);
    }
  };

  const updateOrders = async (newSections) => {
    try {
      // Fix: upserting in Postgres requires the full row if not handled carefully,
      // but here we specify the conflict target (id).
      const updates = newSections.map((s, idx) => ({
        id: s.id,
        name: s.name,
        section_type: s.section_type,
        is_visible: s.is_visible,
        order: idx + 1
      }));
      const { error } = await supabase.from('sections').upsert(updates, { onConflict: 'id' });
      if (error) throw error;
    } catch (err) {
      console.error(err);
      fetchSections();
    }
  };

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[index - 1];
    newSections[index - 1] = temp;
    
    setSections(newSections);
    await updateOrders(newSections);
  };

  const handleMoveDown = async (index) => {
    if (index === sections.length - 1) return;
    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[index + 1];
    newSections[index + 1] = temp;
    
    setSections(newSections);
    await updateOrders(newSections);
  };

  const [activeTab, setActiveTab] = useState('Rearrange Sections');
  const [menuOpen,setMenuOpen]=useState(false);
  useEffect(()=>{
    const closeOnEscape=event=>{if(event.key==='Escape')setMenuOpen(false);};
    window.addEventListener('keydown',closeOnEscape);
    return()=>window.removeEventListener('keydown',closeOnEscape);
  },[]);
  const management = [
    ['Rearrange Sections',Layers], ['Hero Section',PanelTop], ['Profile Info',User],
    ['About Me',Info], ['Projects',Briefcase], ['Experience',History], ['Skills',Code2],
    ['Education',GraduationCap], ['Certificates',Award], ['Messages',Mail], ['Site Settings',Settings],
  ];
  if (loading) return <main id="main" className="admin-verifying" role="status" aria-live="polite">Loading Dashboard…</main>;

  return (
    <main id="main" className="admin-dashboard">
      <header className="admin-intro">
        <div>
          <span className="admin-kicker">Private workspace · Portfolio</span>
          <h1>Control Panel</h1>
          <p>Manage the content and visibility of your live portfolio.</p>
        </div>
        <button className="admin-tile" type="button" onClick={async () => {
          // Auth state change still clears the session and redirects in AdminRoutes.
          await supabase.auth.signOut();
        }}><LogOut aria-hidden="true"/>Logout</button>
      </header>
      <div className="admin-layout">
        <nav className="admin-panel admin-nav" aria-label="Management" data-open={menuOpen}>
          <div className="admin-nav-header">
            <div><span className="admin-kicker">Workspace</span><h2>Management</h2></div>
            <button className="admin-menu-toggle" type="button" aria-controls="admin-management-list" aria-expanded={menuOpen} aria-label={menuOpen?'Close management menu':'Open management menu'} onClick={()=>setMenuOpen(!menuOpen)}>
              {menuOpen?<X aria-hidden="true"/>:<Menu aria-hidden="true"/>}
            </button>
          </div>
          <ul id="admin-management-list" className="admin-nav-list">
            {management.map(([item,Icon])=>(
              <li key={item}>
                <button className="admin-tile" type="button" aria-current={activeTab===item?'page':undefined} onClick={()=>{setActiveTab(item);setMenuOpen(false);}}>
                  <Icon className="admin-nav-icon" aria-hidden="true"/>{item}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <section className="admin-panel admin-editor" aria-label={activeTab}>
          {activeTab === 'Rearrange Sections' && (
            <>
              <div className="admin-editor-heading">
                <span className="admin-kicker">Public layout</span>
                <h2 style={{margin:'4px 0 8px'}}>DOM Configuration</h2>
                <p>Reorder sections on the live website. Toggle visibility to hide or show sections.</p>
              </div>
              <div className="admin-list">
                {sections.map((section, idx) => (
                  <div key={section.id} className="admin-list-row">
                    <div className="admin-row-info">
                      <div className="admin-order-buttons">
                        <button type="button" aria-label={'Move '+section.name+' up'} onClick={()=>handleMoveUp(idx)} disabled={idx===0}><ChevronUp aria-hidden="true" size={17}/></button>
                        <button type="button" aria-label={'Move '+section.name+' down'} onClick={()=>handleMoveDown(idx)} disabled={idx===sections.length-1}><ChevronDown aria-hidden="true" size={17}/></button>
                      </div>
                      <div><h3>{section.name}</h3><p>{section.section_type}</p></div>
                    </div>
                    <button type="button" className="admin-status-chip" aria-label={'Visibility of '+section.name} aria-pressed={!!section.is_visible} onClick={()=>handleToggleVisibility(section.id)}>
                      {section.is_visible?'Visible':'Hidden'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'Hero Section' && <HeroEditor />}
          {activeTab === 'Profile Info' && <ProfileEditor />}
          {activeTab === 'About Me' && <AboutEditor />}
          {activeTab === 'Projects' && <ProjectsEditor />}
          {activeTab === 'Experience' && <ExperienceEditor />}
          {activeTab === 'Skills' && <SkillsEditor />}
          {activeTab === 'Education' && <EducationEditor />}
          {activeTab === 'Certificates' && <CertificatesEditor />}
          {activeTab === 'Messages' && <MessagesEditor />}
          {activeTab === 'Site Settings' && <SocialLinksEditor />}
        </section>
      </div>
    </main>
  );
};

export default AdminDashboard;
