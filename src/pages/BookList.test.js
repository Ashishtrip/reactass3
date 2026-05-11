import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import BookList, { promiseCache } from './BookList';

// Mock fetch globally
global.fetch = jest.fn();

const mockBooks = {
  items: [
    {
      id: '1',
      volumeInfo: {
        title: 'Test Book 1',
        authors: ['Author 1'],
        imageLinks: { thumbnail: 'http://example.com/1.jpg' }
      }
    },
    {
      id: '2',
      volumeInfo: {
        title: 'Test Book 2',
        authors: ['Author 2'],
        imageLinks: { thumbnail: 'http://example.com/2.jpg' }
      }
    }
  ]
};

describe('BookList Component', () => {
  beforeEach(() => {
    fetch.mockClear();
    // Clear the promiseCache to ensure test isolation
    Object.keys(promiseCache).forEach(key => delete promiseCache[key]);
    
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockBooks
    });
  });



  test('renders BookList and fetches default books', async () => {
    render(
      <BrowserRouter>
        <BookList />
      </BrowserRouter>
    );

    expect(screen.getByText(/Discover Your Next Great Read/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search by title/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Test Book 1')).toBeInTheDocument();
      expect(screen.getByText('Author 1')).toBeInTheDocument();
      expect(screen.getByText('Test Book 2')).toBeInTheDocument();
    });
  });

  test('updates search results on input change (debounce)', async () => {
    jest.useFakeTimers();
    render(
      <BrowserRouter>
        <BookList />
      </BrowserRouter>
    );

    const input = screen.getByPlaceholderText(/Search by title/i);
    fireEvent.change(input, { target: { value: 'React' } });

    // Advance time by 500ms for debounce
    jest.advanceTimersByTime(500);

    // Wait for the fetch call
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(expect.stringContaining('q=React'), expect.anything());
    });
    
    jest.useRealTimers();
  });

  test('handles API errors gracefully', async () => {
    fetch.mockRejectedValueOnce(new Error('API Error'));

    render(
      <BrowserRouter>
        <BookList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Oops! API Error/i)).toBeInTheDocument();
    });
  });
});
