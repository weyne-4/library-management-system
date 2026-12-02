import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(searchTerm.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, onSearch]);

  return (
    <label className="search-control">
      <span className="search-icon" aria-hidden="true">
        ⌕
      </span>
      <span className="sr-only">Search title, author, or ISBN</span>
      <input
        type="search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search title, author, or ISBN"
        aria-label="Search title, author, or ISBN"
      />
    </label>
  );
}