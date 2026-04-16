import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(res => setStats(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const cards = [
    { label: 'Job Seekers', value: stats?.totalUsers || 0, icon: '👤', color: 'var(--accent)', link: '/admin/users' },
    { label: 'Companies', value: stats?.totalCompanies || 0, icon: '🏢', color: 'var(--green)', link: '/admin/companies' },
    { label: 'Job Postings', value: stats?.totalJobs || 0, icon: '📋', color: 'var(--yellow)', link: '/admin/jobs' },
    { label: 'Applications', value: stats?.totalApplications || 0, icon: '📨', color: '#ff6b6b', link: '/admin/jobs' },
  ];

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Platform overview and management</p>
        </div>
        <div className="grid-4" style={{ marginBottom: 40 }}>
          {cards.map(card => (
            <Link key={card.label} to={card.link} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ fontSize: 28 }}>{card.icon}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-secondary)', padding: '4px 8px', borderRadius: 4 }}>View all →</span>
                </div>
                <p style={{ fontSize: 36, fontWeight: 800, fontFamily: 'var(--font-display)', color: card.color, lineHeight: 1 }}>{card.value}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>{card.label}</p>
              </div>
            </Link>
          ))}
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>Quick Actions</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/admin/users" className="btn btn-secondary">👤 Manage Users</Link>
            <Link to="/admin/companies" className="btn btn-secondary">🏢 Manage Companies</Link>
            <Link to="/admin/jobs" className="btn btn-secondary">📋 Manage Jobs</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
