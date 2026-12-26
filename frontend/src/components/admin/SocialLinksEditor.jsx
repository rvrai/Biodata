import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

import { inputStyle, labelStyle, btnStyle } from './styles';

const SocialLinksEditor = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('social_links')
      .select('*')
      .order('order', { ascending: true });
    if (!error) setItems(data || []);
    setLoading(false);
  };

  const startNew = () => {
    setEditing('new');
    setForm({ platform: '', label: '', url: '' });
  };

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({ platform: item.platform, label: item.label, url: item.url });
  };

  const handleSave = async () => {
    setMsg('');
    try {
      if (editing === 'new') {
        const maxOrder = items.length > 0 ? Math.max(...items.map(i => i.order || 0)) : 0;
        const { error } = await supabase.from('social_links').insert({
          platform: form.platform,
          label: form.label,
          url: form.url,
          order: maxOrder + 1,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.from('social_links').update({
          platform: form.platform,
          label: form.label,
          url: form.url,
        }).eq('id', editing);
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
    if (!confirm('Delete this link?')) return;
    const { error } = await supabase.from('social_links').delete().eq('id', id);
    if (!error) fetchItems();
  };

  const handleToggle = async (id) => {
    const item = items.find(i => i.id === id);
    const { error } = await supabase.from('social_links').update({ is_visible: !item.is_visible }).eq('id', id);
    if (!error) fetchItems();
  };

  const platformIcons = { linkedin: '💼', github: '🐙', email: '📧', twitter: '🐦', instagram: '📸', youtube: '📺', website: '🌐' };

  if (loading) return <div style={{ color: 'var(--text-secondary)', padding: '2rem' }}>Loading...</div>;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.3rem' }}>Site Settings</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Manage social links & site configuration</p>
        </div>
        <button onClick={startNew} style={{ ...btnStyle, background: 'var(--accent-primary)', color: 'var(--admin-action-ink)' }}>
          + Add Link
        </button>
      </div>

      {msg && <div role="status" aria-live="polite" style={{ color: msg.startsWith('Error') ? 'var(--admin-danger-text)' : 'var(--admin-success-text)', marginBottom: '1rem', fontSize: '0.9rem' }}>{msg}</div>}

      {editing && (
        <div style={{ background: 'var(--admin-subtle)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '15px', color: 'var(--accent-primary)' }}>{editing === 'new' ? 'New Social Link' : 'Edit Link'}</h3>
          <div className="admin-form-grid" data-columns="2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Platform</label>
              <select aria-label={"Platform"} style={inputStyle} value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
                <option value="">Select...</option>
                {['linkedin', 'github', 'email', 'twitter', 'instagram', 'youtube', 'website'].map(p => (
                  <option key={p} value={p} style={{ background: 'var(--admin-field)' }}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Label</label>
              <input aria-label={"Label"} style={inputStyle} value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="Display name" />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>URL</label>
              <input aria-label={"URL"} style={inputStyle} value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button onClick={handleSave} style={{ ...btnStyle, background: 'var(--accent-primary)', color: 'var(--admin-action-ink)' }}>Save</button>
            <button onClick={() => setEditing(null)} style={{ ...btnStyle, background: 'var(--admin-subtle)', color: 'var(--text-primary)' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {items.map(item => (
          <div key={item.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '15px 20px', background: 'var(--admin-subtle)', borderRadius: '10px',
            border: '1px solid var(--glass-border)',
            opacity: item.is_visible ? 1 : 0.4,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '1.4rem' }}>{platformIcons[item.platform] || '🔗'}</span>
              <div>
                <h4 style={{ fontSize: '1rem' }}>{item.label}</h4>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.url}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => handleToggle(item.id)} style={{ ...btnStyle, background: item.is_visible ? 'var(--admin-success-fill)' : 'var(--admin-danger-fill)', color: item.is_visible ? 'var(--admin-success-text)' : 'var(--admin-danger-text)' }}>
                {item.is_visible ? 'Visible' : 'Hidden'}
              </button>
              <button onClick={() => startEdit(item)} style={{ ...btnStyle, background: 'var(--admin-subtle)', color: 'var(--text-primary)' }}>Edit</button>
              <button onClick={() => handleDelete(item.id)} style={{ ...btnStyle, background: 'var(--admin-danger-fill)', color: 'var(--admin-danger-text)' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default SocialLinksEditor;
