import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import BookCard from '../components/BookCard';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const savedFavorites = JSON.parse(localStorage.getItem('bookFavorites')) || [];
    setFavorites(savedFavorites);
  }, []);

  return (
    <div className="container main-content">
      <div className="page-header">
        <h1 className="page-title">Your Favorites</h1>
        <p className="page-subtitle">A collection of books you love.</p>
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <Heart size={48} color="var(--text-secondary)" />
          <h3>No favorites yet</h3>
          <p>Go explore some books and add them to your favorites list!</p>
        </div>
      ) : (
        <div className="book-grid">
          {favorites.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
