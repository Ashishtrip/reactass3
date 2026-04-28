import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import BookCard from '../components/BookCard';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('bestsellers'); // default query
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    fetchBooks(searchQuery);
  }, [searchQuery]);

  const fetchBooks = async (query) => {
    if (!query) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20`);
      if (!response.ok) {
        throw new Error('Failed to fetch books');
      }
      const data = await response.json();
      setBooks(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setSearchQuery(inputValue.trim());
    }
  };

  return (
    <div className="container main-content">
      <div className="page-header">
        <h1 className="page-title">Discover Your Next Great Read</h1>
        <p className="page-subtitle">Explore millions of books from the Google Books library.</p>
      </div>

      <form onSubmit={handleSearch} className="search-container">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          className="search-input"
          placeholder="Search by title, author, or keyword..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {loading && (
        <div className="loader-container">
          <div className="spinner"></div>
          <p>Loading books...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <p>Oops! {error}</p>
        </div>
      )}

      {!loading && !error && books.length === 0 && (
        <div className="empty-state">
          <h3>No books found</h3>
          <p>Try adjusting your search terms.</p>
        </div>
      )}

      {!loading && !error && books.length > 0 && (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BookList;
