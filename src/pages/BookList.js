import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import BookCard from '../components/BookCard';

const promiseCache = {};

const fallbackBooks = {
  items: [
    {
      id: "fallback-1",
      volumeInfo: {
        title: "The Great Gatsby",
        authors: ["F. Scott Fitzgerald"],
        imageLinks: { thumbnail: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=300&h=450" },
        publishedDate: "1925",
        description: "The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan."
      }
    },
    {
      id: "fallback-2",
      volumeInfo: {
        title: "1984",
        authors: ["George Orwell"],
        imageLinks: { thumbnail: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300&h=450" },
        publishedDate: "1949",
        description: "Among the seminal texts of the 20th century, Nineteen Eighty-Four is a rare work that grows more haunting as its futuristic purgatory becomes more real."
      }
    },
    {
      id: "fallback-3",
      volumeInfo: {
        title: "To Kill a Mockingbird",
        authors: ["Harper Lee"],
        imageLinks: { thumbnail: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?auto=format&fit=crop&q=80&w=300&h=450" },
        publishedDate: "1960",
        description: "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it."
      }
    },
    {
      id: "fallback-4",
      volumeInfo: {
        title: "Pride and Prejudice",
        authors: ["Jane Austen"],
        imageLinks: { thumbnail: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=300&h=450" },
        publishedDate: "1813",
        description: "Since its immediate success in 1813, Pride and Prejudice has remained one of the most popular novels in the English language."
      }
    }
  ]
};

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
      if (!promiseCache[query]) {
        promiseCache[query] = fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20`)
          .then(async (response) => {
            if (!response.ok) {
              if (response.status === 429) {
                console.warn('Rate limit hit (429). Using fallback data.');
                return fallbackBooks;
              }
              throw new Error('Failed to fetch books');
            }
            return response.json();
          });
      }
      
      const data = await promiseCache[query];
      setBooks(data.items || []);
    } catch (err) {
      setError(err.message);
      delete promiseCache[query];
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
