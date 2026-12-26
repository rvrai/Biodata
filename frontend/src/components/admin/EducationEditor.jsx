import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

import { inputStyle, labelStyle, btnStyle } from './styles';

const EducationEditor = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('content_entries')
      .select('*')
      .eq('section', 'education')
      .is('deleted_at', null)
      .order('order', { ascending: true })
      .order('year', { ascending: false });
    if (!error) setItems(data || []);
    setLoading(false);
  };

  const startNew = () => {
    setEditing('new');
    setForm({ degree: '', institution: '', year: '', grade: '', specialization: '' });
  };

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({
      degree: item.degree || '',
      institution: item.institution || '',
      year: item.year || '',
      grade: item.grade || '',
      specialization: item.specialization || '',
    });
  };

  const handleSave = async () => {
    setMsg('');
    try {
      const payload = {
        degree: form.degree,
        institution: form.institution,
        year: form.year ? parseInt(form.year) : null,
        grade: form.grade,
        specialization: form.specialization,
      };
      if (editing === 'new') {
        const { error } = await supabase.from('content_entries').insert({ section: 'education', ...payload });
        if (error) throw error;
      } else {
        const { error } = await supabase.from('content_entries').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing);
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

  const handleDelete = async (id) => {
    if (!confirm('Delete this education entry?')) return;
    const { error } = await supabase.from('content_entries')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (!error) fetchItems();
  };

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[index - 1];
    newItems[index - 1] = temp;
    
    setItems(newItems);
    
    const updates = newItems.map((item, idx) => ({
      id: item.id,
      section: 'education',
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
      section: 'education',
      order: idx + 1,
    }));
    await supabase.from('content_entries').upsert(updates);
    fetchItems();
  };

  if (loading) return <div style={{ color: 'var(--text-secondary)', padding: '2rem' }}>Loading...</div>;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.3rem' }}>Education</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{items.length} entries</p>
        </div>
        <button onClick={startNew} style={{ ...btnStyle, background: 'var(--accent-primary)', color: 'var(--admin-action-ink)' }}>
          + Add Education
        </button>
      </div>

      {msg && <div role="status" aria-live="polite" style={{ color: msg.startsWith('Error') ? 'var(--admin-danger-text)' : 'var(--admin-success-text)', marginBottom: '1rem', fontSize: '0.9rem' }}>{msg}</div>}

      {editing && (
        <div style={{ background: 'var(--admin-subtle)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '15px', color: 'var(--accent-primary)' }}>{editing === 'new' ? 'New Entry' : 'Edit Entry'}</h3>
          <div className="admin-form-grid" data-columns="2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Degree</label>
              <input aria-label={"Degree"} style={inputStyle} value={form.degree} onChange={e => setForm({ ...form, degree: e.target.value })} placeholder="e.g. B.Tech/B.E." />
            </div>
            <div>
              <label style={labelStyle}>Specialization</label>
              <input aria-label={"Specialization"} style={inputStyle} value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} placeholder="e.g. Computer Science" />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Institution</label>
              <input aria-label={"Institution"} style={inputStyle} value={form.institution} onChange={e => setForm({ ...form, institution: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Year</label>
              <input aria-label={"Year"} style={inputStyle} type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Grade</label>
              <input aria-label={"Grade"} style={inputStyle} value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })} placeholder="e.g. 7.4/10" />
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
                <h4 style={{ fontSize: '1rem' }}>{item.degree} <span style={{color: 'var(--text-secondary)', fontWeight: 'normal', fontSize: '0.85rem'}}>{item.specialization ? `in ${item.specialization}` : ''}</span></h4>
                <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)' }}>{item.institution}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '12px' }}>{item.year} • {item.grade}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => startEdit(item)} style={{ ...btnStyle, background: 'var(--admin-subtle)', color: 'var(--text-primary)' }}>Edit</button>
              <button onClick={() => handleDelete(item.id)} style={{ ...btnStyle, background: 'var(--admin-danger-fill)', color: 'var(--admin-danger-text)' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default EducationEditor;
