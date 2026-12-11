import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [selectedGenreId, setSelectedGenreId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    let active = true;

    async function loadGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`);
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setGenres(Array.isArray(data) ? data : data.items || data.data || []);
        }
      } catch {
        // Ignore genre list errors so catalog search still works
      }
    }

    loadGenres();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = useCallback((value) => {
    setSearchTerm(value);
  }, []);

  return (
    <section>
      <div className="hero">
        <h1>Explore the Library</h1>
        <p>Browse the collection, filter by genre, or search by title and author.</p>
      </div>

      <div className="controls-bar">
        <SearchBar onSearch={handleSearch} />

        <select
          className="control-select"
          aria-label="Filter by genre"
          value={selectedGenreId}
          onChange={(e) => setSelectedGenreId(e.target.value)}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          className="control-select"
          aria-label="Sort books"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="title">Sort by Title (A–Z)</option>
          <option value="author">Sort by Author (A–Z)</option>
        </select>
      </div>

      <BookGrid genreId={selectedGenreId} search={searchTerm} sortBy={sortBy} />
    </section>
  );
}