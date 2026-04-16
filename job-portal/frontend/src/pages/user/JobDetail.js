import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { publicJobAPI, userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [applied, setApplied] = useState(false);
  const [profile, setProfile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadJob();
    if (user?.role === 'USER') loadProfileAndApplications();
  }, [id]);

  const loadJob = async () => {
    try {
      const res = await publicJobAPI.getJobById(id);
      setJob(res.data);
    } catch (e) {
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const loadProfileAndApplications = async () => {
    try {
      const [profileRes, appsRes] = await Promise.all([
        userAPI.getProfile(),
        userAPI.getMyApplications(),
      ]);
      setProfile(profileRes.data);
      setApplied(appsRes.data.some(a => a.jobId === parseInt(id)));
    } catch (e) {}
  };

  const handleOpenModal = () => {
    if (!user) return navigate('/login');
    setError('');
    setShowModal(true);
  };

  const handleApply = async () => {
    setApplying(true);
    setError('');
    try {
      await userAPI.applyForJob(id);
      setApplied(true);
      setShowModal(false);
      setSuccess('🎉 Application submitted successfully!');
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!job) return null;

  const skills = job.skills?.split(',').map(s => s.trim()).filter(Boolean) || [];
  const hasResume = profile?.hasResume;

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <button onClick={() => navigate(-1)} style={styles.backBtn}>← Back to Jobs</button>

        <div style={styles.layout}>
          {/* LEFT */}
          <div style={styles.main}>

            {/* Header Card */}
            <div className="card" style={styles.headerCard}>
              <div style={styles.companyRow}>
                <div style={styles.companyIcon}>{(job.companyName || 'C')[0]}</div>
                <div>
                  <p style={styles.companyName}>{job.companyName}</p>
                  {job.companyLocation && <p style={styles.companyLocation}>📍 {job.companyLocation}</p>}
                </div>
              </div>

              <h1 style={styles.jobTitle}>{job.title}</h1>

              <div style={styles.metaRow}>
                <span className="badge badge-green">{job.jobType}</span>
                <span style={styles.metaItem}>📍 {job.location}</span>
                <span style={styles.metaItem}>💰 {job.salary}</span>
                {job.experience && <span style={styles.metaItem}>⏱ {job.experience}</span>}
                <span style={styles.metaItem}>👥 {job.applicationCount} applicants</span>
              </div>

              {success && <div className="success-message" style={{ marginTop: 16 }}>{success}</div>}

              <div style={styles.applyRow}>
                {user?.role === 'USER' ? (
                  applied ? (
                    <button className="btn btn-success" disabled style={{ padding: '12px 32px' }}>
                      ✓ Already Applied
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={handleOpenModal} style={{ padding: '12px 32px' }}>
                      🚀 Apply Now
                    </button>
                  )
                ) : !user ? (
                  <Link to="/login" className="btn btn-primary" style={{ padding: '12px 32px' }}>
                    Login to Apply
                  </Link>
                ) : null}

                <p style={styles.postedDate}>
                  Posted {job.createdAt ? new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Recently'}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="card">
              <h2 style={styles.sectionTitle}>Job Description</h2>
              <div style={styles.description}>
                {job.description?.split('\n').map((line, i) => (
                  <p key={i} style={{ marginBottom: line === '' ? 8 : 4, color: line.startsWith('-') ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {line || '\u00A0'}
                  </p>
                ))}
              </div>
            </div>

            {/* Skills */}
            {skills.length > 0 && (
              <div className="card">
                <h2 style={styles.sectionTitle}>Required Skills</h2>
                <div style={styles.skillsWrap}>
                  {skills.map(skill => (
                    <span key={skill} className="badge badge-purple" style={{ fontSize: 13, padding: '6px 14px' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT Sidebar */}
          <div style={styles.sidebar}>
            <div className="card">
              <h3 style={styles.sideTitle}>Job Overview</h3>
              <div style={styles.overviewList}>
                {[
                  { icon: '💼', label: 'Job Type', value: job.jobType },
                  { icon: '📍', label: 'Location', value: job.location },
                  { icon: '💰', label: 'Salary', value: job.salary },
                  { icon: '⏱', label: 'Experience', value: job.experience || 'Not specified' },
                  { icon: '👥', label: 'Applicants', value: job.applicationCount },
                ].map(item => (
                  <div key={item.label} style={styles.overviewItem}>
                    <span style={styles.overviewIcon}>{item.icon}</span>
                    <div>
                      <p style={styles.overviewLabel}>{item.label}</p>
                      <p style={styles.overviewValue}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 style={styles.sideTitle}>About the Company</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ ...styles.companyIcon, width: 48, height: 48, fontSize: 20 }}>
                  {(job.companyName || 'C')[0]}
                </div>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{job.companyName}</p>
                  {job.companyLocation && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{job.companyLocation}</p>}
                </div>
              </div>
              {job.companyDescription && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
                  {job.companyDescription}
                </p>
              )}
              {job.companyWebsite && (
                <a href={job.companyWebsite} target="_blank" rel="noreferrer"
                  style={{ color: 'var(--accent)', fontSize: 13, textDecoration: 'none' }}>
                  🌐 Visit Website
                </a>
              )}
            </div>

            {/* No resume warning */}
            {user?.role === 'USER' && profile && !hasResume && (
              <div style={styles.resumeWarning}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>⚠️ No Resume Found</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  You need to upload a resume before applying to jobs.
                </p>
                <Link to="/user/profile" className="btn btn-secondary" style={{ fontSize: 12, padding: '8px 14px' }}>
                  Upload Resume
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal - Simple Confirmation */}
      {showModal && (
        <div style={modalStyle.overlay} onClick={() => setShowModal(false)}>
          <div style={modalStyle.modal} onClick={e => e.stopPropagation()}>

            <div style={modalStyle.header}>
              <h3 style={{ fontSize: 18 }}>Confirm Application</h3>
              <button onClick={() => setShowModal(false)} style={modalStyle.closeBtn}>✕</button>
            </div>

            <div style={modalStyle.body}>
              {/* Job Info */}
              <div style={modalStyle.jobCard}>
                <div style={modalStyle.jobIcon}>{(job.companyName || 'C')[0]}</div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{job.title}</p>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{job.companyName} · {job.location}</p>
                </div>
              </div>

              {/* Resume Status */}
              {hasResume ? (
                <div style={modalStyle.resumeReady}>
                  <span style={{ fontSize: 20 }}>📄</span>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--green)' }}>Resume Ready</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{profile?.resumeFilename}</p>
                  </div>
                </div>
              ) : (
                <div style={modalStyle.resumeMissing}>
                  <span style={{ fontSize: 20 }}>⚠️</span>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--red)' }}>No Resume Uploaded</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Please upload your resume first.{' '}
                      <Link to="/user/profile" style={{ color: 'var(--accent)' }}>Go to Profile</Link>
                    </p>
                  </div>
                </div>
              )}

              {/* Applying as */}
              {profile && (
                <div style={modalStyle.applyingAs}>
                  <div style={modalStyle.avatar}>{(profile.name || 'U')[0]}</div>
                  <div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Applying as</p>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{profile.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{profile.email}</p>
                  </div>
                </div>
              )}

              {error && <div className="error-message">{error}</div>}

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}
                  style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleApply}
                  disabled={applying || !hasResume}
                  style={{ flex: 2, justifyContent: 'center', padding: '12px' }}
                >
                  {applying ? '⏳ Submitting...' : '🚀 Submit Application'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { minHeight: 'calc(100vh - 64px)', paddingBottom: 60 },
  container: { maxWidth: 1100, margin: '0 auto', padding: '32px 24px' },
  backBtn: {
    background: 'none', border: 'none', color: 'var(--text-muted)',
    cursor: 'pointer', fontSize: 14, marginBottom: 24, padding: 0,
  },
  layout: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' },
  main: { display: 'flex', flexDirection: 'column', gap: 20 },
  sidebar: { display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 84 },
  headerCard: { display: 'flex', flexDirection: 'column', gap: 16 },
  companyRow: { display: 'flex', alignItems: 'center', gap: 12 },
  companyIcon: {
    width: 44, height: 44, background: 'var(--accent-light)', color: 'var(--accent)',
    borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, flexShrink: 0,
  },
  companyName: { fontWeight: 600, color: 'var(--text-primary)', fontSize: 15 },
  companyLocation: { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 },
  jobTitle: { fontSize: 26, lineHeight: 1.2 },
  metaRow: { display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  metaItem: { fontSize: 14, color: 'var(--text-secondary)' },
  applyRow: { display: 'flex', alignItems: 'center', gap: 16, paddingTop: 8, borderTop: '1px solid var(--border)' },
  postedDate: { fontSize: 13, color: 'var(--text-muted)', marginLeft: 'auto' },
  sectionTitle: { fontSize: 18, marginBottom: 16 },
  description: { fontSize: 14, lineHeight: 1.8 },
  skillsWrap: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  sideTitle: { fontSize: 15, fontWeight: 700, marginBottom: 16 },
  overviewList: { display: 'flex', flexDirection: 'column', gap: 14 },
  overviewItem: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  overviewIcon: { fontSize: 18, flexShrink: 0, marginTop: 1 },
  overviewLabel: { fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  overviewValue: { fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, marginTop: 2 },
  resumeWarning: {
    background: 'var(--red-light)', border: '1px solid rgba(255,77,109,0.3)',
    borderRadius: 'var(--radius)', padding: 16,
  },
};

const modalStyle = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 200, padding: 24,
  },
  modal: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 460,
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 24px 16px', borderBottom: '1px solid var(--border)',
  },
  closeBtn: {
    background: 'none', border: 'none', color: 'var(--text-muted)',
    cursor: 'pointer', fontSize: 18,
  },
  body: { padding: 24, display: 'flex', flexDirection: 'column', gap: 16 },
  jobCard: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: 16, background: 'var(--bg-secondary)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
  },
  jobIcon: {
    width: 40, height: 40, background: 'var(--accent-light)', color: 'var(--accent)',
    borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, flexShrink: 0,
  },
  resumeReady: {
    display: 'flex', alignItems: 'center', gap: 12, padding: 14,
    background: 'var(--green-light)', border: '1px solid rgba(34,211,122,0.3)',
    borderRadius: 'var(--radius-sm)',
  },
  resumeMissing: {
    display: 'flex', alignItems: 'center', gap: 12, padding: 14,
    background: 'var(--red-light)', border: '1px solid rgba(255,77,109,0.3)',
    borderRadius: 'var(--radius-sm)',
  },
  applyingAs: {
    display: 'flex', alignItems: 'center', gap: 12, padding: 14,
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
  },
  avatar: {
    width: 36, height: 36, background: 'var(--accent-light)', color: 'var(--accent)',
    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15,
  },
};

export default JobDetail;
