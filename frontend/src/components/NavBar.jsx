import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = {
  patient: [
    { to: '/book',             label: '＋ Book' },
    { to: '/my-appointments',  label: '📋 My Appointments' },
  ],
  doctor: [
    { to: '/doctor', label: '🩺 Doctor Panel' },
  ],
};

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  const links = role ? (NAV_LINKS[role] || []) : [];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(15,23,42,.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,.08)',
      display: 'flex', alignItems: 'center', gap: '0.25rem',
      padding: '0 1.5rem', height: '60px',
    }}>
      {/* Logo */}
      <Link to="/" style={{
        color: '#fff', fontWeight: 800, fontSize: '1.15rem',
        textDecoration: 'none', letterSpacing: '-.02em',
        display: 'flex', alignItems: 'center', gap: '.4rem', marginRight: '1rem',
      }}>
        <span style={{ fontSize: '1.3rem' }}>🏥</span> MediSlot
      </Link>

      {/* Nav links */}
      {links.map(({ to, label }) => {
        const active = pathname === to;
        return (
          <Link key={to} to={to} style={{
            color: active ? '#fff' : '#94a3b8',
            textDecoration: 'none',
            fontSize: '.875rem', fontWeight: 500,
            padding: '.35rem .75rem', borderRadius: '8px',
            background: active ? 'rgba(37,99,235,.5)' : 'transparent',
            transition: 'all .2s',
          }}
          onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,.07)'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = active ? '#fff' : '#94a3b8'; }}
          >
            {label}
          </Link>
        );
      })}

      {/* Spacer */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '.75rem' }} />

      {user ? (
        <>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '.5rem',
            background: 'rgba(255,255,255,.07)', borderRadius: '999px',
            padding: '.3rem .75rem .3rem .4rem',
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: '.8rem',
            }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <span style={{ color: '#e2e8f0', fontSize: '.82rem', fontWeight: 500 }}>
              {user.name}
            </span>
            <span style={{
              background: role === 'doctor' ? 'rgba(124,58,237,.4)' : 'rgba(37,99,235,.4)',
              color: '#c4b5fd', fontSize: '.7rem', fontWeight: 700,
              padding: '.1rem .45rem', borderRadius: '999px', textTransform: 'uppercase',
            }}>
              {role}
            </span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}
            style={{ color: '#f87171', borderColor: '#f87171' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >
            Logout
          </button>
        </>
      ) : (
        <Link to="/" className="btn btn-primary btn-sm">Sign In</Link>
      )}
    </nav>
  );
}
