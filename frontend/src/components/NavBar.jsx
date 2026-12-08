import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-parcels' : '/'} className="brand-link">
          <span className="brand-name">swift<span className="brand-dot">.</span></span>
        </Link>
      </div>

      <div className="navbar-links">
        {token ? (
          <>
            <Link to="/book" className="nav-link">Book Parcel</Link>
            <Link to="/my-parcels" className="nav-link">My Parcels</Link>
            {role === 'agent' && <Link to="/agent" className="nav-link">Agent Panel</Link>}
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <Link to="/" className="nav-link">Login</Link>
        )}
      </div>
    </nav>
  );
}
