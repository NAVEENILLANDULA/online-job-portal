import React, { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';

const statusColors = { PENDING:'badge-yellow', REVIEWED:'badge-purple', SHORTLISTED:'badge-green', REJECTED:'badge-red', ACCEPTED:'badge-green' };

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getMyApplications().then(res => setApplications(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Applications</h1>
          <p className="page-subtitle">{applications.length} applications submitted</p>
        </div>
        {applications.length === 0
          ? <div className="empty-state"><h3>No applications yet</h3><p>Browse jobs and apply to get started</p></div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {applications.map(app => (
                <div key={app.id} className="card fade-in" style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
                  <div style={S.icon}>{(app.companyName || 'C')[0]}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <h3 style={{ fontSize: 16 }}>{app.jobTitle}</h3>
                      <span className={`badge ${statusColors[app.status] || 'badge-gray'}`}>{app.status}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{app.companyName} · {app.jobLocation} · {app.jobType}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Applied</p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
        }
      </div>
    </div>
  );
};

const S = {
  icon: { width: 48, height: 48, background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, flexShrink: 0 },
};

export default MyApplications;
