import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Grid, TextField, Button, Select, MenuItem, FormControl, InputLabel,
  Card, CardContent, Alert, Snackbar, CircularProgress, Chip
} from '@mui/material';
import {
  Person as PersonIcon,
  ElectricBolt as ElectricIcon,
  AccountBalance as BankIcon,
  CloudUpload as UploadIcon,
  LocationOn as LocationIcon,
  Calculate as CalculateIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { useTheme } from '../contexts/ThemeContext';
import ScrollAnimation from '../components/ScrollAnimation';
import useSubsidyCalculator from '../hooks/useSubsidyCalculator';

const SubsidyCalculatorForm = () => {
  const { darkMode } = useTheme();
  const [formData, setFormData] = useState({
    // 1. Applicant Details
    fullName: '',
    address: '',
    mobileNumber: '',
    email: '',

    // 2. Electricity Details
    electricityConsumerNumber: '',
    solarSystemCapacity: '',

    // 3. Bank Details
    bankAccountNumber: '',
    ifscCode: '',

    // 4. Document Upload
    aadhaarCard: null,
    electricityBill: null,

    // 5. Location
    state: '',
    city: '',

    // 6. Subsidy Scheme Selection
    selectedSchemes: [],

    // 7. Calculation Results
    totalCost: '', // Will be calculated or entered
    subsidyAmount: 0,
    annualSavings: 0,
    paybackPeriod: 0
  });

  const [subsidies, setSubsidies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [showResults, setShowResults] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  // Use the subsidy calculator hook
  const {
    calculatorData,
    realTimeSavings,
    handleSubsidySelection,
    calculateSavings,
    updateCalculatorData,
    resetCalculator
  } = useSubsidyCalculator(subsidies);

  // Indian States and Cities data
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry'
  ];

  const stateCities = {
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik'],
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Meerut'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
    'Delhi': ['New Delhi', 'Delhi', 'North Delhi', 'South Delhi', 'East Delhi'],
    // Add more states as needed
  };

  // Fetch subsidies on component mount
  useEffect(() => {
    fetchSubsidies();
  }, []);

  const fetchSubsidies = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/subsidies/all');
      if (response.ok) {
        const data = await response.json();
        setSubsidies(data.subsidies || []);
      }
    } catch (error) {
      console.error('Error fetching subsidies:', error);
      setSnackbarMessage('Error loading subsidies');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    if (field === 'state') {
      setFormData(prev => ({
        ...prev,
        [field]: value,
        city: '' // Reset city when state changes
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleFileChange = (field) => (event) => {
    const file = event.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [field]: file
      }));
    }
  };

  const handleSchemeSelection = (schemeId) => {
    setFormData(prev => ({
      ...prev,
      selectedSchemes: prev.selectedSchemes.includes(schemeId)
        ? prev.selectedSchemes.filter(id => id !== schemeId)
        : [...prev.selectedSchemes, schemeId]
    }));
    handleSubsidySelection(schemeId);
  };

  const validateForm = () => {
    const requiredFields = [
      'fullName', 'address', 'mobileNumber', 'email',
      'electricityConsumerNumber', 'solarSystemCapacity',
      'bankAccountNumber', 'ifscCode',
      'state', 'city', 'totalCost'
    ];

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

    for (const field of requiredFields) {
      if (!formData[field]) {
        setSnackbarMessage(`${field.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`);
        setSnackbarSeverity('error');
        setSnackbarOpen(true);
        return false;
      }
    }

    if (!emailRegex.test(formData.email)) {
      setSnackbarMessage('Please enter a valid email address');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return false;
    }

    if (!phoneRegex.test(formData.mobileNumber.replace(/\s+/g, ''))) {
      setSnackbarMessage('Please enter a valid 10-digit mobile number');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return false;
    }

    if (!ifscRegex.test(formData.ifscCode)) {
      setSnackbarMessage('Please enter a valid IFSC code');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return false;
    }

    if (formData.selectedSchemes.length === 0) {
      setSnackbarMessage('Please select at least one subsidy scheme');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return false;
    }

    return true;
  };

  const handleCalculateSavings = async () => {
    if (!validateForm()) return;

    setIsCalculating(true);

    // Update calculator data
    updateCalculatorData('systemSize', formData.solarSystemCapacity);
    updateCalculatorData('totalCost', formData.totalCost);

    // Calculate savings
    const result = await calculateSavings();

    if (result.success) {
      // Calculate additional metrics
      const systemCapacity = parseFloat(formData.solarSystemCapacity);
      const annualGeneration = systemCapacity * 1500; // Assuming 1500 kWh per kW annually
      const electricityRate = 8; // ₹8 per kWh average
      const annualSavings = annualGeneration * electricityRate;
      const paybackPeriod = parseFloat(formData.totalCost) / annualSavings;

      setFormData(prev => ({
        ...prev,
        subsidyAmount: realTimeSavings,
        annualSavings: annualSavings,
        paybackPeriod: paybackPeriod
      }));

      setShowResults(true);

      // Send email automatically
      await sendResultsEmail();
    } else {
      setSnackbarMessage(result.message || 'Calculation failed');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }

    setIsCalculating(false);
  };

  const sendResultsEmail = async () => {
    try {
      const emailData = {
        email: formData.email,
        name: formData.fullName,
        subsidyAmount: formData.subsidyAmount,
        annualSavings: formData.annualSavings,
        paybackPeriod: formData.paybackPeriod,
        systemCapacity: formData.solarSystemCapacity,
        totalCost: formData.totalCost,
        state: formData.state,
        city: formData.city
      };

      const response = await fetch('http://localhost:8000/send-subsidy-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      if (response.ok) {
        setSnackbarMessage('Results sent to your email successfully!');
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
      } else {
        console.error('Failed to send email');
      }
    } catch (error) {
      console.error('Error sending email:', error);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      address: '',
      mobileNumber: '',
      email: '',
      electricityConsumerNumber: '',
      solarSystemCapacity: '',
      bankAccountNumber: '',
      ifscCode: '',
      aadhaarCard: null,
      electricityBill: null,
      state: '',
      city: '',
      selectedSchemes: [],
      totalCost: '',
      subsidyAmount: 0,
      annualSavings: 0,
      paybackPeriod: 0
    });
    setShowResults(false);
    resetCalculator();
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      {/* Header */}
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
            Solar Subsidy Calculator
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              mb: 3
            }}
          >
            Fill out the form below to calculate your solar subsidy savings
          </Typography>
        </Box>
      </ScrollAnimation>

      {/* Form Sections */}
      <Grid container spacing={3}>
        {/* 1. Applicant Details */}
        <Grid item xs={12} md={6}>
          <ScrollAnimation direction="left" delay={0.3}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              height: '100%',
              border: '2px solid #e3f2fd'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <PersonIcon sx={{ mr: 2, color: '#2196F3', fontSize: '2rem' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  1. Applicant Details
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={formData.fullName}
                    onChange={handleInputChange('fullName')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    multiline
                    rows={3}
                    value={formData.address}
                    onChange={handleInputChange('address')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Mobile Number"
                    value={formData.mobileNumber}
                    onChange={handleInputChange('mobileNumber')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* 2. Electricity Details */}
        <Grid item xs={12} md={6}>
          <ScrollAnimation direction="right" delay={0.4}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              height: '100%',
              border: '2px solid #fff3e0'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ElectricIcon sx={{ mr: 2, color: '#FF9800', fontSize: '2rem' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  2. Electricity Details
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Electricity Consumer Number"
                    value={formData.electricityConsumerNumber}
                    onChange={handleInputChange('electricityConsumerNumber')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Solar System Capacity (kW)"
                    type="number"
                    value={formData.solarSystemCapacity}
                    onChange={handleInputChange('solarSystemCapacity')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* 3. Bank Details */}
        <Grid item xs={12} md={6}>
          <ScrollAnimation direction="left" delay={0.5}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              height: '100%',
              border: '2px solid #e8f5e8'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <BankIcon sx={{ mr: 2, color: '#4CAF50', fontSize: '2rem' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  3. Bank Details
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bank Account Number"
                    value={formData.bankAccountNumber}
                    onChange={handleInputChange('bankAccountNumber')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="IFSC Code"
                    value={formData.ifscCode}
                    onChange={handleInputChange('ifscCode')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* 4. Document Upload */}
        <Grid item xs={12} md={6}>
          <ScrollAnimation direction="right" delay={0.6}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              height: '100%',
              border: '2px solid #fce4ec'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <UploadIcon sx={{ mr: 2, color: '#E91E63', fontSize: '2rem' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  4. Document Upload
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{
                    border: '2px dashed #E91E63',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    backgroundColor: darkMode ? 'rgba(233,30,99,0.1)' : 'rgba(233,30,99,0.05)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: darkMode ? 'rgba(233,30,99,0.2)' : 'rgba(233,30,99,0.1)',
                      borderColor: '#C2185B'
                    }
                  }}>
                    <input
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: 'none' }}
                      id="aadhaar-upload"
                      type="file"
                      onChange={handleFileChange('aadhaarCard')}
                    />
                    <label htmlFor="aadhaar-upload">
                      <Button
                        variant="contained"
                        component="span"
                        sx={{
                          bgcolor: formData.aadhaarCard ? '#4CAF50' : '#E91E63',
                          '&:hover': {
                            bgcolor: formData.aadhaarCard ? '#45a049' : '#C2185B'
                          }
                        }}
                      >
                        {formData.aadhaarCard ? '✅ Aadhaar Card Uploaded' : '📎 Upload Aadhaar Card'}
                      </Button>
                    </label>
                    <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
                      PDF, JPG, PNG (Max 5MB)
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{
                    border: '2px dashed #E91E63',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    backgroundColor: darkMode ? 'rgba(233,30,99,0.1)' : 'rgba(233,30,99,0.05)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: darkMode ? 'rgba(233,30,99,0.2)' : 'rgba(233,30,99,0.1)',
                      borderColor: '#C2185B'
                    }
                  }}>
                    <input
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: 'none' }}
                      id="bill-upload"
                      type="file"
                      onChange={handleFileChange('electricityBill')}
                    />
                    <label htmlFor="bill-upload">
                      <Button
                        variant="contained"
                        component="span"
                        sx={{
                          bgcolor: formData.electricityBill ? '#4CAF50' : '#E91E63',
                          '&:hover': {
                            bgcolor: formData.electricityBill ? '#45a049' : '#C2185B'
                          }
                        }}
                      >
                        {formData.electricityBill ? '✅ Electricity Bill Uploaded' : '📎 Upload Latest Electricity Bill'}
                      </Button>
                    </label>
                    <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
                      PDF, JPG, PNG (Max 5MB)
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* 5. Location */}
        <Grid item xs={12}>
          <ScrollAnimation direction="up" delay={0.7}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              border: '2px solid #f3e5f5'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <LocationIcon sx={{ mr: 2, color: '#9C27B0', fontSize: '2rem' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  5. Location
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>State</InputLabel>
                    <Select
                      value={formData.state}
                      label="State"
                      onChange={handleInputChange('state')}
                      sx={{
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }}
                    >
                      {indianStates.map((state) => (
                        <MenuItem key={state} value={state}>
                          {state}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>City</InputLabel>
                    <Select
                      value={formData.city}
                      label="City"
                      onChange={handleInputChange('city')}
                      disabled={!formData.state}
                      sx={{
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'
                      }}
                    >
                      {formData.state && stateCities[formData.state] ? (
                        stateCities[formData.state].map((city) => (
                          <MenuItem key={city} value={city}>
                            {city}
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled>Select a state first</MenuItem>
                      )}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* 6. Subsidy Scheme Selection */}
        <Grid item xs={12}>
          <ScrollAnimation direction="up" delay={0.8}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              border: '2px solid #e0f2f1'
            }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
                6. Subsidy Scheme Selection
              </Typography>

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Box sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 2,
                  justifyContent: 'center'
                }}>
                  {subsidies.map((subsidy) => (
                    <Chip
                      key={subsidy.id}
                      label={subsidy.name}
                      onClick={() => handleSchemeSelection(subsidy.id)}
                      sx={{
                        fontSize: '1rem',
                        padding: '12px 16px',
                        height: 'auto',
                        minHeight: '44px',
                        fontWeight: 600,
                        bgcolor: formData.selectedSchemes.includes(subsidy.id) ? '#4CAF50' : 'default',
                        color: formData.selectedSchemes.includes(subsidy.id) ? '#fff' : 'inherit',
                        '&:hover': {
                          bgcolor: formData.selectedSchemes.includes(subsidy.id) ? '#45a049' : 'action.hover',
                          transform: 'scale(1.02)',
                          boxShadow: 2
                        },
                        transition: 'all 0.2s ease-in-out'
                      }}
                    />
                  ))}
                </Box>
              )}
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* Total Cost Input */}
        <Grid item xs={12}>
          <ScrollAnimation direction="up" delay={0.9}>
            <Paper sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: 3,
              border: '2px solid #fff8e1'
            }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
                System Cost Details
              </Typography>
              <Grid container spacing={2} justifyContent="center">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Total System Cost (₹)"
                    type="number"
                    value={formData.totalCost}
                    onChange={handleInputChange('totalCost')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                        fontSize: '1.2rem'
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </ScrollAnimation>
        </Grid>

        {/* 7. Calculate Savings Button */}
        <Grid item xs={12}>
          <ScrollAnimation direction="up" delay={1.0}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleCalculateSavings}
                disabled={isCalculating}
                sx={{
                  bgcolor: '#4CAF50',
                  color: '#fff',
                  fontWeight: 700,
                  px: 6,
                  py: 2,
                  borderRadius: 3,
                  boxShadow: '0 8px 24px rgba(76, 175, 80, 0.3)',
                  '&:hover': {
                    bgcolor: '#45a049',
                    boxShadow: '0 12px 32px rgba(76, 175, 80, 0.4)',
                    transform: 'translateY(-2px)'
                  },
                  '&:disabled': {
                    bgcolor: '#cccccc',
                    color: '#666666'
                  }
                }}
              >
                {isCalculating ? (
                  <>
                    <CircularProgress size={24} sx={{ mr: 2, color: '#fff' }} />
                    Calculating...
                  </>
                ) : (
                  <>
                    <CalculateIcon sx={{ mr: 2 }} />
                    Calculate Savings
                  </>
                )}
              </Button>
            </Box>
          </ScrollAnimation>
        </Grid>

        {/* 8. Results Display */}
        {showResults && (
          <Grid item xs={12}>
            <ScrollAnimation direction="scale" delay={0.1}>
              <Paper
                elevation={8}
                sx={{
                  p: 4,
                  borderRadius: 4,
                  background: 'linear-gradient(135deg, #e8f5e8 0%, #f1f8e9 50%, #e8f5e8 100%)',
                  border: '2px solid #4CAF50',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #4CAF50, #8BC34A, #4CAF50)',
                    animation: 'shimmer 2s infinite'
                  },
                  '@keyframes shimmer': {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' }
                  }
                }}
              >
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      color: '#2e7d32',
                      mb: 1,
                      textShadow: '0 2px 4px rgba(46, 125, 50, 0.3)',
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
                    }}
                  >
                    🎉 Your Subsidy Savings! 🎉
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      color: '#4CAF50',
                      fontWeight: 600,
                      opacity: 0.8
                    }}
                  >
                    Results sent to {formData.email}
                  </Typography>
                </Box>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Card
                      sx={{
                        background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                        color: 'white',
                        borderRadius: 3,
                        p: 3,
                        textAlign: 'center',
                        boxShadow: '0 8px 24px rgba(76, 175, 80, 0.3)',
                        transform: 'scale(1)',
                        transition: 'transform 0.3s ease-in-out',
                        '&:hover': {
                          transform: 'scale(1.02)',
                          boxShadow: '0 12px 32px rgba(76, 175, 80, 0.4)'
                        }
                      }}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            mb: 1,
                            opacity: 0.9,
                            fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' }
                          }}
                        >
                          Subsidy Amount
                        </Typography>
                        <Typography
                          variant="h3"
                          sx={{
                            fontWeight: 800,
                            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                            lineHeight: 1.2,
                            wordBreak: 'break-word'
                          }}
                        >
                          ₹{formData.subsidyAmount.toLocaleString('en-IN', {
                            maximumFractionDigits: 1,
                            minimumFractionDigits: 0
                          })}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Card
                      sx={{
                        background: 'linear-gradient(135deg, #2196F3, #1976D2)',
                        color: 'white',
                        borderRadius: 3,
                        p: 3,
                        textAlign: 'center',
                        boxShadow: '0 8px 24px rgba(33, 150, 243, 0.3)',
                        transform: 'scale(1)',
                        transition: 'transform 0.3s ease-in-out',
                        '&:hover': {
                          transform: 'scale(1.02)',
                          boxShadow: '0 12px 32px rgba(33, 150, 243, 0.4)'
                        }
                      }}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            mb: 1,
                            opacity: 0.9,
                            fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' }
                          }}
                        >
                          Annual Savings
                        </Typography>
                        <Typography
                          variant="h3"
                          sx={{
                            fontWeight: 800,
                            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                            lineHeight: 1.2,
                            wordBreak: 'break-word'
                          }}
                        >
                          ₹{formData.annualSavings.toLocaleString('en-IN', {
                            maximumFractionDigits: 1,
                            minimumFractionDigits: 0
                          })}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Card
                      sx={{
                        background: 'linear-gradient(135deg, #FF9800, #F57C00)',
                        color: 'white',
                        borderRadius: 3,
                        p: 3,
                        textAlign: 'center',
                        boxShadow: '0 8px 24px rgba(255, 152, 0, 0.3)',
                        transform: 'scale(1)',
                        transition: 'transform 0.3s ease-in-out',
                        '&:hover': {
                          transform: 'scale(1.02)',
                          boxShadow: '0 12px 32px rgba(255, 152, 0, 0.4)'
                        }
                      }}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            mb: 1,
                            opacity: 0.9,
                            fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' }
                          }}
                        >
                          Payback Period
                        </Typography>
                        <Typography
                          variant="h3"
                          sx={{
                            fontWeight: 800,
                            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                            lineHeight: 1.2,
                            wordBreak: 'break-word'
                          }}
                        >
                          {formData.paybackPeriod.toFixed(1)} years
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                <Box sx={{ mt: 4, textAlign: 'center' }}>
                  <Button
                    onClick={resetForm}
                    variant="outlined"
                    sx={{
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      '&:hover': {
                        borderColor: 'primary.dark',
                        bgcolor: 'primary.main',
                        color: '#fff'
                      }
                    }}
                  >
                    Calculate Again
                  </Button>
                </Box>
              </Paper>
            </ScrollAnimation>
          </Grid>
        )}
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <
                < A l e r t   o n C l o s e = { h a n d l e S n a c k b a r C l o s e }   s e v e r i t y = { s n a c k b a r S e v e r i t y }   s x = { {   w i d t h :   ' 1 0 0 % '   } } > 
                     { s n a c k b a r M e s s a g e } 
                 < / A l e r t > 
             < / S n a c k b a r > 
         < / B o x > 
     ) ; 
 } ; 
 
 e x p o r t   d e f a u l t   S u b s i d y C a l c u l a t o r F o r m ;  
 