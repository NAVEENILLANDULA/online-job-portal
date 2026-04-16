import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'USER') navigate('/jobs');
      else if (user.role === 'COMPANY') navigate('/company/dashboard');
      else if (user.role === 'ADMIN') navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.card} className="fade-in">
        <div style={S.header}>
          <span style={{ fontSize: 32 }}>⚡</span>
          <h1 style={S.title}>Welcome back</h1>
          <p style={S.sub}>Sign in to your account</p>
        </div>
        {error && <div className="error-message" style={{ marginBottom: 20 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={S.form}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={S.footer}>Don't have an account? <Link to="/register" style={S.link}>Create one</Link></p>
        <div style={S.demo}>
          <p style={S.demoTitle}>Demo Accounts</p>
          {[
            { role: 'Admin', email: 'admin@jobportal.com', pass: 'admin123' },
            { role: 'Company', email: 'hr@techcorp.com', pass: 'company123' },
            { role: 'User', email: 'john@example.com', pass: 'user123' },
          ].map(d => (
            <button key={d.role} style={S.demoBtn} onClick={() => { setEmail(d.email); setPassword(d.pass); }}>
              <span style={S.demoRole}>{d.role}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const S = {
  page: { minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: 'radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.08) 0%, transparent 60%)' },
  card: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: 'var(--shadow-glow)' },
  header: { textAlign: 'center', marginBottom: '32px' },
  title: { fontSize: '26px', marginBottom: '6px', marginTop: 12 },
  sub: { color: 'var(--text-muted)', fontSize: '15px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  footer: { textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '14px' },
  link: { color: 'var(--accent)', textDecoration: 'none' },
  demo: { marginTop: '24px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' },
  demoTitle: { fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' },
  demoBtn: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', width: '100%', marginBottom: 6 },
  demoRole: { fontSize: '12px', fontWeight: '600', color: 'var(--accent)', background: 'var(--accent-light)', padding: '2px 8px', borderRadius: '100px', flexShrink: 0 },
};

export default Login;
