import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    adminAPI.getAllJobs().then(res => setJobs(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDelete = async id => {
    try {
      await adminAPI.deleteJob(id);
      setJobs(prev => prev.filter(j => j.id !== id));
      setDeleteConfirm(null);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">All Job Postings</h1>
          <p className="page-subtitle">{jobs.length} total jobs across all companies</p>
        </div>
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Job Title</th><th>Company</th><th>Location</th><th>Type</th><th>Applicants</th><th>Status</th><th>Posted</th><th>Action</th></tr>
              </thead>
              <tbody>
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{job.title}</td>
                    <td>{job.companyName}</td>
                    <td>{job.location}</td>
                    <td><span className="badge badge-gray">{job.jobType}</span></td>
                    <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{job.applicationCount}</td>
                    <td><span className={`badge ${job.active ? 'badge-green' : 'badge-red'}`}>{job.active ? 'Active' : 'Closed'}</span></td>
                    <td>{job.createdAt ? new Date(job.createdAt).toLocaleDateString() : '—'}</td>
                    <td><button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setDeleteConfirm(job.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {deleteConfirm && (
        <div style={M.overlay} onClick={() => setDeleteConfirm(null)}>
          <div style={M.modal} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: 12 }}>Delete this job?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 14 }}>This will permanently delete the job and all its applications.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, justifyContent: 'center' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const M = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32, width: '100%', maxWidth: 380, margin: 24 },
};

export default AdminJobs;
