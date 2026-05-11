import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Favorites from './Favorites';

const mockFavorites = [
  {
    id: '1',
    volumeInfo: {
      title: 'Favorite Book 1',
      authors: ['Author 1'],
      imageLinks: { thumbnail: 'http://example.com/1.jpg' }
    }
  }
];

describe('Favorites Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders empty state when no favorites exist', () => {
    render(
      <BrowserRouter>
        <Favorites />
      </BrowserRouter>
    );

    expect(screen.getByText(/No favorites yet/i)).toBeInTheDocument();
  });

  test('renders list of favorites and allows removal', () => {
    localStorage.setItem('bookFavorites', JSON.stringify(mockFavorites));

    render(
      <BrowserRouter>
        <Favorites />
      </BrowserRouter>
    );

    expect(screen.getByText('Favorite Book 1')).toBeInTheDocument();

    const removeButton = screen.getByLabelText(/Remove from favorites/i);
    fireEvent.click(removeButton);

    expect(screen.queryByText('Favorite Book 1')).not.toBeInTheDocument();
    expect(screen.getByText(/No favorites yet/i)).toBeInTheDocument();
    
    const storedFavs = JSON.parse(localStorage.getItem('bookFavorites'));
    expect(storedFavs).toHaveLength(0);
  });
});
