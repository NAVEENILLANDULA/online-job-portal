import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    adminAPI.getAllUsers().then(res => setUsers(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDisable = async id => {
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, active: false } : u));
      setDeleteConfirm(null);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle">{users.length} registered job seekers</p>
        </div>
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Phone</th><th>Skills</th><th>Status</th><th>Joined</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone || '—'}</td>
                    <td>{user.skills ? <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{user.skills.split(',').slice(0, 2).map(s => <span key={s} className="badge badge-gray" style={{ fontSize: 11 }}>{s.trim()}</span>)}</div> : '—'}</td>
                    <td><span className={`badge ${user.active ? 'badge-green' : 'badge-red'}`}>{user.active ? 'Active' : 'Disabled'}</span></td>
                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</td>
                    <td>{user.active && <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setDeleteConfirm(user.id)}>Disable</button>}</td>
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
            <h3 style={{ marginBottom: 12 }}>Disable this user?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 14 }}>This will prevent them from logging in.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDisable(deleteConfirm)} style={{ flex: 1, justifyContent: 'center' }}>Disable</button>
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

export default AdminUsers;
