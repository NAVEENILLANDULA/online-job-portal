import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companyAPI } from '../../services/api';

const statusOptions = ['PENDING', 'REVIEWED', 'SHORTLISTED', 'REJECTED', 'ACCEPTED'];
const statusColors = {
  PENDING: 'badge-yellow', REVIEWED: 'badge-purple',
  SHORTLISTED: 'badge-green', REJECTED: 'badge-red', ACCEPTED: 'badge-green'
};

const JobApplicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    companyAPI.getJobApplicants(jobId)
      .then(res => setApplicants(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [jobId]);

  const updateStatus = async (appId, status) => {
    setUpdating(appId);
    try {
      const res = await companyAPI.updateApplicationStatus(appId, status);
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status: res.data.status } : a));
    } catch (e) { console.error(e); }
    finally { setUpdating(null); }
  };

  const openResume = (userId) => {
    const url = companyAPI.getApplicantResumeUrl(userId);
    const token = localStorage.getItem('token');
    // Open resume in new tab with token
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.blob())
      .then(blob => {
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank');
      })
      .catch(() => alert('Could not load resume'));
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <button onClick={() => navigate(-1)} style={styles.backBtn}>← Back to Jobs</button>
          <h1 className="page-title" style={{ marginTop: 8 }}>Job Applicants</h1>
          <p className="page-subtitle">{applicants.length} candidates have applied</p>
        </div>

        {applicants.length === 0 ? (
          <div className="empty-state">
            <h3>No applications yet</h3>
            <p>Share your job posting to attract candidates</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {applicants.map(app => (
              <div key={app.id} className="card fade-in">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <div style={styles.avatar}>{(app.userName || 'U')[0].toUpperCase()}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <h3 style={{ fontSize: 16 }}>{app.userName}</h3>
                      <span className={`badge ${statusColors[app.status] || 'badge-gray'}`}>{app.status}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 2 }}>
                      📧 {app.userEmail}
                    </p>
                    {app.userPhone && (
                      <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 2 }}>
                        📱 {app.userPhone}
                      </p>
                    )}
                    {app.userEducation && (
                      <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>
                        🎓 {app.userEducation.split('\n')[0]}
                      </p>
                    )}
                    {app.userSkills && (
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        {app.userSkills.split(',').map(s => (
                          <span key={s} className="badge badge-gray" style={{ fontSize: 11 }}>{s.trim()}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', flexShrink: 0 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </p>

                    {/* Resume Button */}
                    {app.userHasResume ? (
                      <button
                        className="btn btn-success"
                        style={{ fontSize: 12, padding: '7px 12px' }}
                        onClick={() => openResume(app.userId)}
                      >
                        📄 View Resume
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', padding: '4px 8px',
                        background: 'var(--bg-secondary)', borderRadius: 4 }}>
                        No resume
                      </span>
                    )}

                    {/* Status Dropdown */}
                    <select
                      className="input"
                      style={{ fontSize: 13, padding: '8px 12px', width: 140 }}
                      value={app.status}
                      disabled={updating === app.id}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                    >
                      {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  backBtn: { background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14, padding: 0 },
  avatar: {
    width: 48, height: 48, background: 'var(--accent-light)', color: 'var(--accent)',
    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, flexShrink: 0,
  },
};

export default JobApplicants;
