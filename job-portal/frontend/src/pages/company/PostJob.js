import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { companyAPI } from '../../services/api';

const PostJob = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title:'', description:'', location:'', salary:'', jobType:'Full-time', experience:'', skills:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await companyAPI.createJob(form);
      navigate('/company/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="page-header">
          <h1 className="page-title">Post a New Job</h1>
          <p className="page-subtitle">Fill in the details to attract the right candidates</p>
        </div>
        {error && <div className="error-message" style={{ marginBottom: 24 }}>{error}</div>}
        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input className="input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Senior React Developer" required />
            </div>
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea className="input" name="description" value={form.description} onChange={handleChange} placeholder="Describe the role, responsibilities, and requirements..." required style={{ minHeight: 160 }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input className="input" name="location" value={form.location} onChange={handleChange} placeholder="New York, NY" required />
              </div>
              <div className="form-group">
                <label className="form-label">Salary / Range *</label>
                <input className="input" name="salary" value={form.salary} onChange={handleChange} placeholder="$80k - $120k / year" required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Job Type *</label>
                <select className="input" name="jobType" value={form.jobType} onChange={handleChange}>
                  <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Remote</option><option>Internship</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Experience Required</label>
                <input className="input" name="experience" value={form.experience} onChange={handleChange} placeholder="e.g. 3-5 years" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Required Skills</label>
              <input className="input" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, TypeScript (comma separated)" />
            </div>
            <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 2, justifyContent: 'center' }}>
                {loading ? 'Posting...' : '🚀 Post Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
