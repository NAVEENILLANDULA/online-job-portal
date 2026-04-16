import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CompanyDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    companyAPI.getMyJobs().then(res => setJobs(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const totalApplicants = jobs.reduce((s, j) => s + (j.applicationCount || 0), 0);
  const activeJobs = jobs.filter(j => j.active).length;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Welcome, {user?.companyName || user?.name}!</h1>
          <p className="page-subtitle">Manage your job postings and applicants</p>
        </div>

        <div className="grid-3" style={{ marginBottom: 40 }}>
          {[
            { label: 'Active Jobs', value: activeJobs, icon: '📋', color: 'var(--accent)' },
            { label: 'Total Applicants', value: totalApplicants, icon: '👥', color: 'var(--green)' },
            { label: 'Total Postings', value: jobs.length, icon: '📊', color: 'var(--yellow)' },
          ].map(stat => (
            <div key={stat.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <span style={{ fontSize: 28 }}>{stat.icon}</span>
              <div>
                <p style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20 }}>Recent Job Postings</h2>
          <Link to="/company/post-job" className="btn btn-primary">+ Post New Job</Link>
        </div>

        {loading ? <div className="loading"><div className="spinner" /></div>
          : jobs.length === 0
            ? <div className="empty-state">
                <h3>No jobs posted yet</h3>
                <p>Post your first job to start receiving applications</p>
                <Link to="/company/post-job" className="btn btn-primary" style={{ marginTop: 16 }}>Post a Job</Link>
              </div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {jobs.slice(0, 5).map(job => (
                  <div key={job.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <h3 style={{ fontSize: 16 }}>{job.title}</h3>
                        <span className={`badge ${job.active ? 'badge-green' : 'badge-red'}`}>{job.active ? 'Active' : 'Inactive'}</span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{job.location} · {job.jobType} · {job.salary}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div style={{ textAlign: 'center' }}>
                        <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>{job.applicationCount}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Applicants</p>
                      </div>
                      <Link to={`/company/jobs/${job.id}/applicants`} className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: 13 }}>View Applicants</Link>
                    </div>
                  </div>
                ))}
                {jobs.length > 5 && (
                  <Link to="/company/jobs" style={{ textAlign: 'center', color: 'var(--accent)', fontSize: 14, padding: 12, textDecoration: 'none' }}>
                    View all {jobs.length} jobs →
                  </Link>
                )}
              </div>
        }
      </div>
    </div>
  );
};

export default CompanyDashboard;
