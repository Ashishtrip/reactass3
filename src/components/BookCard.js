import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';

/**
 * BookCard Component
 * Displays a summary of a book in a grid format.
 * @param {Object} book - The book data object.
 * @param {Function} onRemove - Optional callback to remove the book (used in Favorites page).
 */
const BookCard = ({ book, onRemove }) => {
  const navigate = useNavigate();
  const { volumeInfo } = book;
  
  // Fallback for missing data to ensure UI consistency
  const title = volumeInfo.title || 'Unknown Title';
  const authors = volumeInfo.authors ? volumeInfo.authors.join(', ') : 'Unknown Author';
  const coverUrl = volumeInfo.imageLinks?.thumbnail || 'https://via.placeholder.com/128x192.png?text=No+Cover';

  /**
   * Navigates to the book detail page.
   */
  const handleClick = () => {
    navigate(`/books/${book.id}`);
  };

  /**
   * Handles keyboard interaction for accessibility (Enter or Space to click).
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  /**
   * Handles removal of the book from favorites.
   * Stops event propagation to prevent triggering the card's click event.
   */
  const handleRemove = (e) => {
    e.stopPropagation();
    if (onRemove) {
      onRemove(book.id);
    }
  };

  return (
    <div 
      className="book-card glass" 
      onClick={handleClick} 
      onKeyDown={handleKeyDown}
      role="button" 
      tabIndex={0}
      aria-label={`View details for ${title} by ${authors}`}
    >
      <div className="book-cover-container">
        <img 
          src={coverUrl} 
          alt={`Cover of ${title}`} 
          className="book-cover"
          loading="lazy"
        />
        {/* Remove button overlay - only shown if onRemove is provided */}
        {onRemove && (
          <button 
            className="remove-fav-btn" 
            onClick={handleRemove}
            title="Remove from favorites"
            aria-label="Remove from favorites"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
      <div className="book-info">
        <h3 className="book-title" title={title}>{title}</h3>
        <p className="book-author">{authors}</p>
      </div>
    </div>
  );
};

export default BookCard;

