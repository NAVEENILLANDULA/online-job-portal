import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname.startsWith(path);

  const getNavLinks = () => {
    if (!user) return [{ to: '/jobs', label: 'Browse Jobs' }];
    if (user.role === 'USER') return [
      { to: '/jobs', label: 'Browse Jobs' },
      { to: '/user/applications', label: 'My Applications' },
      { to: '/user/profile', label: 'My Profile' },
    ];
    if (user.role === 'COMPANY') return [
      { to: '/company/dashboard', label: 'Dashboard' },
      { to: '/company/jobs', label: 'My Jobs' },
      { to: '/company/post-job', label: 'Post Job' },
    ];
    if (user.role === 'ADMIN') return [
      { to: '/admin/dashboard', label: 'Dashboard' },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/companies', label: 'Companies' },
      { to: '/admin/jobs', label: 'All Jobs' },
    ];
    return [];
  };

  return (
    <nav style={S.nav}>
      <div style={S.inner}>
        <Link to="/" style={S.logo}>
          <span>⚡</span>
          <span style={S.logoText}>JobPortal</span>
        </Link>
        <div style={S.links}>
          {getNavLinks().map(link => (
            <Link key={link.to} to={link.to}
              style={{ ...S.link, ...(isActive(link.to) ? S.linkActive : {}) }}>
              {link.label}
            </Link>
          ))}
        </div>
        <div style={S.actions}>
          {user ? (
            <>
              <div style={S.userInfo}>
                <span style={S.roleTag}>{user.role}</span>
                <span style={S.userName}>{user.name}</span>
              </div>
              <button onClick={handleLogout} style={S.logoutBtn}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={S.loginBtn}>Login</Link>
              <Link to="/register" style={S.registerBtn}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const S = {
  nav: { background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 },
  inner: { maxWidth: '1200px', margin: '0 auto', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', gap: '32px' },
  logo: { display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 },
  logoText: { fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' },
  links: { display: 'flex', alignItems: 'center', gap: '4px', flex: 1 },
  link: { padding: '6px 12px', borderRadius: 'var(--radius-sm)', textDecoration: 'none', fontSize: '14px', color: 'var(--text-secondary)', transition: 'all 0.2s', fontWeight: '500' },
  linkActive: { color: 'var(--accent)', background: 'var(--accent-light)' },
  actions: { display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '8px' },
  roleTag: { background: 'var(--accent-light)', color: 'var(--accent)', padding: '2px 8px', borderRadius: '100px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' },
  userName: { fontSize: '14px', color: 'var(--text-secondary)' },
  logoutBtn: { padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '14px' },
  loginBtn: { padding: '8px 16px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px' },
  registerBtn: { padding: '8px 16px', background: 'var(--accent)', color: 'white', textDecoration: 'none', borderRadius: 'var(--radius-sm)', fontSize: '14px', fontWeight: '500' },
};

export default Navbar;
