import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { mergeGuestReadingList } = useReadingList();

  const redirectTo = location.state?.from?.pathname || '/';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Login failed (${res.status})`);
      }

      const token = data.access_token || data.token || data.accessToken;
      if (!token) {
        throw new Error('No authentication token returned by server.');
      }

      localStorage.setItem('token', token);
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      const userId = data.user?.id || data.user?.sub || null;
      mergeGuestReadingList(userId);

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section style={{ maxWidth: '440px', margin: '1rem auto' }}>
      <div className="detail-card" style={{ marginTop: 0 }}>
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>Sign In</h1>
        <p style={{ margin: '0 0 1.25rem', color: 'var(--muted)' }}>
          Access your account and merge any saved guest reading list items.
        </p>

        {error && (
          <div className="state-box error" style={{ padding: '0.85rem 1rem', marginBottom: '1rem' }} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label htmlFor="login-email" className="detail-label" style={{ display: 'block' }}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="control-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="detail-label" style={{ display: 'block' }}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="control-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: '1.25rem', marginBottom: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
          Need an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </section>
  );
}