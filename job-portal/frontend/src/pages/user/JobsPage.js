import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicJobAPI, userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const JobCard = ({ job, appliedIds }) => {
  const isApplied = appliedIds.includes(job.id);
  const skills = job.skills?.split(',').map(s => s.trim()).filter(Boolean) || [];
  return (
    <div className="card fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={S.icon}>{(job.companyName || 'C')[0]}</div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{job.companyName}</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>📍 {job.location}</p>
          </div>
        </div>
        <span className="badge badge-green">{job.jobType}</span>
      </div>
      <h3 style={{ fontSize: 17, color: 'var(--text-primary)', lineHeight: 1.3 }}>{job.title}</h3>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {job.description?.slice(0, 120)}...
      </p>
      {skills.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {skills.slice(0, 3).map(s => <span key={s} className="badge badge-gray" style={{ fontSize: 11 }}>{s}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        <div>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--green)' }}>{job.salary}</p>
          {job.experience && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{job.experience}</p>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to={`/jobs/${job.id}`} className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: 13 }}>View Details</Link>
          {isApplied && <button className="btn btn-success" disabled style={{ padding: '8px 14px', fontSize: 13 }}>✓ Applied</button>}
        </div>
      </div>
    </div>
  );
};

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [appliedIds, setAppliedIds] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    loadJobs();
    if (user?.role === 'USER') {
      userAPI.getMyApplications().then(res => setAppliedIds(res.data.map(a => a.jobId))).catch(() => {});
    }
  }, []);

  const loadJobs = async () => {
    try {
      const res = await publicJobAPI.getAllJobs();
      setJobs(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSearch = async e => {
    e.preventDefault();
    if (!search.trim()) return loadJobs();
    setLoading(true);
    try {
      const res = await publicJobAPI.searchJobs(search);
      setJobs(res.data);
    } catch (e) {} finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', paddingBottom: 60 }}>
      <div style={{ background: 'linear-gradient(180deg, rgba(108,99,255,0.08) 0%, transparent 100%)', borderBottom: '1px solid var(--border)', padding: '60px 0 40px' }}>
        <div className="container">
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', lineHeight: 1.15, marginBottom: 12 }}>
            Find Your Next<br /><span style={{ color: 'var(--accent)' }}>Dream Job</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 28 }}>{jobs.length} opportunities waiting for you</p>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, maxWidth: 600 }}>
            <input className="input" style={{ flex: 1, fontSize: 15, padding: '12px 16px' }} value={search}
              onChange={e => setSearch(e.target.value)} placeholder="Search jobs, skills, locations..." />
            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', flexShrink: 0 }}>Search</button>
          </form>
        </div>
      </div>
      <div className="container" style={{ paddingTop: 40 }}>
        {loading ? <div className="loading"><div className="spinner" /></div>
          : jobs.length === 0 ? <div className="empty-state"><h3>No jobs found</h3><p>Try a different search term</p></div>
          : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
              {jobs.map(job => <JobCard key={job.id} job={job} appliedIds={appliedIds} />)}
            </div>
        }
      </div>
    </div>
  );
};

const S = {
  icon: { width: 40, height: 40, background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, flexShrink: 0 },
};

export default JobsPage;
