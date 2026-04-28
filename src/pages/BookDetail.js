import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, ExternalLink } from 'lucide-react';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchBookDetails();
    checkIfFavorite();
  }, [id]);

  const fetchBookDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch book details');
      }
      const data = await response.json();
      setBook(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const checkIfFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('bookFavorites')) || [];
    setIsFavorite(favorites.some(fav => fav.id === id));
  };

  const toggleFavorite = () => {
    if (!book) return;

    let favorites = JSON.parse(localStorage.getItem('bookFavorites')) || [];
    
    if (isFavorite) {
      favorites = favorites.filter(fav => fav.id !== id);
    } else {
      // Store the essential book data to avoid fetching again on favorites page
      const favData = {
        id: book.id,
        volumeInfo: {
          title: book.volumeInfo.title,
          authors: book.volumeInfo.authors,
          imageLinks: book.volumeInfo.imageLinks,
        }
      };
      favorites.push(favData);
    }
    
    localStorage.setItem('bookFavorites', JSON.stringify(favorites));
    setIsFavorite(!isFavorite);
  };

  if (loading) {
    return (
      <div className="container main-content loader-container">
        <div className="spinner"></div>
        <p>Loading book details...</p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="container main-content">
        <button className="btn btn-outline mb-4" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <div className="error-message">
          <p>Oops! {error || 'Book not found'}</p>
        </div>
      </div>
    );
  }

  const { volumeInfo } = book;
  const coverUrl = volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:') || 'https://via.placeholder.com/300x450.png?text=No+Cover';
  
  // Clean description HTML
  const createMarkup = (html) => {
    return { __html: html || 'No description available.' };
  };

  return (
    <div className="container main-content">
      <button className="btn btn-outline" style={{ marginBottom: '20px' }} onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Back
      </button>
      
      <div className="detail-container">
        <div className="detail-cover">
          <img src={coverUrl} alt={`Cover of ${volumeInfo.title}`} />
        </div>
        
        <div className="detail-info">
          <h1 className="detail-title">{volumeInfo.title}</h1>
          <h2 className="detail-author">{volumeInfo.authors ? volumeInfo.authors.join(', ') : 'Unknown Author'}</h2>
          
          <div className="detail-meta glass">
            <div className="meta-item">
              <span className="meta-label">Published</span>
              <span className="meta-value">{volumeInfo.publishedDate || 'Unknown'}</span>
            </div>
            {volumeInfo.pageCount && (
              <div className="meta-item">
                <span className="meta-label">Pages</span>
                <span className="meta-value">{volumeInfo.pageCount}</span>
              </div>
            )}
            <div className="meta-item">
              <span className="meta-label">Publisher</span>
              <span className="meta-value">{volumeInfo.publisher || 'Unknown'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '30px' }}>
            <button 
              className={`btn ${isFavorite ? 'btn-danger' : 'btn-primary'}`} 
              onClick={toggleFavorite}
            >
              <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            </button>
            
            {volumeInfo.previewLink && (
              <a 
                href={volumeInfo.previewLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-outline"
              >
                Preview <ExternalLink size={18} />
              </a>
            )}
          </div>

          <h3>Description</h3>
          <div 
            className="detail-description"
            dangerouslySetInnerHTML={createMarkup(volumeInfo.description)}
          />
        </div>
      </div>
    </div>
  );
};

export default BookDetail;
