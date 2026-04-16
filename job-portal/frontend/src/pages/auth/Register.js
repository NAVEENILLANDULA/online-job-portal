import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [form, setForm] = useState({ name:'', email:'', password:'', companyName:'', companyDescription:'', website:'', location:'', phone:'', skills:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register({ ...form, role });
      if (user.role === 'USER') navigate('/jobs');
      else if (user.role === 'COMPANY') navigate('/company/dashboard');
    } catch (err) {
      setError(err.response?.data?.email || err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  if (step === 1) return (
    <div style={S.page}>
      <div style={S.card} className="fade-in">
        <h1 style={S.title}>Create Account</h1>
        <p style={S.sub}>Choose how you want to use JobPortal</p>
        <div style={S.roleGrid}>
          {[
            { value: 'USER', icon: '🔍', title: 'Job Seeker', desc: 'Browse and apply for jobs' },
            { value: 'COMPANY', icon: '🏢', title: 'Employer', desc: 'Post jobs and hire talent' },
          ].map(r => (
            <button key={r.value} style={{ ...S.roleCard, ...(role === r.value ? S.roleActive : {}) }} onClick={() => setRole(r.value)}>
              <span style={{ fontSize: 28 }}>{r.icon}</span>
              <strong style={{ color: 'var(--text-primary)', fontSize: 15 }}>{r.title}</strong>
              <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.desc}</p>
            </button>
          ))}
        </div>
        <button className="btn btn-primary" disabled={!role} onClick={() => setStep(2)}
          style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }}>
          Continue as {role === 'USER' ? 'Job Seeker' : role === 'COMPANY' ? 'Employer' : '...'}
        </button>
        <p style={S.footer}>Already have an account? <Link to="/login" style={S.link}>Sign in</Link></p>
      </div>
    </div>
  );

  return (
    <div style={S.page}>
      <div style={{ ...S.card, maxWidth: 500 }} className="fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <button onClick={() => setStep(1)} style={S.backBtn}>← Back</button>
          <span className="badge badge-purple">{role === 'USER' ? 'Job Seeker' : 'Employer'}</span>
        </div>
        <h1 style={{ ...S.title, fontSize: 22, marginBottom: 4 }}>Your Details</h1>
        <p style={{ ...S.sub, marginBottom: 24 }}>Fill in your information to get started</p>
        {error && <div className="error-message" style={{ marginBottom: 20 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={S.form}>
          <div className="form-group"><label className="form-label">Full Name</label><input className="input" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="input" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required /></div>
          <div className="form-group"><label className="form-label">Password</label><input className="input" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" required minLength={6} /></div>
          {role === 'COMPANY' && (<>
            <div className="divider" />
            <div className="form-group"><label className="form-label">Company Name</label><input className="input" name="companyName" value={form.companyName} onChange={handleChange} placeholder="Acme Inc." required /></div>
            <div className="form-group"><label className="form-label">Company Description</label><textarea className="input" name="companyDescription" value={form.companyDescription} onChange={handleChange} placeholder="What does your company do?" style={{ minHeight: 80 }} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group"><label className="form-label">Website</label><input className="input" name="website" value={form.website} onChange={handleChange} placeholder="https://company.com" /></div>
              <div className="form-group"><label className="form-label">Location</label><input className="input" name="location" value={form.location} onChange={handleChange} placeholder="New York, NY" /></div>
            </div>
          </>)}
          {role === 'USER' && (<>
            <div className="divider" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group"><label className="form-label">Phone</label><input className="input" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" /></div>
              <div className="form-group"><label className="form-label">Skills</label><input className="input" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Java..." /></div>
            </div>
          </>)}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

const S = {
  page: { minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: 'radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.08) 0%, transparent 60%)' },
  card: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '40px', width: '100%', maxWidth: '460px', boxShadow: 'var(--shadow-glow)' },
  title: { fontSize: '26px', marginBottom: '8px', textAlign: 'center' },
  sub: { color: 'var(--text-muted)', fontSize: '15px', textAlign: 'center', marginBottom: 28 },
  roleGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' },
  roleCard: { padding: '24px 16px', background: 'var(--bg-secondary)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' },
  roleActive: { borderColor: 'var(--accent)', background: 'var(--accent-light)' },
  footer: { textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '14px' },
  link: { color: 'var(--accent)', textDecoration: 'none' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  backBtn: { background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14 },
};

export default Register;
