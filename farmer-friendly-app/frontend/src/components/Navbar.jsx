import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container">
        <NavLink to="/" className="brand">
          <svg className="brand-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 29V15" stroke="#C98A2B" strokeWidth="2" strokeLinecap="round"/>
            <path d="M16 15C16 8 11 5 5 5C5 12 9 16 16 15Z" fill="#7C9473"/>
            <path d="M16 19C16 13 20 10 27 10C27 16 23 20 16 19Z" fill="#F2EEE1"/>
          </svg>
          Kisaan Sahayak
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/marketplace" className={({isActive}) => isActive ? 'active' : ''}>Marketplace</NavLink>
          <NavLink to="/advisory" className={({isActive}) => isActive ? 'active' : ''}>Advisory</NavLink>

          {user && (
            <NavLink to="/dashboard" className={({isActive}) => isActive ? 'active' : ''}>Dashboard</NavLink>
          )}
          {user && user.role === 'FARMER' && (
            <>
              <NavLink to="/my-products" className={({isActive}) => isActive ? 'active' : ''}>My Produce</NavLink>
              <NavLink to="/crop-records" className={({isActive}) => isActive ? 'active' : ''}>Crop Records</NavLink>
              <NavLink to="/farmer-orders" className={({isActive}) => isActive ? 'active' : ''}>Orders</NavLink>
            </>
          )}
          {user && user.role === 'BUYER' && (
            <NavLink to="/my-orders" className={({isActive}) => isActive ? 'active' : ''}>My Orders</NavLink>
          )}
          {user && user.role === 'ADMIN' && (
            <NavLink to="/admin" className={({isActive}) => isActive ? 'active' : ''}>Admin</NavLink>
          )}

          {user ? (
            <>
              <span className="nav-tag">{user.role}</span>
              <button onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({isActive}) => isActive ? 'active' : ''}>Log in</NavLink>
              <NavLink to="/register" className={({isActive}) => isActive ? 'active' : ''}>Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
