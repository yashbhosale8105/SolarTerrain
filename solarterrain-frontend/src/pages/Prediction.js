import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, Alert, Button
} from '@mui/material';

export default function Prediction() {
  const location = useLocation();
  const navigate = useNavigate();

  console.log('Prediction page location.state:', location.state);

  // Prediction result passed via navigation state
  const prediction = location.state?.prediction || null;
  const selectedLocation = location.state?.location || { state: '', city: '' };

  const handleBack = () => {
    navigate(-1); // Go back to previous page (map)
  };

  const handleDownload = () => {
    if (!prediction) return;
    let content = `Solar Suitability Prediction Report\n\n`;
    content += `Selected Location: ${selectedLocation.state}, ${selectedLocation.city}\n\n`;
    content += `Suitability Score: ${prediction.score} (${prediction.class})\n`;
    content += `Confidence: ${prediction.confidence}\n`;
    content += `Model: ${prediction.model}\n\n`;
    content += `Energy Forecast (Next 5 Years):\n`;
    content += `- Year 1: ${Math.round(prediction.score * 0.8)} kWh\n`;
    content += `- Year 2: ${Math.round(prediction.score * 0.85)} kWh\n`;
    content += `- Year 3: ${Math.round(prediction.score * 0.9)} kWh\n`;
    content += `- Year 4: ${Math.round(prediction.score * 0.95)} kWh\n`;
    content += `- Year 5: ${Math.round(prediction.score)} kWh\n\n`;
    content += `Recommendation: ${
      prediction.class === 'Excellent' ? 'Excellent suitability for solar installation' :
      prediction.class === 'Good' ? 'Highly recommended for solar installation' :
      prediction.class === 'Fair' ? 'Consider with proper planning' :
      'Not recommended'
    }\n\n`;
    content += `Input Features:\n`;
    Object.entries(prediction).forEach(([key, value]) => {
      if (['score', 'class', 'confidence', 'model'].includes(key)) return;
      content += `${key.replace(/_/g, ' ')}: ${value}\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar_suitability_report_${selectedLocation.state}_${selectedLocation.city}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Solar Suitability Prediction
        </Typography>
        <Typography sx={{ mb: 2 }}>
          Selected Location: {selectedLocation.state}, {selectedLocation.city}
        </Typography>
      {prediction ? (
        <>
          <Alert severity="success" sx={{ mb: 2 }}>
            Suitability Score: {prediction.score} ({prediction.class}) - Confidence: {prediction.confidence} - Model: {prediction.model}
          </Alert>
          <Box sx={{ textAlign: 'left', whiteSpace: 'pre-line', fontFamily: 'monospace', fontSize: '1rem', mb: 2 }}>
            {`Energy Forecast (Next 5 Years):
- Year 1: ${Math.round(prediction.score * 0.8)} kWh
- Year 2: ${Math.round(prediction.score * 0.85)} kWh
- Year 3: ${Math.round(prediction.score * 0.9)} kWh
- Year 4: ${Math.round(prediction.score * 0.95)} kWh
- Year 5: ${Math.round(prediction.score)} kWh

Recommendation: ${
  prediction.class === 'Good' ? 'Highly recommended for solar installation' :
  prediction.class === 'Excellent' ? 'Excellent suitability for solar installation' :
  prediction.class === 'Fair' ? 'Consider with proper planning' :
  'Not recommended'
}`}

          </Box>
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Input Features
            </Typography>
            <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: 1 }}>
              {Object.entries(prediction).map(([key, value]) => {
                if (['score', 'class', 'confidence', 'model'].includes(key)) return null;
                return (
                  <React.Fragment key={key}>
                    <Typography component="dt" sx={{ fontWeight: 'bold', textTransform: 'capitalize' }}>
                      {key.replace(/_/g, ' ')}
                    </Typography>
                    <Typography component="dd" sx={{ margin: 0 }}>
                      {String(value)}
                    </Typography>
                  </React.Fragment>
                );
              })}
            </Box>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <Button variant="contained" onClick={handleDownload} sx={{ mr: 2 }}>
              Download Report
            </Button>
            <Button variant="contained" onClick={handleBack} sx={{ ml: 'auto' }}>
              Back to Map
            </Button>
          </Box>
        </>
      ) : (
        <Alert severity="info" sx={{ mb: 2 }}>
          Please select a location on the map to view predictions.
        </Alert>
      )}
      </Paper>
    </Box>
  );
}
