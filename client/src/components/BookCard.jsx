import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <Link
        className="book-cover"
        to={`/books/${book.id}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <span className="cover-label">{book.genre?.name ?? 'From the library'}</span>
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{book.author}</span>
      </Link>
      <div className="book-card-info">
        <div>
          <h3>
            <Link to={`/books/${book.id}`}>{book.title}</Link>
          </h3>
          <p>{book.author}</p>
        </div>
        <span
          className={`availability ${book.available ? 'available' : ''}`}
        >
          {book.available ? 'Available' : 'On loan'}
        </span>
      </div>
    </article>
  );
}