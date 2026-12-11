import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (res.status === 404) {
          throw new Error('Book not found.');
        }
        if (!res.ok) {
          throw new Error(`Failed to load book details (${res.status})`);
        }

        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div>
        <Link to="/" className="btn">
          &larr; Back to Catalog
        </Link>
        <div className="detail-card" aria-busy="true">
          <div className="skeleton skeleton-badge" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-footer" />
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div>
        <Link to="/" className="btn">
          &larr; Back to Catalog
        </Link>
        <div className="state-box error" style={{ marginTop: '1.25rem' }} role="alert">
          <h3>Could not display book</h3>
          <p>{error || 'Book not found.'}</p>
          <Link to="/" className="btn btn-primary">
            Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const available = book.availableCopies ?? book.totalCopies ?? 0;

  return (
    <div>
      <Link to="/" className="btn">
        &larr; Back to Catalog
      </Link>

      <article className="detail-card">
        <span className="badge">{book.genre?.name || 'General'}</span>
        <h1 style={{ margin: '0.25rem 0 0.35rem', fontSize: '1.85rem' }}>{book.title}</h1>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '1.05rem' }}>
          by {book.author}
        </p>

        {book.description && (
          <p style={{ marginTop: '1.25rem', lineHeight: 1.65 }}>{book.description}</p>
        )}

        <div className="detail-grid">
          <div>
            <div className="detail-label">ISBN</div>
            <div className="detail-value">{book.isbn || 'N/A'}</div>
          </div>
          <div>
            <div className="detail-label">Published Year</div>
            <div className="detail-value">{book.publishedYear || 'N/A'}</div>
          </div>
          <div>
            <div className="detail-label">Total Copies</div>
            <div className="detail-value">{book.totalCopies ?? 0}</div>
          </div>
          <div>
            <div className="detail-label">Available Copies</div>
            <div className="detail-value">{available}</div>
          </div>
          {book.genre?.description && (
            <div>
              <div className="detail-label">Genre Notes</div>
              <div className="detail-value">{book.genre.description}</div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}