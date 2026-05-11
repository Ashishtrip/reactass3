import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import BookCard from '../components/BookCard';

// Cache to store API responses and avoid redundant network requests
export const promiseCache = {};

/**
 * Fallback data to be used when the Google Books API rate limit (429) is hit.
 * This ensures the application remains functional even under heavy load.
 */
const fallbackBooks = {
  items: [
    {
      id: "fallback-1",
      volumeInfo: {
        title: "The Great Gatsby",
        authors: ["F. Scott Fitzgerald"],
        imageLinks: { thumbnail: "https://books.google.com/books/content?id=iXn5U2IziiYC&printsec=frontcover&img=1&zoom=1&source=gbs_api" },
        publishedDate: "1925",
        description: "The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan."
      }
    },
    {
      id: "fallback-2",
      volumeInfo: {
        title: "1984",
        authors: ["George Orwell"],
        imageLinks: { thumbnail: "https://books.google.com/books/content?id=kotPYEqx7kMC&printsec=frontcover&img=1&zoom=1&source=gbs_api" },
        publishedDate: "1949",
        description: "Among the seminal texts of the 20th century, Nineteen Eighty-Four is a rare work that grows more haunting as its futuristic purgatory becomes more real."
      }
    },
    {
      id: "fallback-3",
      volumeInfo: {
        title: "To Kill a Mockingbird",
        authors: ["Harper Lee"],
        imageLinks: { thumbnail: "https://books.google.com/books/content?id=PGR2AwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api" },
        publishedDate: "1960",
        description: "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it."
      }
    },
    {
      id: "fallback-4",
      volumeInfo: {
        title: "Pride and Prejudice",
        authors: ["Jane Austen"],
        imageLinks: { thumbnail: "https://books.google.com/books/content?id=1WBuXV6-f_IC&printsec=frontcover&img=1&zoom=1&source=gbs_api" },
        publishedDate: "1813",
        description: "Since its immediate success in 1813, Pride and Prejudice has remained one of the most popular novels in the English language."
      }
    }
  ]
};

/**
 * BookList Component
 * Displays a searchable grid of books fetched from the Google Books API.
 * Features:
 * - Real-time search with debounce
 * - API request caching
 * - Fallback data on rate limiting
 * - Loading and error states
 */
const BookList = () => {
  // State for books, loading status, and error messages
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // searchQuery triggers the actual API fetch
  const [searchQuery, setSearchQuery] = useState('bestsellers');
  // inputValue tracks the search input field's content
  const [inputValue, setInputValue] = useState('');

  /**
   * Fetches books from the Google Books API based on the provided query.
   * Uses a caching mechanism to avoid redundant requests.
   */
  const fetchBooks = useCallback(async (query) => {
    if (!query) return;
    
    setLoading(true);
    setError(null);
    try {
      // Check if we have a pending or completed promise in the cache
      if (!promiseCache[query]) {
        promiseCache[query] = fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20`)
          .then(async (response) => {
            if (!response.ok) {
              // Handle rate limiting (429) and server errors (5xx) gracefully by using fallback data
              if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
                console.warn(`API issue (${response.status}). Using fallback data.`);
                return fallbackBooks;
              }
              const errorText = await response.text();
              console.error(`API Error: ${response.status} - ${errorText}`);
              throw new Error(`API Error ${response.status}: Unable to retrieve books. Please try again later.`);
            }
            return response.json();
          });
      }
      
      const data = await promiseCache[query];
      setBooks(data.items || []);
    } catch (err) {
      // Differentiate between network errors and API errors
      const message = err.message === 'Failed to fetch' 
        ? 'Network error: Please check your internet connection.' 
        : err.message;
      
      setError(message);
      // Remove failed request from cache so it can be retried
      delete promiseCache[query];
    } finally {
      setLoading(false);
    }
  }, []);

  // Effect to trigger search when searchQuery changes
  useEffect(() => {
    fetchBooks(searchQuery);
  }, [searchQuery, fetchBooks]);

  /**
   * Real-time search debounce logic
   * Triggers a new search 500ms after the user stops typing
   */
  useEffect(() => {
    if (!inputValue.trim()) {
      // Don't clear results immediately if input is empty, maybe keep last results
      // or set back to default. Let's set back to default if empty.
      const timer = setTimeout(() => {
        setSearchQuery('bestsellers');
      }, 500);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setSearchQuery(inputValue.trim());
    }, 500);

    return () => clearTimeout(timer);
  }, [inputValue]);

  /**
   * Manual search handler for the form submission
   */
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setSearchQuery(inputValue.trim());
    }
  };

  return (
    <div className="container main-content">
      <header className="page-header">
        <h1 className="page-title">Discover Your Next Great Read</h1>
        <p className="page-subtitle">Explore millions of books from the Google Books library.</p>
      </header>

      {/* Search Bar Section */}
      <form onSubmit={handleSearchSubmit} className="search-container">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          className="search-input"
          placeholder="Search by title, author, or keyword..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          aria-label="Search books"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {/* UI State Feedback (Loading, Error, Empty) */}
      {loading && (
        <div className="loader-container">
          <div className="spinner"></div>
          <p>Loading books...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <p>Oops! {error}</p>
          <button 
            className="btn btn-outline" 
            style={{ marginTop: '16px', borderColor: 'currentColor' }}
            onClick={() => fetchBooks(searchQuery)}
          >
            Retry Connection
          </button>
        </div>
      )}

      {!loading && !error && books.length === 0 && (
        <div className="empty-state">
          <h3>No books found</h3>
          <p>Try adjusting your search terms.</p>
        </div>
      )}

      {/* Book Results Grid */}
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

