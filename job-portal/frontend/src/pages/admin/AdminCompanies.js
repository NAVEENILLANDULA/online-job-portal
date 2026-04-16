import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAllCompanies().then(res => setCompanies(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDisable = async id => {
    try {
      await adminAPI.deleteUser(id);
      setCompanies(prev => prev.map(c => c.id === id ? { ...c, active: false } : c));
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Manage Companies</h1>
          <p className="page-subtitle">{companies.length} registered companies</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {companies.map(company => (
            <div key={company.id} className="card fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={S.icon}>{(company.companyName || company.name || 'C')[0]}</div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 15 }}>{company.companyName || company.name}</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{company.email}</p>
                </div>
                <span className={`badge ${company.active ? 'badge-green' : 'badge-red'}`}>{company.active ? 'Active' : 'Disabled'}</span>
              </div>
              {company.companyDescription && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {company.companyDescription?.slice(0, 100)}{company.companyDescription?.length > 100 ? '...' : ''}
                </p>
              )}
              <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                {company.location && <span>📍 {company.location}</span>}
                {company.website && <a href={company.website} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>🌐 Website</a>}
              </div>
              {company.active && (
                <button className="btn btn-danger" style={{ fontSize: 12, padding: '6px 12px', alignSelf: 'flex-start' }} onClick={() => handleDisable(company.id)}>
                  Disable Company
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const S = {
  icon: { width: 44, height: 44, background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, flexShrink: 0 },
};

export default AdminCompanies;
