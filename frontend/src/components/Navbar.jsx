import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        AskCampus AI
      </Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/chat">Ask FAQ</Link>
            {user.role === 'admin' && <Link to="/admin">Admin Dashboard</Link>}
            <span className="badge">{user.role}</span>
            <span style={{ fontSize: '0.9rem', color: '#475569' }}>{user.name}</span>
            <button type="button" className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
