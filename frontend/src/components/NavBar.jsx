import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav>
      <Link to="/">Home</Link>
      {user?.role === 'patient' && <><Link to="/book">Book</Link><Link to="/my-appointments">My Appointments</Link></>}
      {user?.role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
      {user ? <button onClick={handleLogout}>Logout</button> : <Link to="/login">Login</Link>}
    </nav>
  );
}
