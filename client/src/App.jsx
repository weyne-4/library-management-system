
import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span>Readers hub</span>
        </Link>
        <span className="header-note">A neighborhood library</span>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <section className="message-panel">
                <p className="eyebrow">Page not found</p>
                <h1>That shelf is empty.</h1>
                <Link className="text-link" to="/">
                  Return to the collection
                </Link>
              </section>
            }
          />
        </Routes>
      </main>
      <footer className="site-footer">Take a book. Find a world.</footer>
    </div>
  );
}

