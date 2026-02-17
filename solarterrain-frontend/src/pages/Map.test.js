import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MapPage from './Map';

global.fetch = jest.fn();

const mockFeaturesResponse = {
  Solar_Irradiance_kWh_m2: 5.5,
  Average_Temperature_C: 28,
  Annual_Rainfall_mm: 2500,
  Wind_Speed_m_s: 3.5,
  Air_Quality_Index: 150,
  Elevation_m: 15,
  Slope_Degrees: 3,
  Aspect_Degrees: 190,
  Proximity_to_Grid_km: 0.6,
  Infrastructure_Score: 80,
  Population_Density_km2: 20000,
  GDP_per_Capita_Rs: 460000,
  Energy_Consumption_kWh: 1850,
  Cloud_Cover_Percentage: 40,
  ROI_Score: 75,
  Land_Use_Type: 'Urban',
  Government_Incentives: 'High',
  Air_Pollution_Level: 'High',
  Maintenance_Accessibility: 'Good'
};

const mockPredictionResponse = {
  score: 85,
  class: 'Good',
  confidence: 0.9
};

describe('MapPage Prediction Flow', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  test('fetches features and prediction on Get Prediction click and displays result', async () => {
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockFeaturesResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockPredictionResponse,
      });

    render(<MapPage />);

    // Select state
    const stateSelect = screen.getByLabelText(/State/i);
    fireEvent.mouseDown(stateSelect);
    const stateOption = await screen.findByText('Tamil Nadu');
    fireEvent.click(stateOption);

    // Select city
    const citySelect = screen.getByLabelText(/City/i);
    fireEvent.mouseDown(citySelect);
    const cityOption = await screen.findByText('Erode');
    fireEvent.click(cityOption);

    // Click Get Prediction button
    const getPredictionButton = screen.getByRole('button', { name: /Get Prediction/i });
    fireEvent.click(getPredictionButton);

    // Wait for prediction result to appear
    await waitFor(() => {
      expect(screen.getByText(/Prediction Result/i)).toBeInTheDocument();
      expect(screen.getByText(/Score:/i)).toHaveTextContent('Score: 85');
      expect(screen.getByText(/Good/i)).toBeInTheDocument();
    });

    // Ensure fetch was called twice: features and prediction
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/features_by_location?state=Tamil%20Nadu&city=Erode'),
      expect.any(Object)
    );
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/predict'),
      expect.objectContaining({
        method: 'POST',
      })
    );
  });
});
