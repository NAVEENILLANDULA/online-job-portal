import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { companyAPI } from '../../services/api';

const CompanyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    companyAPI.getMyJobs().then(res => setJobs(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDelete = async id => {
    try {
      await companyAPI.deleteJob(id);
      setJobs(prev => prev.map(j => j.id === id ? { ...j, active: false } : j));
      setDeleteConfirm(null);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">My Job Postings</h1>
            <p className="page-subtitle">{jobs.length} total jobs</p>
          </div>
          <Link to="/company/post-job" className="btn btn-primary">+ Post New Job</Link>
        </div>

        {jobs.length === 0
          ? <div className="empty-state"><h3>No jobs posted yet</h3><Link to="/company/post-job" className="btn btn-primary" style={{ marginTop: 16 }}>Post your first job</Link></div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {jobs.map(job => (
                <div key={job.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <h3 style={{ fontSize: 16 }}>{job.title}</h3>
                      <span className={`badge ${job.active ? 'badge-green' : 'badge-red'}`}>{job.active ? 'Active' : 'Closed'}</span>
                      <span className="badge badge-gray">{job.jobType}</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>📍 {job.location} · 💰 {job.salary}{job.experience ? ` · ${job.experience} exp` : ''}</p>
                    {job.skills && (
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        {job.skills.split(',').slice(0, 4).map(s => <span key={s} className="badge badge-gray" style={{ fontSize: 11 }}>{s.trim()}</span>)}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>{job.applicationCount}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>applicants</p>
                    </div>
                    <Link to={`/company/jobs/${job.id}/applicants`} className="btn btn-secondary" style={{ fontSize: 13, padding: '8px 14px' }}>View Applicants</Link>
                    {job.active && <button className="btn btn-danger" style={{ fontSize: 13, padding: '8px 14px' }} onClick={() => setDeleteConfirm(job.id)}>Close</button>}
                  </div>
                </div>
              ))}
            </div>
        }
      </div>

      {deleteConfirm && (
        <div style={M.overlay} onClick={() => setDeleteConfirm(null)}>
          <div style={M.modal} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: 12 }}>Close this job posting?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 14 }}>This will mark the job as inactive. Existing applications will remain.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, justifyContent: 'center' }}>Close Job</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const M = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 },
  modal: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32, width: '100%', maxWidth: 400 },
};

export default CompanyJobs;
