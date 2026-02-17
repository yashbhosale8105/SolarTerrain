import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProviderWrapper } from '../contexts/ThemeContext';
import Dashboard from './Dashboard';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock fetch
global.fetch = jest.fn();

beforeEach(() => {
  // Mock localStorage to return a token
  localStorageMock.getItem.mockReturnValue('mock-token');
  
  // Mock fetch to return empty predictions
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ predictions: [] }),
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

test('renders dashboard', async () => {
  render(
    <ThemeProviderWrapper>
      <Router>
        <Dashboard />
      </Router>
    </ThemeProviderWrapper>
  );
  
  // Wait for the loading to complete with a longer timeout
  await waitFor(() => {
    const linkElement = screen.getByText(/Solar Dashboard/i);
    expect(linkElement).toBeInTheDocument();
  }, { timeout: 10000 });
});
