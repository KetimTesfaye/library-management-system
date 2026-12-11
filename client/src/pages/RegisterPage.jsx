import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { mergeGuestReadingList } = useReadingList();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Registration failed (${res.status})`);
      }

      const token = data.access_token || data.token || data.accessToken;
      if (token) {
        localStorage.setItem('token', token);
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        mergeGuestReadingList(data.user?.id || data.user?.sub || null);
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section style={{ maxWidth: '440px', margin: '1rem auto' }}>
      <div className="detail-card" style={{ marginTop: 0 }}>
        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>Create Account</h1>
        <p style={{ margin: '0 0 1.25rem', color: 'var(--muted)' }}>
          Register to borrow books and reserve library spaces.
        </p>

        {error && (
          <div className="state-box error" style={{ padding: '0.85rem 1rem', marginBottom: '1rem' }} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label htmlFor="register-name" className="detail-label" style={{ display: 'block' }}>
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              className="control-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="register-email" className="detail-label" style={{ display: 'block' }}>
              Email
            </label>
            <input
              id="register-email"
              type="email"
              className="control-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="detail-label" style={{ display: 'block' }}>
              Password
            </label>
            <input
              id="register-password"
              type="password"
              className="control-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={{ marginTop: '1.25rem', marginBottom: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </section>
  );
}