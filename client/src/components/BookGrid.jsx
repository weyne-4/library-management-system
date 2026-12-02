import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookGrid({ searchTerm, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hasActiveFilter = Boolean(searchTerm.trim() || genreId);

  useEffect(() => {
    if (!hasActiveFilter) {
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams();
    const trimmedSearch = searchTerm.trim();

    if (trimmedSearch) {
      params.set('search', trimmedSearch);
    }
    if (genreId) {
      params.set('genreId', genreId);
    }
    params.set('limit', '100');

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        if (!API_URL) {
          throw new Error('VITE_API_URL is not configured.');
        }

        const response = await fetch(
          `${API_URL.replace(/\/$/, '')}/books?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Could not load books (${response.status}).`);
        }

        const result = await response.json();
        if (!Array.isArray(result.data)) {
          throw new Error('The books response was not in the expected format.');
        }
        setBooks(result.data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message || 'Could not load books.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, hasActiveFilter, searchTerm]);

  if (!hasActiveFilter) {
    return (
      <div className="message-panel empty-panel">
        <p className="eyebrow">The shelves are waiting</p>
        <h3>Search for a book or choose a genre to begin.</h3>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="message-panel" role="status">
        Finding books for you…
      </p>
    );
  }

  if (error) {
    return (
      <div className="message-panel error-panel" role="alert">
        <p className="eyebrow">A little hiccup</p>
        <h3>We couldn’t reach the shelves.</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="message-panel empty-panel">
        <p className="eyebrow">Nothing on this shelf just yet</p>
        <h3>Try another search or genre.</h3>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}