import React, { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';

const tabs = ['Personal Info', 'Education & Experience', 'Skills & Links', 'Resume'];

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '', phone: '', bio: '', location: '',
    education: '', experience: '', skills: '', linkedIn: '', github: '',
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await userAPI.getProfile();
      setProfile(res.data);
      setForm({
        name: res.data.name || '',
        phone: res.data.phone || '',
        bio: res.data.bio || '',
        location: res.data.location || '',
        education: res.data.education || '',
        experience: res.data.experience || '',
        skills: res.data.skills || '',
        linkedIn: res.data.linkedIn || '',
        github: res.data.github || '',
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const showMessage = (msg, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => { setSuccess(''); setError(''); }, 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(form);
      setProfile(res.data);
      showMessage('✅ Profile updated successfully!');
    } catch (e) {
      showMessage('Failed to update profile', true);
    } finally { setSaving(false); }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;
    setUploading(true);
    setError('');
    try {
      const res = await userAPI.uploadResume(resumeFile);
      setProfile(res.data);
      setResumeFile(null);
      showMessage('✅ Resume uploaded and saved to database!');
    } catch (e) {
      showMessage('Failed to upload resume. PDF only, max 10MB.', true);
    } finally { setUploading(false); }
  };

  const handleDeleteResume = async () => {
    setDeleting(true);
    try {
      const res = await userAPI.deleteResume();
      setProfile(res.data);
      showMessage('Resume deleted.');
    } catch (e) {
      showMessage('Failed to delete resume.', true);
    } finally { setDeleting(false); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const completionFields = [
    form.name, form.phone, form.bio, form.location,
    form.education, form.experience, form.skills,
    profile?.hasResume ? 'resume' : '',
  ];
  const completion = Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100);

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Profile Header */}
        <div className="card" style={styles.profileHeader}>
          <div style={styles.avatarWrap}>
            <div style={styles.avatar}>{(profile?.name || 'U')[0].toUpperCase()}</div>
            <div>
              <h1 style={{ fontSize: 22, marginBottom: 4 }}>{profile?.name}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{profile?.email}</p>
              {form.location && <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>📍 {form.location}</p>}
            </div>
          </div>

          <div style={styles.completionWrap}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Profile Completion</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: completion >= 75 ? 'var(--green)' : 'var(--yellow)' }}>
                {completion}%
              </span>
            </div>
            <div style={styles.progressBar}>
              <div style={{
                ...styles.progressFill,
                width: `${completion}%`,
                background: completion >= 75 ? 'var(--green)' : completion >= 50 ? 'var(--yellow)' : 'var(--accent)',
              }} />
            </div>
            {!profile?.hasResume && (
              <p style={{ fontSize: 11, color: 'var(--red)', marginTop: 6 }}>
                ⚠️ Upload a resume to apply for jobs
              </p>
            )}
          </div>
        </div>

        {success && <div className="success-message" style={{ marginBottom: 16 }}>{success}</div>}
        {error && <div className="error-message" style={{ marginBottom: 16 }}>{error}</div>}

        {/* Tabs */}
        <div style={styles.tabsRow}>
          {tabs.map((tab, i) => (
            <button key={tab}
              style={{ ...styles.tab, ...(activeTab === i ? styles.tabActive : {}) }}
              onClick={() => setActiveTab(i)}>
              {tab}
              {i === 3 && profile?.hasResume && <span style={styles.dot} />}
            </button>
          ))}
        </div>

        <div className="card" style={styles.tabContent}>

          {/* Personal Info */}
          {activeTab === 0 && (
            <div style={styles.formGrid}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="input" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="input" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Location</label>
                <input className="input" name="location" value={form.location} onChange={handleChange} placeholder="Bangalore, India" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Bio / Summary</label>
                <textarea className="input" name="bio" value={form.bio} onChange={handleChange}
                  placeholder="Write a short professional summary..." style={{ minHeight: 120 }} />
              </div>
            </div>
          )}

          {/* Education & Experience */}
          {activeTab === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label">Education</label>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Degree, institution, year</p>
                <textarea className="input" name="education" value={form.education} onChange={handleChange}
                  placeholder={`B.Tech Computer Science - IIT Bombay (2022)\nClass 12 - Delhi Public School (2018)`}
                  style={{ minHeight: 120 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Work Experience</label>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Job title, company, duration</p>
                <textarea className="input" name="experience" value={form.experience} onChange={handleChange}
                  placeholder={`Software Engineer - TCS (2022-Present)\n- Built REST APIs using Spring Boot\n\nIntern - Wipro (Jun-Aug 2021)`}
                  style={{ minHeight: 180 }} />
              </div>
            </div>
          )}

          {/* Skills & Links */}
          {activeTab === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label">Skills</label>
                <input className="input" name="skills" value={form.skills} onChange={handleChange}
                  placeholder="React, Java, Spring Boot, MySQL, Docker" />
                {form.skills && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    {form.skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
                      <span key={skill} className="badge badge-purple" style={{ fontSize: 12 }}>{skill}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="divider" />
              <div className="form-group">
                <label className="form-label">LinkedIn</label>
                <input className="input" name="linkedIn" value={form.linkedIn} onChange={handleChange}
                  placeholder="https://linkedin.com/in/yourname" />
              </div>
              <div className="form-group">
                <label className="form-label">GitHub</label>
                <input className="input" name="github" value={form.github} onChange={handleChange}
                  placeholder="https://github.com/yourname" />
              </div>
            </div>
          )}

          {/* Resume Tab */}
          {activeTab === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <h3 style={{ fontSize: 16, marginBottom: 6 }}>Your Resume</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  PDF resume stored securely in the database. Shared with companies when you apply.
                </p>
              </div>

              {/* Current Resume Status */}
              {profile?.hasResume ? (
                <div style={styles.resumeCard}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={styles.pdfIcon}>📄</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>
                        {profile.resumeFilename || 'resume.pdf'}
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--green)', marginTop: 2 }}>
                        ✓ Stored in database
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <a
                        href={userAPI.downloadResume()}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary"
                        style={{ fontSize: 12, padding: '8px 14px' }}
                        onClick={e => {
                          // Add auth token to download link
                          const token = localStorage.getItem('token');
                          if (!token) e.preventDefault();
                        }}
                      >
                        👁 View
                      </a>
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: 12, padding: '8px 14px' }}
                        onClick={handleDeleteResume}
                        disabled={deleting}
                      >
                        {deleting ? 'Deleting...' : '🗑 Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={styles.noResume}>
                  <p style={{ fontSize: 32, marginBottom: 8 }}>📭</p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>No resume uploaded</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    You cannot apply for jobs without a resume
                  </p>
                </div>
              )}

              {/* Upload New */}
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
                  {profile?.hasResume ? '🔄 Replace Resume' : '⬆️ Upload Resume'}
                </p>

                <div
                  style={{ ...styles.dropzone, ...(resumeFile ? styles.dropzoneActive : {}) }}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => {
                    e.preventDefault();
                    const file = e.dataTransfer.files[0];
                    if (file?.type === 'application/pdf') setResumeFile(file);
                    else showMessage('Only PDF files are allowed', true);
                  }}
                >
                  {resumeFile ? (
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: 36, marginBottom: 8 }}>📎</p>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{resumeFile.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        {(resumeFile.size / 1024 / 1024).toFixed(2)} MB · PDF
                      </p>
                      <button
                        style={{ marginTop: 10, fontSize: 12, color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}
                        onClick={() => setResumeFile(null)}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: 36, marginBottom: 12 }}>☁️</p>
                      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 6 }}>
                        Drag & drop your PDF here
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                        PDF only · Max 10MB · Stored directly in database
                      </p>
                      <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                        Browse File
                        <input type="file" accept=".pdf" style={{ display: 'none' }}
                          onChange={e => {
                            const file = e.target.files[0];
                            if (file?.type === 'application/pdf') setResumeFile(file);
                            else showMessage('Only PDF files are allowed', true);
                          }} />
                      </label>
                    </div>
                  )}
                </div>

                {resumeFile && (
                  <button
                    className="btn btn-primary"
                    onClick={handleResumeUpload}
                    disabled={uploading}
                    style={{ marginTop: 16, width: '100%', justifyContent: 'center', padding: 14 }}
                  >
                    {uploading ? '⬆️ Uploading to database...' : '⬆️ Upload & Save to Database'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Save Button */}
          {activeTab !== 3 && (
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ padding: '12px 32px' }}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: 'calc(100vh - 64px)', paddingBottom: 60 },
  container: { maxWidth: 800, margin: '0 auto', padding: '32px 24px' },
  profileHeader: {
    display: 'flex', alignItems: 'flex-start',
    justifyContent: 'space-between', gap: 24, marginBottom: 24, flexWrap: 'wrap',
  },
  avatarWrap: { display: 'flex', alignItems: 'center', gap: 20 },
  avatar: {
    width: 72, height: 72, background: 'var(--accent-light)', color: 'var(--accent)',
    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, flexShrink: 0,
  },
  completionWrap: { minWidth: 220, flex: 1 },
  progressBar: { height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, transition: 'width 0.5s ease' },
  tabsRow: {
    display: 'flex', gap: 4, marginBottom: 20,
    background: 'var(--bg-secondary)', padding: 4,
    borderRadius: 'var(--radius)', border: '1px solid var(--border)',
  },
  tab: {
    flex: 1, padding: '10px 12px', background: 'none', border: 'none',
    color: 'var(--text-muted)', cursor: 'pointer', borderRadius: 8,
    fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
    fontFamily: 'var(--font-body)', position: 'relative',
  },
  tabActive: {
    background: 'var(--bg-card)', color: 'var(--text-primary)',
    boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
  },
  dot: {
    position: 'absolute', top: 6, right: 6,
    width: 6, height: 6, borderRadius: '50%', background: 'var(--green)',
  },
  tabContent: { minHeight: 360 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  resumeCard: {
    padding: 20, background: 'var(--green-light)',
    border: '1px solid rgba(34,211,122,0.3)', borderRadius: 'var(--radius)',
  },
  pdfIcon: { fontSize: 36 },
  noResume: {
    padding: 32, background: 'var(--bg-secondary)',
    border: '2px dashed var(--border)', borderRadius: 'var(--radius)',
    textAlign: 'center',
  },
  dropzone: {
    border: '2px dashed var(--border)', borderRadius: 'var(--radius)',
    padding: '40px 24px', transition: 'all 0.2s',
  },
  dropzoneActive: { borderColor: 'var(--accent)', background: 'var(--accent-light)' },
};

export default UserProfile;
