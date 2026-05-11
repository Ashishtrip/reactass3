import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BookDetail, { detailPromiseCache } from './BookDetail';

// Mock fetch globally
global.fetch = jest.fn();

const mockBook = {
  id: '123',
  volumeInfo: {
    title: 'Detailed Book Title',
    authors: ['Famous Author'],
    publishedDate: '2023',
    description: 'This is a <b>detailed</b> description.',
    pageCount: 350,
    publisher: 'Big Publishing',
    imageLinks: { thumbnail: 'http://example.com/cover.jpg' },
    previewLink: 'http://example.com/preview'
  }
};

describe('BookDetail Component', () => {
  beforeEach(() => {
    fetch.mockClear();
    localStorage.clear();
    // Clear the detailPromiseCache to ensure test isolation
    Object.keys(detailPromiseCache).forEach(key => delete detailPromiseCache[key]);
    
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockBook
    });
  });


  test('renders book details correctly', async () => {
    render(
      <MemoryRouter initialEntries={['/books/123']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading book details.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Detailed Book Title')).toBeInTheDocument();
      expect(screen.getByText('Famous Author')).toBeInTheDocument();
      expect(screen.getByText('2023')).toBeInTheDocument();
      expect(screen.getByText('Big Publishing')).toBeInTheDocument();
    });
  });

  test('toggles favorite status', async () => {
    render(
      <MemoryRouter initialEntries={['/books/123']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Add to Favorites')).toBeInTheDocument();
    });

    const favButton = screen.getByRole('button', { name: /Add to favorites/i });
    fireEvent.click(favButton);

    expect(screen.getByText('Remove from Favorites')).toBeInTheDocument();
    
    const storedFavs = JSON.parse(localStorage.getItem('bookFavorites'));
    expect(storedFavs).toHaveLength(1);
    expect(storedFavs[0].id).toBe('123');

    fireEvent.click(favButton);
    expect(screen.getByText('Add to Favorites')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('bookFavorites'))).toHaveLength(0);
  });
});
