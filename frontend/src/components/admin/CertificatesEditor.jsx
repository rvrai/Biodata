import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

import { inputStyle, labelStyle, btnStyle } from './styles';

const CertificatesEditor = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('order', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error) setItems(data || []);
    setLoading(false);
  };

  const startNew = () => {
    setEditing('new');
    setForm({ title: '', issuer: '', issue_date: '', image_url: '' });
  };

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({
      title: item.title || '',
      issuer: item.issuer || '',
      issue_date: item.issue_date || '',
      image_url: item.image_url || '',
    });
  };

  const handleSave = async () => {
    setMsg('');
    try {
      const payload = {
        title: form.title,
        issuer: form.issuer,
        issue_date: form.issue_date || null,
        image_url: form.image_url,
      };

      if (editing === 'new') {
        const { error } = await supabase.from('certificates').insert(payload);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('certificates').update(payload).eq('id', editing);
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
    if (!confirm('Delete this certificate?')) return;
    const { error } = await supabase.from('certificates').delete().eq('id', id);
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
      title: item.title, // Include title for upsert safety
      order: idx + 1,
    }));
    await supabase.from('certificates').upsert(updates);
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
      title: item.title,
      order: idx + 1,
    }));
    await supabase.from('certificates').upsert(updates);
    fetchItems();
  };

  if (loading) return <div style={{ color: 'var(--text-secondary)', padding: '2rem' }}>Loading...</div>;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.3rem' }}>Certificates</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{items.length} certificates</p>
        </div>
        <button onClick={startNew} style={{ ...btnStyle, background: 'var(--accent-primary)', color: 'var(--admin-action-ink)' }}>
          + Add Certificate
        </button>
      </div>

      {msg && <div role="status" aria-live="polite" style={{ color: msg.startsWith('Error') ? 'var(--admin-danger-text)' : 'var(--admin-success-text)', marginBottom: '1rem', fontSize: '0.9rem' }}>{msg}</div>}

      {editing && (
        <div style={{ background: 'var(--admin-subtle)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '15px', color: 'var(--accent-primary)' }}>{editing === 'new' ? 'New Certificate' : 'Edit Certificate'}</h3>
          <div className="admin-form-grid" data-columns="2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Certificate Title</label>
              <input aria-label={"Certificate Title"} style={inputStyle} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Issuer</label>
              <input aria-label={"Issuer"} style={inputStyle} value={form.issuer} onChange={e => setForm({ ...form, issuer: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Issue Date</label>
              <input aria-label={"Issue Date"} type="date" style={inputStyle} value={form.issue_date} onChange={e => setForm({ ...form, issue_date: e.target.value })} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Image URL</label>
              <input aria-label={"Image URL"} style={inputStyle} value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {item.image_url && <img src={item.image_url} alt={item.title} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover', background: 'var(--admin-subtle)' }} />}
                <div>
                  <h4 style={{ fontSize: '1rem', margin: 0 }}>{item.title}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>{item.issuer} • {item.issue_date}</p>
                </div>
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

export default CertificatesEditor;
