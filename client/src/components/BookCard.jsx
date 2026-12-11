import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const genreName = book.genre?.name || 'General';
  const copies = book.availableCopies ?? book.totalCopies ?? 0;

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div>
        <span className="badge">{genreName}</span>
        <h2 className="book-title">{book.title}</h2>
        <p className="book-author">by {book.author}</p>
      </div>

      <div className="book-meta">
        <span>{book.publishedYear ? `Published ${book.publishedYear}` : `ISBN ${book.isbn}`}</span>
        <span className="availability">
          {copies} {copies === 1 ? 'copy' : 'copies'}
        </span>
      </div>
    </Link>
  );
}