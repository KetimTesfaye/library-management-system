import { useEffect, useState } from 'react';

export default function SearchBar({ initialValue = '', onSearch, delay = 350 }) {
  const [query, setQuery] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, delay);

    return () => clearTimeout(timer);
  }, [query, delay, onSearch]);

  return (
    <div className="search-wrapper">
      <input
        type="search"
        className="control-input"
        placeholder="Search by title or author..."
        aria-label="Search books by title or author"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {query && (
        <button
          type="button"
          className="clear-btn"
          aria-label="Clear search"
          onClick={() => setQuery('')}
        >
          Clear
        </button>
      )}
    </div>
  );
}