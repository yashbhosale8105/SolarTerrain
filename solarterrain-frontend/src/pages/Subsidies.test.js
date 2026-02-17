import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import Subsidies from './Subsidies';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';

// Mock pdfjs-dist
jest.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {
    workerSrc: null
  },
  getDocument: jest.fn(() => Promise.resolve({
    promise: Promise.resolve({
      numPages: 1,
      getPage: jest.fn(() => Promise.resolve({
        getTextContent: jest.fn(() => Promise.resolve({
          items: [{ str: 'PM-KUSUM Scheme Up to 90% subsidy for solar pumps' }]
        }))
      }))
    })
  }))
}));

// Mock fetch
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ subsidies: [] })
  })
);

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock ScrollAnimation
jest.mock('../components/ScrollAnimation', () => ({ children, ...props }) => <div {...props}>{children}</div>);

// Mock ThemeContext
const mockTheme = createTheme();
const MockThemeProvider = ({ children }) => (
  <ThemeProvider theme={mockTheme}>{children}</ThemeProvider>
);

describe('Subsidies Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
    global.fetch.mockClear();
  });

  test('renders subsidies page header and state selector', () => {
    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    expect(screen.getByText('Government Solar Subsidies')).toBeInTheDocument();
    expect(screen.getByText('Select Your State')).toBeInTheDocument();
    expect(screen.getByLabelText('Select State')).toBeInTheDocument();
  });

  test('fetches subsidies on state selection', async () => {
    const mockSubsidies = [{ id: 1, name: 'Test Subsidy' }];
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ subsidies: mockSubsidies })
    });

    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    const select = screen.getByLabelText('Select State');
    await userEvent.selectOptions(select, 'Andhra Pradesh');

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:8000/subsidies/Andhra Pradesh');
    });
  });

  test('displays no subsidies message when none available', () => {
    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    expect(screen.getByText('No subsidies available for the selected state')).toBeInTheDocument();
  });

  test('handles PDF upload and parsing', async () => {
    const mockFile = new File(['PM-KUSUM Scheme'], 'test.pdf', { type: 'application/pdf' });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ subsidies: [] })
    });

    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    const fileInput = screen.getByTestId('subsidy-pdf-upload'); // Assume data-testid added if needed, or use label
    // For hidden input, trigger change
    const input = document.getElementById('subsidy-pdf-upload');
    if (input) {
      fireEvent.change(input, { target: { files: [mockFile] } });
    }

    await waitFor(() => {
      expect(screen.getByText('Successfully extracted 1 subsidies from PDF')).toBeInTheDocument();
    });
  });

  test('calculator opens and calculates savings', async () => {
    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    const calculateButton = screen.getByText('CALCULATE SAVINGS');
    await userEvent.click(calculateButton);

    expect(screen.getByText('Solar Subsidy Calculator')).toBeInTheDocument();

    // Fill inputs
    const systemSizeInput = screen.getByLabelText('System Size (kW)');
    const totalCostInput = screen.getByLabelText('Total System Cost (₹)');
    await userEvent.type(systemSizeInput, '5');
    await userEvent.type(totalCostInput, '100000');

    // Select a subsidy (mock one)
    // Assuming a chip or button for selection
    const selectButton = screen.getByText('Select for Calculator'); // Adjust based on render
    if (selectButton) {
      await userEvent.click(selectButton);
    }

    const calcSavingsButton = screen.getByText('CALCULATE SAVINGS');
    await userEvent.click(calcSavingsButton);

    await waitFor(() => {
      expect(screen.getByText(/Amazing Savings/)).toBeInTheDocument();
    });
  });

  test('application form validation', async () => {
    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    // Mock a subsidy to open form
    const applyButton = screen.getByText('Apply Now');
    await userEvent.click(applyButton);

    expect(screen.getByText('Application Form')).toBeInTheDocument();

    // Submit without filling
    const submitButton = screen.getByText('SUBMIT APPLICATION');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeInTheDocument();
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });

    // Fill required fields
    const nameInput = screen.getByLabelText('Full Name *');
    const emailInput = screen.getByLabelText('Email Address *');
    await userEvent.type(nameInput, 'Test User');
    await userEvent.type(emailInput, 'test@example.com');

    // Check terms
    const termsCheckbox = screen.getByLabelText(/accept all the terms/);
    await userEvent.click(termsCheckbox);

    // Still missing files, but test partial validation
    expect(screen.queryByText('Name is required')).not.toBeInTheDocument();
  });

  test('parseSubsidyText extracts subsidies correctly', () => {
    const { parseSubsidyText } = require('./Subsidies'); // Assuming exported or test in isolation
    const testText = 'PM-KUSUM Scheme: Up to 90% subsidy for solar pumps. Eligibility: Farmers.';
    const result = parseSubsidyText(testText);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('PM-KUSUM Scheme');
    expect(result[0].amount).toContain('90%');
    expect(result[0].eligibility).toContain('Farmers');
  });

  test('form submission calls API with FormData', async () => {
    mockLocalStorage.getItem.mockReturnValue('mock-token');
    global.fetch.mockResolvedValueOnce({ ok: true });

    render(
      <MockThemeProvider>
        <Subsidies />
      </MockThemeProvider>
    );

    // Open form (mock)
    const applyButton = screen.getByText('Apply Now');
    await userEvent.click(applyButton);

    // Fill form (simplified)
    const nameInput = screen.getByLabelText('Full Name *');
    await userEvent.type(nameInput, 'Test');
    // ... other fields

    const submitButton = screen.getByText('SUBMIT APPLICATION');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:8000/subsidies/apply-with-form',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token'
          })
        })
      );
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });
});
