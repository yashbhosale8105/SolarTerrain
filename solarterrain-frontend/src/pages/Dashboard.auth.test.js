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

describe('Dashboard Authentication', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('redirects to login when no token is present', async () => {
    // Mock no token
    localStorageMock.getItem.mockReturnValue(null);
    
    // Mock navigate function
    const mockNavigate = jest.fn();
    jest.mock('react-router-dom', () => ({
      ...jest.requireActual('react-router-dom'),
      useNavigate: () => mockNavigate,
    }));

    render(
      <ThemeProviderWrapper>
        <Router>
          <Dashboard />
        </Router>
      </ThemeProviderWrapper>
    );

    // Check that navigate was called with /login
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    }, { timeout: 1000 });
  });

  test('shows error message when authentication fails', async () => {
    // Mock token
    localStorageMock.getItem.mockReturnValue('invalid-token');
    
    // Mock fetch to return 401 error
    fetch.mockResolvedValue({
      ok: false,
      status: 401,
    });

    render(
      <ThemeProviderWrapper>
        <Router>
          <Dashboard />
        </Router>
      </ThemeProviderWrapper>
    );

    // Check that error message is shown
    await waitFor(() => {
      const errorElement = screen.getByText(/Authentication failed/i);
      expect(errorElement).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  test('shows network error message when fetch fails', async () => {
    // Mock token
    localStorageMock.getItem.mockReturnValue('valid-token');
    
    // Mock fetch to throw error
    fetch.mockRejectedValue(new Error('Network error'));

    render(
      <ThemeProviderWrapper>
        <Router>
          <Dashboard />
        </Router>
      </ThemeProviderWrapper>
    );

    // Check that network error message is shown
    await waitFor(() => {
      const errorElement = screen.getByText(/Network error/i);
      expect(errorElement).toBeInTheDocument();
    }, { timeout: 5000 });
  });
});
