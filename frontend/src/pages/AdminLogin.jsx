import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import {Link,useLocation} from 'react-router-dom';

const AdminLogin = ({ onLogin, accessError }) => {
  const location=useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy,setBusy]=useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(busy)return;
    setBusy(true);setError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });
      if (error) throw error;
      
      if (!data?.session) throw new Error('Unable to verify sign-in');
      onLogin();
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {setBusy(false);}
  };

  return (
    <main id="main" className="admin-auth">
      <form onSubmit={handleSubmit} className="admin-panel admin-auth-card">
        <div>
          <span className="admin-kicker">Private workspace</span>
          <h1>Admin Access</h1>
          <p>Sign in with your registered administrator account.</p>
        </div>
        {new URLSearchParams(location.search).get('password-reset')==='complete'&&<p role="status">Password updated. Sign in using your new password.</p>}
        {(error || accessError) && <div role="alert">{error || accessError}</div>}
        <div>
          <label htmlFor="admin-email">Registered email</label>
          <input id="admin-email" aria-label="Registered email" autoComplete="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" disabled={busy} required />
        </div>
        <div>
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" aria-label="Password" autoComplete="current-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" disabled={busy} required />
        </div>
        <button type="submit" className="admin-primary" disabled={busy}>{busy?'Signing in…':'Login'}</button>
        <Link to="/admin/forgot-password" className="admin-auth-link">Forgot password?</Link>
      </form>
    </main>
  );
};

export default AdminLogin;
