import React from 'react';
import { useNavigate } from 'react-router-dom';

const BookCard = ({ book }) => {
  const navigate = useNavigate();
  const { volumeInfo } = book;
  
  // Fallback for missing data
  const title = volumeInfo.title || 'Unknown Title';
  const authors = volumeInfo.authors ? volumeInfo.authors.join(', ') : 'Unknown Author';
  const coverUrl = volumeInfo.imageLinks?.thumbnail || 'https://via.placeholder.com/128x192.png?text=No+Cover';

  const handleClick = () => {
    navigate(`/books/${book.id}`);
  };

  return (
    <div className="book-card glass" onClick={handleClick} role="button" tabIndex={0}>
      <div className="book-cover-container">
        <img 
          src={coverUrl} 
          alt={`Cover of ${title}`} 
          className="book-cover"
          loading="lazy"
        />
      </div>
      <div className="book-info">
        <h3 className="book-title" title={title}>{title}</h3>
        <p className="book-author">{authors}</p>
      </div>
    </div>
  );
};

export default BookCard;
