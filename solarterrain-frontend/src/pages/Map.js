import React, { useRef, useEffect, useState } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Paper, 
  TextField, 
  Alert, 
  MenuItem, 
  Select, 
  FormControl, 
  InputLabel,
  Card,
  CardContent,
  Container,
  Grid,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  LocationOn as LocationIcon,
  Assessment as AssessmentIcon,
  Download as DownloadIcon
} from '@mui/icons-material';

import { useTheme } from '../contexts/ThemeContext';
import ScrollAnimation from '../components/ScrollAnimation';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { indiaStatesCities } from '../data/indiaStatesCities';
import { useNavigate } from 'react-router-dom';  // Added import for navigate


// Fix for default marker icon in React/Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// India bounds
const indiaBounds = [
  [6.5, 68.0],   // Southwest
  [37.1, 97.5]  // Northeast
];

// State center coordinates for markers (approximate)
const stateCenters = {
  "Andhra Pradesh": [15.9129, 79.74],
  "Arunachal Pradesh": [28.218, 94.7278],
  "Assam": [26.2006, 92.9376],
  "Bihar": [25.0961, 85.3131],
  "Chhattisgarh": [21.2787, 81.8661],
  "Goa": [15.2993, 74.124],
  "Gujarat": [22.2587, 71.1924],
  "Haryana": [29.0588, 76.0856],
  "Himachal Pradesh": [31.1048, 77.1734],
  "Jharkhand": [23.6102, 85.2799],
  "Karnataka": [15.3173, 75.7139],
  "Kerala": [10.8505, 76.2711],
  "Madhya Pradesh": [22.9734, 78.6569],
  "Maharashtra": [19.7515, 75.7139],
  "Manipur": [24.6637, 93.9063],
  "Meghalaya": [25.467, 91.3662],
  "Mizoram": [23.1645, 92.9376],
  "Nagaland": [26.1584, 94.5624],
  "Odisha": [20.9517, 85.0985],
  "Punjab": [31.1471, 75.3412],
  "Rajasthan": [27.0238, 74.2179],
  "Sikkim": [27.533, 88.5122],
  "Tamil Nadu": [11.1271, 78.6569],
  "Telangana": [18.1124, 79.0193],
  "Tripura": [23.9408, 91.9882],
  "Uttar Pradesh": [26.8467, 80.9462],
  "Uttarakhand": [30.0668, 79.0193],
  "West Bengal": [22.9868, 87.855],
  "Andaman and Nicobar Islands": [11.7401, 92.6586],
  "Chandigarh": [30.7333, 76.7794],
  "Dadra and Nagar Haveli and Daman and Diu": [20.1809, 73.0169],
  "Delhi": [28.7041, 77.1025],
  "Jammu and Kashmir": [33.7782, 76.5762],
  "Ladakh": [34.1526, 77.5771],
  "Lakshadweep": [10.5667, 72.6417],
  "Puducherry": [11.9416, 79.8083]
};


async function reverseGeocode(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
  const res = await fetch(url);
  const data = await res.json();
  const state = data.address.state || data.address.state_district || '';
  const city = data.address.city || data.address.town || data.address.village || data.address.hamlet || '';
  return { state, city };
}

