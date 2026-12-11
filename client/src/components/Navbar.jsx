import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { count, clearList } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    clearList();
    navigate('/login');
  }

  return (
    <header className="app-header">
      <div className="header-inner" style={{ gap: '1rem', flexWrap: 'wrap' }}>
        <Link to="/" className="brand">
          Library Catalog
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/">Catalog</Link>
          <Link to="/book-space">Book Space</Link>
          <span className="badge" style={{ marginBottom: 0 }}>
            Reading List: {count}
          </span>
          {token ? (
            <button type="button" className="btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}