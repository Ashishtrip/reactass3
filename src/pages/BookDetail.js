import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, ExternalLink } from 'lucide-react';

const detailPromiseCache = {};

const fallbackBooksDetail = {
  "fallback-1": {
    id: "fallback-1",
    volumeInfo: {
      title: "The Great Gatsby",
      authors: ["F. Scott Fitzgerald"],
      imageLinks: { thumbnail: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=300&h=450" },
      publishedDate: "1925",
      description: "The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan, of lavish parties on Long Island at a time when The New York Times noted 'gin was the national drink and sex the national obsession,' it is an exquisitely crafted tale of America in the 1920s.",
      pageCount: 208,
      publisher: "Scribner"
    }
  },
  "fallback-2": {
    id: "fallback-2",
    volumeInfo: {
      title: "1984",
      authors: ["George Orwell"],
      imageLinks: { thumbnail: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300&h=450" },
      publishedDate: "1949",
      description: "Among the seminal texts of the 20th century, Nineteen Eighty-Four is a rare work that grows more haunting as its futuristic purgatory becomes more real.",
      pageCount: 328,
      publisher: "Secker & Warburg"
    }
  },
  "fallback-3": {
    id: "fallback-3",
    volumeInfo: {
      title: "To Kill a Mockingbird",
      authors: ["Harper Lee"],
      imageLinks: { thumbnail: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?auto=format&fit=crop&q=80&w=300&h=450" },
      publishedDate: "1960",
      description: "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it. 'To Kill A Mockingbird' became both an instant bestseller and a critical success when it was first published in 1960.",
      pageCount: 281,
      publisher: "J. B. Lippincott & Co."
    }
  },
  "fallback-4": {
    id: "fallback-4",
    volumeInfo: {
      title: "Pride and Prejudice",
      authors: ["Jane Austen"],
      imageLinks: { thumbnail: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=300&h=450" },
      publishedDate: "1813",
      description: "Since its immediate success in 1813, Pride and Prejudice has remained one of the most popular novels in the English language. Jane Austen called this brilliant work 'her own darling child' and its vivacious heroine, Elizabeth Bennet, 'as delightful a creature as ever appeared in print.'",
      pageCount: 432,
      publisher: "T. Egerton, Whitehall"
    }
  }
};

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
      if (!detailPromiseCache[id]) {
        detailPromiseCache[id] = fetch(`https://www.googleapis.com/books/v1/volumes/${id}`)
          .then(async (response) => {
            if (!response.ok) {
              if (response.status === 429) {
                console.warn('Rate limit hit (429). Checking fallback data.');
                if (fallbackBooksDetail[id]) {
                  return fallbackBooksDetail[id];
                }
                throw new Error('Too many requests. Please try again later.');
              }
              throw new Error('Failed to fetch book details');
            }
            return response.json();
          });
      }
      const data = await detailPromiseCache[id];
      setBook(data);
    } catch (err) {
      setError(err.message);
      delete detailPromiseCache[id];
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
