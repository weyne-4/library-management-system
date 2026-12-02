import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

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
        if (!API_URL) {
          throw new Error('VITE_API_URL is not configured.');
        }

        const response = await fetch(
          `${API_URL.replace(/\/$/, '')}/books/${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('This book could not be found.');
          }
          throw new Error(`Could not load book (${response.status}).`);
        }

        setBook(await response.json());
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Could not load this book.');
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
      <p className="message-panel" role="status">
        Opening the book…
      </p>
    );
  }

  if (error) {
    return (
      <section className="message-panel error-panel" role="alert">
        <p className="eyebrow">Book details</p>
        <h1>We couldn’t find that story.</h1>
        <p>{error}</p>
        <Link className="text-link" to="/">
          Back to the collection
        </Link>
      </section>
    );
  }

  return (
    <section className="detail-page">
      <Link className="back-link" to="/">
        ← Back to the collection
      </Link>
      <article className="detail-card">
        <div className="detail-cover" aria-hidden="true">
          <span className="cover-label">
            {book.genre?.name ?? 'From the library'}
          </span>
          <span className="cover-title">{book.title}</span>
          <span className="cover-author">{book.author}</span>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{book.genre?.name ?? 'The collection'}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <div className="detail-rule" />
          <dl className="book-facts">
            <div>
              <dt>Availability</dt>
              <dd>{book.available ? 'Available to borrow' : 'Currently on loan'}</dd>
            </div>
            <div>
              <dt>Copies</dt>
              <dd>{book.totalCopies}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
          </dl>
          <p className="detail-note">
            There’s always another story waiting when you’re ready.
          </p>
        </div>
      </article>
    </section>
  );
}
