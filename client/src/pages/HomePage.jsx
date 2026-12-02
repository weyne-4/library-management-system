import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        if (!API_URL) {
          throw new Error('VITE_API_URL is not configured.');
        }

        const response = await fetch(`${API_URL.replace(/\/$/, '')}/genres`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Could not load genres (${response.status}).`);
        }

        const result = await response.json();
        if (!Array.isArray(result)) {
          throw new Error('The genres response was not in the expected format.');
        }
        setGenres(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setGenreError(error.message || 'Could not load genres.');
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">A collection for the curious</p>
        <h1>Find your next<br />favorite story.</h1>
        <p className="hero-copy">
          Take a look around. There’s always another world waiting on the shelf.
        </p>
      </section>

      <section className="collection" aria-labelledby="collection-title">
        <div className="collection-heading">
          <div>
            <p className="eyebrow">The library</p>
            <h2 id="collection-title">Browse the collection</h2>
          </div>
          <p className="collection-note">Good stories, ready to be found.</p>
        </div>

        <div className="catalog-controls">
          <SearchBar onSearch={setSearchTerm} />
          <label className="genre-filter">
            <span className="sr-only">Filter books by genre</span>
            <select
              aria-label="Filter books by genre"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {genreError && (
          <p className="inline-error" role="alert">
            Genre filter unavailable: {genreError}
          </p>
        )}

        <BookGrid searchTerm={searchTerm} genreId={genreId} />
      </section>
    </>
  );
}