import { render, screen } from '@testing-library/react';
import App from './App';

test('renders home page title', () => {
  render(<App />);
  const titleElement = screen.getByText(/Discover Your Next Great Read/i);
  expect(titleElement).toBeInTheDocument();
});
