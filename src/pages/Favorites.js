import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import BookCard from '../components/BookCard';

/**
 * Favorites Component
 * Displays a list of books that the user has marked as favorites.
 * Favorites are persisted in localStorage.
 */
const Favorites = () => {
  const [favorites, setFavorites] = useState([]);

  // Load favorites from localStorage on component mount
  useEffect(() => {
    const savedFavorites = JSON.parse(localStorage.getItem('bookFavorites')) || [];
    setFavorites(savedFavorites);
  }, []);

  /**
   * Removes a book from the favorites list.
   * Updates both the local state and localStorage.
   * @param {string} bookId - The ID of the book to remove.
   */
  const handleRemoveFavorite = (bookId) => {
    const updatedFavorites = favorites.filter(book => book.id !== bookId);
    setFavorites(updatedFavorites);
    localStorage.setItem('bookFavorites', JSON.stringify(updatedFavorites));
  };

  return (
    <div className="container main-content">
      <header className="page-header">
        <h1 className="page-title">Your Favorites</h1>
        <p className="page-subtitle">A collection of books you love.</p>
      </header>

      {/* Empty State: Shown when no favorites exist */}
      {favorites.length === 0 ? (
        <div className="empty-state">
          <Heart size={48} color="var(--text-secondary)" />
          <h3>No favorites yet</h3>
          <p>Go explore some books and add them to your favorites list!</p>
        </div>
      ) : (
        /* Grid of favorited books with removal capability */
        <div className="book-grid">
          {favorites.map((book) => (
            <BookCard 
              key={book.id} 
              book={book} 
              onRemove={handleRemoveFavorite} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;

