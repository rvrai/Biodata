import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

import { inputStyle, labelStyle, btnStyle } from './styles';
import { projectPublicationStatus, setProjectPublication } from './projectPublication.mjs';

const ProjectsEditor = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');
  const [publicationBusy,setPublicationBusy]=useState(null);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('content_entries')
      .select('*')
      .eq('section', 'project')
      .is('deleted_at', null)
      .order('order', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error) setItems(data || []);
    setLoading(false);
  };

  const startNew = () => {
    setEditing('new');
    setForm({ 
      project_name: '', 
      project_description: '', 
      project_url: '', 
      project_tags: '',
      project_icon: '📱',
      team_size: 1,
      role: 'Lead Developer'
    });
  };

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({
      project_name: item.project_name || '',
      project_description: item.project_description || '',
      project_url: item.project_url || '',
      project_tags: (item.project_tags || []).join(', '),
      project_icon: item.project_icon || '📱',
      team_size: item.team_size ?? '',
      role: item.role || ''
    });
  };

  const handleSave = async () => {
    setMsg('');
    const tags = form.project_tags.split(',').map(t => t.trim()).filter(Boolean);
    try {
      const payload = {
        section: 'project',
        project_name: form.project_name,
        project_description: form.project_description,
        project_url: form.project_url || null,
        project_tags: tags,
        project_icon: form.project_icon,
        team_size: form.team_size === '' ? null : (parseInt(form.team_size) || null),
        role: form.role || null,
        updated_at: new Date().toISOString(),
      };

      if (editing === 'new') {
        const { error } = await supabase.from('content_entries').insert(payload);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('content_entries').update(payload).eq('id', editing);
        if (error) throw error;
      }
      setEditing(null);
      setMsg('Saved!');
      fetchItems();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('Error: ' + err.message);
    }
  };

  const handlePublication = async (item) => {
    if(publicationBusy!==null||editing)return;
    const next=item.approved!==true;
    const warning=next
      ?'Publish "'+item.project_name+'"? Its saved project details will become visible on the public portfolio. Confirm only after reviewing the content.'
      :'Hide "'+item.project_name+'" from the public portfolio? The saved project remains in admin.';
    if(!confirm(warning))return;
    setPublicationBusy(item.id);setMsg('');
    try{
      await setProjectPublication(supabase,item,next);
      setMsg(next?'Project published!':'Project hidden; record retained.');
      await fetchItems();
    }catch(err){setMsg('Error: '+err.message);}
    finally{setPublicationBusy(null);}
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this project?')) return;
    const { error } = await supabase.from('content_entries')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { setMsg('Error: ' + error.message); return; }
    setMsg('Deleted!');
    await fetchItems();
  };

  if (loading) return <div style={{ color: 'var(--text-secondary)', padding: '2rem' }}>Loading...</div>;

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[index - 1];
    newItems[index - 1] = temp;
    
    setItems(newItems);
    
    // Fix: Upsert requires all non-nullable columns, so we include 'section'
    const updates = newItems.map((item, idx) => ({
      id: item.id,
      section: 'project', 
      order: idx + 1,
    }));
    await supabase.from('content_entries').upsert(updates);
    fetchItems();
  };

  const handleMoveDown = async (index) => {
    if (index === items.length - 1) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[index + 1];
    newItems[index + 1] = temp;
    
    setItems(newItems);
    
    const updates = newItems.map((item, idx) => ({
      id: item.id,
      section: 'project',
      order: idx + 1,
    }));
    await supabase.from('content_entries').upsert(updates);
    fetchItems();
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.3rem' }}>Projects</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{items.length} projects · {items.filter(item=>item.approved===true).length} public</p>
        </div>
        <button onClick={startNew} style={{ ...btnStyle, background: 'var(--accent-primary)', color: 'var(--admin-action-ink)' }}>
          + Add Project
        </button>
      </div>

      {msg && <div role="status" aria-live="polite" style={{ color: msg.startsWith('Error') ? 'var(--admin-danger-text)' : 'var(--admin-success-text)', marginBottom: '1rem', fontSize: '0.9rem' }}>{msg}</div>}

      {editing && (
        <div style={{ background: 'var(--admin-subtle)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '15px', color: 'var(--accent-primary)' }}>{editing === 'new' ? 'New Project' : 'Edit Project'}</h3>
          <div className="admin-form-grid" data-columns="2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Project Name</label>
              <input aria-label={"Project Name"} style={inputStyle} value={form.project_name} onChange={e => setForm({ ...form, project_name: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>URL (Play Store / GitHub)</label>
              <input aria-label={"URL (Play Store / GitHub)"} style={inputStyle} value={form.project_url} onChange={e => setForm({ ...form, project_url: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <label style={labelStyle}>Icon (Emoji or Upload)</label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '8px', 
                  background: 'var(--admin-subtle)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '1px solid var(--glass-border)',
                  flexShrink: 0,
                  overflow: 'hidden'
                }}>
                  {form.project_icon && (form.project_icon.startsWith('http') || form.project_icon.startsWith('/') || form.project_icon.startsWith('data:')) ? (
                    <img src={form.project_icon} alt={form.project_name || 'Project icon'} style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                  ) : (
                    <span style={{ fontSize: '1.2rem' }}>{form.project_icon || '📱'}</span>
                  )}
                </div>
                <input 
                  aria-label="Project icon (emoji or URL)" style={{ ...inputStyle, flex: 1 }} 
                  value={form.project_icon?.startsWith('data:') ? 'Custom Image Uploaded' : form.project_icon} 
                  onChange={e => {
                    if (!form.project_icon?.startsWith('data:')) {
                      setForm({ ...form, project_icon: e.target.value });
                    }
                  }} 
                  placeholder="📱 Emoji or URL" 
                  readOnly={form.project_icon?.startsWith('data:')}
                  onClick={() => {
                    if (form.project_icon?.startsWith('data:')) {
                      if (confirm('Clear uploaded image?')) setForm({ ...form, project_icon: '' });
                    }
                  }}
                />
                <input
                  type="file"
                  id="icon-upload"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    
                    setMsg('Processing image...');
                    
                    try {
                      // Resize and convert to Base64
                      const reader = new FileReader();
                      reader.onload = async (event) => {
                        const img = new Image();
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          const MAX_WIDTH = 128;
                          const MAX_HEIGHT = 128;
                          let width = img.width;
                          let height = img.height;

                          if (width > height) {
                            if (width > MAX_WIDTH) {
                              height *= MAX_WIDTH / width;
                              width = MAX_WIDTH;
                            }
                          } else {
                            if (height > MAX_HEIGHT) {
                              width *= MAX_HEIGHT / height;
                              height = MAX_HEIGHT;
                            }
                          }

                          canvas.width = width;
                          canvas.height = height;
                          const ctx = canvas.getContext('2d');
                          ctx.drawImage(img, 0, 0, width, height);
                          
                          const base64 = canvas.toDataURL('image/png', 0.8);
                          setForm({ ...form, project_icon: base64 });
                          setMsg('Image processed!');
                          setTimeout(() => setMsg(''), 3000);
                        };
                        img.src = event.target.result;
                      };
                      reader.readAsDataURL(file);
                    } catch (err) {
                      setMsg('Error: ' + err.message);
                    }
                  }}
                />
                <button 
                  type="button"
                  onClick={() => document.getElementById('icon-upload').click()}
                  style={{ ...btnStyle, background: 'var(--admin-subtle)', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}
                >
                  Upload
                </button>
              </div>
            </div>
            <div className="admin-form-grid" data-columns="2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Team Size</label>
                <input aria-label={"Team Size"} type="number" style={inputStyle} value={form.team_size} onChange={e => setForm({ ...form, team_size: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>My Role</label>
                <input aria-label={"My Role"} style={inputStyle} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Lead Android" />
              </div>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Description</label>
              <textarea aria-label={"Description"} style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} value={form.project_description} onChange={e => setForm({ ...form, project_description: e.target.value })} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Tech Stack (comma-separated)</label>
              <input aria-label={"Tech Stack (comma-separated)"} style={inputStyle} value={form.project_tags} onChange={e => setForm({ ...form, project_tags: e.target.value })} placeholder="Kotlin, Jetpack, Firebase" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button onClick={handleSave} style={{ ...btnStyle, background: 'var(--accent-primary)', color: 'var(--admin-action-ink)' }}>Save</button>
            <button onClick={() => setEditing(null)} style={{ ...btnStyle, background: 'var(--admin-subtle)', color: 'var(--text-primary)' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {items.map((item, idx) => (
          <div key={item.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '15px 20px', background: 'var(--admin-subtle)', borderRadius: '10px',
            border: '1px solid var(--glass-border)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <button aria-label={'Move item '+(idx+1)+' up'} onClick={() => handleMoveUp(idx)} disabled={idx === 0} style={{ background: 'none', border: 'none', cursor: 'pointer', color: idx === 0 ? 'var(--text-secondary)' : 'var(--text-primary)', fontSize: '1rem' }}>▲</button>
                <button aria-label={'Move item '+(idx+1)+' down'} onClick={() => handleMoveDown(idx)} disabled={idx === items.length - 1} style={{ background: 'none', border: 'none', cursor: 'pointer', color: idx === items.length - 1 ? 'var(--text-secondary)' : 'var(--text-primary)', fontSize: '1rem' }}>▼</button>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                   <div style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     {item.project_icon && (item.project_icon.startsWith('http') || item.project_icon.startsWith('/') || item.project_icon.startsWith('data:')) ? (
                       <>
                         <img 
                           src={item.project_icon} 
                           alt={item.project_name || 'Project icon'} 
                           style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                           onError={(e) => { 
                             e.target.style.display = 'none'; 
                             if (e.target.nextSibling) e.target.nextSibling.style.display = 'block'; 
                           }}
                         />
                         <span style={{ display: 'none', fontSize: '1.2rem' }}>📱</span>
                       </>
                     ) : (
                       <span style={{ fontSize: '1.2rem' }}>{item.project_icon || '📱'}</span>
                     )}
                   </div>
                   <h4 style={{ fontSize: '1rem', margin: 0 }}>{item.project_name}</h4>
                   <span className="admin-publish-status" data-public={item.approved===true}>{projectPublicationStatus(item)}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Role: <span style={{color: 'var(--accent-primary)'}}>{item.role || 'N/A'}</span></span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>·</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Team: <span style={{color: 'var(--text-primary)'}}>{item.team_size ?? 'Not set'}</span></span>
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                  {(item.project_tags || []).map((tag, i) => (
                    <span key={i} style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '20px', background: 'var(--admin-field)', color: 'var(--accent-primary)', border: '1px solid var(--glass-border)' }}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="admin-tile" aria-label={(item.approved===true?'Hide ':'Publish ')+item.project_name} onClick={()=>handlePublication(item)} disabled={publicationBusy!==null||!!editing}>{publicationBusy===item.id?'Saving…':item.approved===true?'Hide':'Publish'}</button>
              <button onClick={() => startEdit(item)} style={{ ...btnStyle, background: 'var(--admin-subtle)', color: 'var(--text-primary)' }}>Edit</button>
              <button onClick={() => handleDelete(item.id)} style={{ ...btnStyle, background: 'var(--admin-danger-fill)', color: 'var(--admin-danger-text)' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default ProjectsEditor;
