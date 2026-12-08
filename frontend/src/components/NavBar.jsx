import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{ display: 'flex', gap: '1rem', padding: '0.75rem 1.5rem', background: '#1e40af', alignItems: 'center' }}>
      <Link to="/" style={{ color: '#fff', fontWeight: 'bold', textDecoration: 'none' }}>MediSlot</Link>

      {role === 'patient' && (
        <>
          <Link to="/book" style={{ color: '#bfdbfe', textDecoration: 'none' }}>Book Appointment</Link>
          <Link to="/my-appointments" style={{ color: '#bfdbfe', textDecoration: 'none' }}>My Appointments</Link>
        </>
      )}

      {role === 'doctor' && (
        <Link to="/doctor" style={{ color: '#bfdbfe', textDecoration: 'none' }}>Doctor Panel</Link>
      )}

      <span style={{ marginLeft: 'auto', color: '#e0f2fe', fontSize: '0.85rem' }}>
        {user ? `${user.name} (${role})` : ''}
      </span>

      {user
        ? <button onClick={handleLogout} style={{ cursor: 'pointer' }}>Logout</button>
        : <Link to="/" style={{ color: '#bfdbfe', textDecoration: 'none' }}>Login</Link>
      }
    </nav>
  );
}
