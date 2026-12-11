import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [['/', 'Home'], ['/donate', 'Donate'], ['/find-food', 'Find Food'], ['/how-it-works', 'How It Works']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  return (
    <header className="m-nav">
      <nav className="container" onClick={(e) => e.target.closest('a') && setOpen(false)}>
        <Link to="/" className="m-logo">
          <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#17633a" /><path d="M16 25V15M16 17C9 17 7 12 7 8c6 0 9 3 9 9Zm0-2c0-5 3-8 9-8 0 5-3 8-9 8Z" fill="#cdeac0" stroke="#fff" strokeWidth="1.5" /></svg>
          WasteLess
        </Link>
        <button type="button" className="m-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
        <div className={`m-menu ${open ? 'open' : ''}`}>
          <div className="m-links">{links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'}>{l}</NavLink>)}</div>
          <div className="m-auth">
            <Link to="/find-food" aria-label="Search food" className="m-search">⌕</Link>
            {isAuthenticated ? (
              <>
                <Link className="m-btn ghost" to="/account">My account</Link>
                <button type="button" className="m-btn" onClick={logout}>Log out</button>
              </>
            ) : (
              <><Link className="m-btn ghost" to="/login">Login</Link><Link className="m-btn" to="/signup">Sign Up</Link></>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
