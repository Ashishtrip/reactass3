import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Heart } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="nav-brand">
          <BookOpen className="text-accent" />
          <span>BookExplorer</span>
        </Link>
        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Home
          </Link>
          <Link 
            to="/favorites" 
            className={`nav-link ${location.pathname === '/favorites' ? 'active' : ''}`}
          >
            <Heart size={18} />
            Favorites
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