export default function MapPage() {
  const mapRef = useRef(null);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedLatLng, setSelectedLatLng] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [marker, setMarker] = useState(null);
  const [stateMarkers, setStateMarkers] = useState([]);

  const { darkMode } = useTheme();
  const navigate = useNavigate();  // Added navigate hook

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('solar-map', {
        maxBounds: indiaBounds,
        maxBoundsViscosity: 1.0,
        minZoom: 5,
        maxZoom: 13
      }).setView([22.5937, 78.9629], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);

      // Track all state markers
      const markers = [];
      Object.entries(stateCenters).forEach(([stateName, coords]) => {
        const stateMarker = L.marker(coords)
          .bindPopup(`<b>${stateName}</b><br>Click to select this state`)
          .addTo(mapRef.current);
        markers.push(stateMarker);
        stateMarker.on('click', () => {
          // Remove all state markers first
          removeAllStateMarkers();
          // Remove any existing user marker
          if (marker) mapRef.current.removeLayer(marker);
          setMarker(null);
          setSelectedState(stateName);
          setSelectedCity('');
          setSelectedLatLng(null);
          setPrediction(null);
          setError('');
          mapRef.current.setView(coords, 7); // Zoom to state
          
          // Allow clicking on the map to place city pin
          mapRef.current.once('click', async function(e) {
            const { lat, lng } = e.latlng;
            // Remove any existing user marker
            if (marker) mapRef.current.removeLayer(marker);
            setMarker(null);
            setSelectedLatLng({ lat, lng });
            setPrediction(null);
            setError('');
            const newMarker = L.marker([lat, lng]).addTo(mapRef.current);
            setMarker(newMarker);

            // Reverse geocode to get city name
            try {
              const { state, city } = await reverseGeocode(lat, lng);
              if (state === stateName && indiaStatesCities[state] && indiaStatesCities[state].includes(city)) {
                setSelectedCity(city);
              } else {
                setSelectedCity('');
              }
            } catch {
              setSelectedCity('');
            }
          });
        });
      });
      setStateMarkers(markers);
    }
  }, [marker]);

  // After prediction, only show pin if class is Excellent or Good
  useEffect(() => {
    if (prediction && marker) {
      if (prediction.class !== 'Excellent' && prediction.class !== 'Good') {
        if (mapRef.current && marker) {
          mapRef.current.removeLayer(marker);
          setMarker(null);
        }
      }
    }
  }, [prediction]);

  const handleStateChange = (e) => {
    setSelectedState(e.target.value);
    setSelectedCity('');
    setSelectedLatLng(null);
    setPrediction(null);
    setError('');
  };

  const handleCityChange = (e) => {
    setSelectedCity(e.target.value);
    setPrediction(null);
    setError('');
  };

  const validateCity = () => {
    if (!selectedState) {
      setError('Please select a state first');
      return false;
    }
    if (!selectedCity) {
      setError('Please select a city');
      return false;
    }
    const cities = indiaStatesCities[selectedState] || [];
    if (!cities.includes(selectedCity)) {
      setError(`City not found in ${selectedState}. Available cities: ${cities.join(', ')}`);
      return false;
    }
    return true;
  };

  const handlePrediction = async () => {
    console.log('handlePrediction called');
    setError('');
    setPrediction(null);

    if (!selectedState || !selectedCity) {
      setError('Please select a state and city or click on the map.');
      console.log('Validation failed: state or city not selected');
      return;
    }

    setLoading(true);

    try {
      // Fetch features by location
      console.log(`Fetching features for state=${selectedState}, city=${selectedCity}`);
      const featuresRes = await fetch(`http://localhost:8000/features_by_location?state=${encodeURIComponent(selectedState)}&city=${encodeURIComponent(selectedCity)}`);
      if (!featuresRes.ok) {
        throw new Error('Failed to fetch features for the selected location.');
      }
      const features = await featuresRes.json();
      console.log('Features fetched:', features);

      // Prepare prediction request body
      const locationString = (selectedCity && selectedState) ? `${selectedCity}, ${selectedState}` : 'Unknown Location';
      const predictionRequest = {
        state: selectedState,
        city: selectedCity,
        location: locationString,
        ...features
      };

      // Get auth token
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Authentication required. Please log in.');
        return;
      }

      // Fetch prediction
      console.log('Sending prediction request:', predictionRequest);
      const predictionRes = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(predictionRequest)
      });

      if (!predictionRes.ok) {
        const errorText = await predictionRes.text();
        throw new Error(`Prediction failed: ${errorText}`);
      }

      const predictionData = await predictionRes.json();
      setPrediction(predictionData);
      console.log('Prediction received:', predictionData);

      // After receiving prediction, fetch updated predictions list from backend
      // Dispatch event to update Dashboard and Analytics
      window.dispatchEvent(new CustomEvent('updateReportHistory', {
        detail: {
          ...predictionData,
          location: `${selectedCity}, ${selectedState}`,
          date: new Date().toISOString()
        }
      }));

      // Navigate to Prediction page with prediction data and location
      navigate('/prediction', { state: { prediction: predictionData, location: { state: selectedState, city: selectedCity } } });

    } catch (err) {
      setError(err.message || 'An error occurred while fetching prediction.');
      console.error('Error in handlePrediction:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!prediction) return;
    const content = `
Solar Suitability Report
=======================

Location: ${selectedCity}, ${selectedState}
Date: ${new Date().toLocaleDateString()}

Prediction Results:
- Suitability Score: ${prediction.score}
- Class: ${prediction.class}

Energy Forecast (Next 5 Years):
- Year 1: ${prediction.score * 0.8} kWh
- Year 2: ${prediction.score * 0.85} kWh
- Year 3: ${prediction.score * 0.9} kWh
- Year 4: ${prediction.score * 0.95} kWh
- Year 5: ${prediction.score} kWh

Recommendation: ${prediction.class === 'Good' ? 'Highly recommended for solar installation' : 
                 prediction.class === 'Average' ? 'Consider with proper planning' : 'Not recommended'}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar_report_${selectedCity}_${selectedState}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetMap = () => {
    // Remove current marker
    if (marker && mapRef.current) {
      mapRef.current.removeLayer(marker);
      setMarker(null);
    }
    
    // Clear selections
    setSelectedState('');
    setSelectedCity('');
    setSelectedLatLng(null);
    setPrediction(null);
    setError('');
    
    // Reset map view
    mapRef.current.setView([22.5937, 78.9629], 5);
    
    // Re-add all state markers
    stateMarkers.forEach(marker => {
      if (mapRef.current && !mapRef.current.hasLayer(marker)) {
        mapRef.current.addLayer(marker);
      }
    });
  };

  // Function to remove all state markers
  const removeAllStateMarkers = () => {
    stateMarkers.forEach(m => {
      if (mapRef.current && mapRef.current.hasLayer(m)) {
        mapRef.current.removeLayer(m);
      }
    });
  };

  const stateList = indiaStatesCities ? Object.keys(indiaStatesCities) : [];
  const cityList = selectedState && indiaStatesCities && indiaStatesCities[selectedState] ? indiaStatesCities[selectedState] : [];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header Section */}
      <ScrollAnimation direction="up" delay={0.2}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 700,
              mb: 2,
              background: 'linear-gradient(45deg, #FFD600, #2196F3)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Solar Suitability Map
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: 'text.secondary',
              mb: 3,
              maxWidth: 600,
              mx: 'auto'
            }}
          >
            Click on a state marker to zoom in, then click on a city within that state to place a pin and get a prediction.
          </Typography>
          
          {/* Reset Button */}
          <Tooltip title="Reset map to default view">
            <IconButton
              onClick={resetMap}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark'
                }
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </ScrollAnimation>

      {/* Map Container */}
      <ScrollAnimation direction="scale" delay={0.3}>
        <Card sx={{ 
          mb: 4, 
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: 3
        }}>
          <div 
            id="solar-map" 
            style={{ 
              width: '100%', 
              height: 600, 
              borderRadius: 12
            }}
          />
        </Card>
      </ScrollAnimation>

      {/* Controls Section */}
      <ScrollAnimation direction="up" delay={0.4}>
        <Card sx={{ 
          mb: 4,
          borderRadius: 3,
          boxShadow: 2,
          background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)'
        }}>
          <CardContent sx={{ p: 4 }}>
            <Grid container justifyContent="center" spacing={4} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel sx={{ 
                    color: darkMode ? '#ffffff' : '#666666',
                    '&.Mui-focused': {
                      color: '#FFD600'
                    }
                  }}>
                    State
                  </InputLabel>
                  <Select
                    value={selectedState}
                    label="State"
                    onChange={handleStateChange}
                    sx={{
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: darkMode ? '#555555' : '#cccccc',
                        borderWidth: 2
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#FFD600'
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#FFD600',
                        borderWidth: 2
                      },
                      '& .MuiSelect-icon': {
                        color: darkMode ? '#ffffff' : '#666666'
                      },
                      backgroundColor: darkMode ? '#1a1a1a' : '#ffffff',
                      color: darkMode ? '#ffffff' : '#000000',
                      '& .MuiSelect-select': {
                        color: darkMode ? '#ffffff' : '#000000',
                        padding: '16px 20px',
                        fontSize: '1rem'
                      },
                      '& .MuiOutlinedInput-root': {
                        height: 60,
                        borderRadius: 2
                      }
                    }}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          backgroundColor: darkMode ? '#2d2d2d' : '#ffffff',
                          '& .MuiMenuItem-root': {
                            color: darkMode ? '#ffffff' : '#000000',
                            padding: '12px 20px',
                            fontSize: '1rem',
                            '&:hover': {
                              backgroundColor: darkMode ? '#3d3d3d' : '#f5f5f5'
                            },
                            '&.Mui-selected': {
                              backgroundColor: darkMode ? '#FFD600' : '#FFD600',
                              color: darkMode ? '#000000' : '#000000',
                              '&:hover': {
                                backgroundColor: darkMode ? '#FFC000' : '#FFC000'
                              }
                            }
                          }
                        }
                      }
                    }}
                  >
                    {stateList.map(state => (
                      <MenuItem key={state} value={state}>{state}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth disabled={!selectedState}>
                  <InputLabel sx={{ 
                    color: darkMode ? '#ffffff' : '#666666',
                    '&.Mui-focused': {
                      color: '#FFD600'
                    },
                    '&.Mui-disabled': {
                      color: darkMode ? '#666666' : '#999999'
                    }
                  }}>
                    City
                  </InputLabel>
                  <Select
                    value={selectedCity}
                    label="City"
                    onChange={handleCityChange}
                    sx={{
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: darkMode ? '#555555' : '#cccccc',
                        borderWidth: 2
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: selectedState ? '#FFD600' : (darkMode ? '#555555' : '#cccccc')
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#FFD600',
                        borderWidth: 2
                      },
                      '& .MuiSelect-icon': {
                        color: darkMode ? '#ffffff' : '#666666'
                      },
                      backgroundColor: darkMode ? '#1a1a1a' : '#ffffff',
                      color: darkMode ? '#ffffff' : '#000000',
                      '& .MuiSelect-select': {
                        color: darkMode ? '#ffffff' : '#000000',
                        padding: '16px 20px',
                        fontSize: '1rem'
                      },
                      '& .MuiOutlinedInput-root': {
                        height: 60,
                        borderRadius: 2
                      },
                      '&.Mui-disabled': {
                        backgroundColor: darkMode ? '#1a1a1a' : '#f5f5f5',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: darkMode ? '#333333' : '#e0e0e0'
                        }
                      }
                    }}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          backgroundColor: darkMode ? '#2d2d2d' : '#ffffff',
                          '& .MuiMenuItem-root': {
                            color: darkMode ? '#ffffff' : '#000000',
                            padding: '12px 20px',
                            fontSize: '1rem',
                            '&:hover': {
                              backgroundColor: darkMode ? '#3d3d3d' : '#f5f5f5'
                            },
                            '&.Mui-selected': {
                              backgroundColor: darkMode ? '#FFD600' : '#FFD600',
                              color: darkMode ? '#000000' : '#000000',
                              '&:hover': {
                                backgroundColor: darkMode ? '#FFC000' : '#FFC000'
                              }
                            }
                          }
                        }
                      }
                    }}
                  >
                    {cityList.map(city => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={12} md={4}>
                <Button 
                  variant="contained" 
                  fullWidth
                  size="large"
                  onClick={handlePrediction}
                  disabled={loading}
                  startIcon={<AssessmentIcon />}
                  sx={{
                    bgcolor: '#FFD600',
                    color: '#000',
                    fontWeight: 700,
                    height: 60,
                    fontSize: '1rem',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    boxShadow: '0 4px 12px rgba(255, 214, 0, 0.3)',
                    borderRadius: 2,
                    '&:hover': {
                      bgcolor: '#FFC000',
                      boxShadow: '0 6px 16px rgba(255, 214, 0, 0.4)',
                      transform: 'translateY(-2px)'
                    },
                    '&:disabled': {
                      bgcolor: darkMode ? '#666666' : '#cccccc',
                      color: darkMode ? '#999999' : '#666666',
                      boxShadow: 'none',
                      transform: 'none'
                    }
                  }}
                >
                  Get Prediction
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </ScrollAnimation>

      {/* Error Display */}
      {error && (
        <ScrollAnimation direction="up" delay={0.5}>
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              borderRadius: 2
            }}
          >
            {error}
          </Alert>
        </ScrollAnimation>
      )}

      {/* Prediction Result */}
      {/*
      {prediction && (
        <ScrollAnimation direction="scale" delay={0.6}>
          <Card sx={{ 
            borderRadius: 3,
            boxShadow: 3,
            background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)'
          }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <LocationIcon sx={{ mr: 2, color: 'primary.main' }} />
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Prediction Result
                </Typography>
              </Box>
              
              <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Location:</strong> {selectedCity}, {selectedState}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Score:</strong> {prediction.score}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Average Temperature (°C):</strong> {prediction.Average_Temperature_C || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Annual Rainfall (mm):</strong> {prediction.Annual_Rainfall_mm || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Wind Speed (m/s):</strong> {prediction.Wind_Speed_m_s || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Air Quality Index:</strong> {prediction.Air_Quality_Index || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Elevation (m):</strong> {prediction.Elevation_m || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Slope (Degrees):</strong> {prediction.Slope_Degrees || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Aspect (Degrees):</strong> {prediction.Aspect_Degrees || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Proximity to Grid (km):</strong> {prediction.Proximity_to_Grid_km || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Infrastructure Score:</strong> {prediction.Infrastructure_Score || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Population Density (per km²):</strong> {prediction.Population_Density_km2 || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>GDP per Capita (Rs):</strong> {prediction.GDP_per_Capita_Rs || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Energy Consumption (kWh):</strong> {prediction.Energy_Consumption_kWh || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Cloud Cover Percentage:</strong> {prediction.Cloud_Cover_Percentage || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>ROI Score:</strong> {prediction.ROI_Score || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Land Use Type:</strong> {prediction.Land_Use_Type || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Government Incentives:</strong> {prediction.Government_Incentives || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Air Pollution Level:</strong> {prediction.Air_Pollution_Level || 'N/A'}
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    <strong>Maintenance Accessibility:</strong> {prediction.Maintenance_Accessibility || 'N/A'}
                  </Typography>
                  <Chip 
                    label={prediction.class} 
                    color={prediction.class === 'Excellent' ? 'success' : 
                           prediction.class === 'Good' ? 'primary' : 'warning'}
                    sx={{ fontWeight: 700 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Button 
                    variant="outlined" 
                    fullWidth
                    startIcon={<DownloadIcon />}
                    onClick={downloadPDF}
                    sx={{ 
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      '&:hover': {
                        borderColor: 'primary.dark',
                        bgcolor: 'primary.main',
                        color: 'white'
                      }
                    }}
                  >
                    Download Report
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </ScrollAnimation>
      )}
      */}
    </Container>
  );
} 