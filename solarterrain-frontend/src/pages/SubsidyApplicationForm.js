import React, { useState, useCallback } from 'react';
import {
  Box, Typography, Paper, Grid, TextField, Select, MenuItem, FormControl, InputLabel,
  Button, Snackbar, Alert
} from '@mui/material';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';

const SubsidyApplicationForm = () => {
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    systemCapacity: '',
    installationAddress: '',
    bankAccountNumber: '',
    ifsc: '',
    electricityBill: null,
    idProof: null,
    termsAccepted: false
  });

  const [formErrors, setFormErrors] = useState({});
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry'
  ];

  const stateCities = {
    // Same as in Subsidies.js for cities per state
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Rajahmundry', 'Tirupati', 'Kadapa', 'Anantapur', 'Eluru'],
    'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Bomdila', 'Aalo', 'Tezu', 'Roing', 'Namsai'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon', 'Karimganj', 'Sivasagar'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif', 'Arrah', 'Begusarai', 'Katihar'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Jagdalpur', 'Raigarh', 'Ambikapur', 'Mahasamund'],
    'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Bicholim', 'Curchorem', 'Sanguem', 'Quepem', 'Canacona'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Anand', 'Navsari'],
    'Haryana': ['Faridabad', 'Gurgaon', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat', 'Panchkula'],
    'Himachal Pradesh': ['Shimla', 'Mandi', 'Solan', 'Dharamshala', 'Kullu', 'Una', 'Hamirpur', 'Bilaspur', 'Palampur', 'Chamba'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Hazaribagh', 'Giridih', 'Ramgarh', 'Medininagar', 'Chirkunda'],
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga', 'Davangere', 'Bellary', 'Bijapur', 'Shimoga'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Alappuzha', 'Kottayam', 'Kannur', 'Malappuram'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded'],
    'Manipur': ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur', 'Kakching', 'Ukhrul', 'Senapati', 'Tamenglong', 'Chandel', 'Jiribam'],
    'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongstoin', 'Williamnagar', 'Baghmara', 'Resubelpara', 'Mairang', 'Khliehriat', 'Ampati'],
    'Mizoram': ['Aizawl', 'Lunglei', 'Saiha', 'Champhai', 'Kolasib', 'Serchhip', 'Lawngtlai', 'Mamit', 'Hnahthial', 'Khawzawl'],
    'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto', 'Mon', 'Phek', 'Kiphire', 'Longleng'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Bhadrak', 'Baripada', 'Jharsuguda'],
    'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Batala', 'Pathankot', 'Moga'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sikar'],
    'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan', 'Singtam', 'Rangpo', 'Jorethang', 'Soreng', 'Pakyong', 'Ravangla'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Tiruppur', 'Vellore', 'Erode', 'Thoothukudi'],
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Ramagundam', 'Khammam', 'Mahbubnagar', 'Nalgonda', 'Adilabad', 'Suryapet'],
    'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar', 'Pratapgarh', 'Kailasahar', 'Belonia', 'Khowai', 'Teliamura', 'Ambassa', 'Bishalgarh'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Meerut', 'Varanasi', 'Allahabad', 'Bareilly', 'Aligarh', 'Moradabad'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Pithoragarh', 'Almora', 'Nainital'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Maheshtala', 'Rajpur Sonarpur', 'South Dum Dum', 'Bhatpara', 'Panihati'],
    'Delhi': ['New Delhi', 'Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'Central Delhi', 'North East Delhi', 'North West Delhi', 'South West Delhi'],
    'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Pulwama', 'Shopian', 'Kulgam', 'Bandipora', 'Ganderbal', 'Budgam'],
    'Ladakh': ['Leh', 'Kargil', 'Nubra Valley', 'Zanskar', 'Changthang', 'Sham Valley', 'Dras', 'Suru Valley', 'Pangong Lake', 'Tso Moriri'],
    'Puducherry': ['Puducherry', 'Karaikal', 'Mahe', 'Yanam', 'Ozhukarai', 'Mannadipet', 'Ariyankuppam', 'Bahour', 'Villianur', 'Thirubuvanai']
  };

  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  const handleFormChange = useCallback((field) => (event) => {
    const value = field === 'electricityBill' || field === 'idProof'
      ? event.target.files[0]
      : event.target.value;

    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    setFormErrors(prev => ({
      ...prev,
      [field]: ''
    }));
  }, []);

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    if (!formData.address.trim()) errors.address = 'Address is required';
    if (!formData.city.trim()) errors.city = 'City is required';
    if (!formData.state.trim()) errors.state = 'State is required';
    if (!formData.pincode.trim()) errors.pincode = 'Pincode is required';
    if (!formData.systemCapacity.trim()) errors.systemCapacity = 'System capacity is required';
    if (!formData.installationAddress.trim()) errors.installationAddress = 'Installation address is required';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (formData.phone && !phoneRegex.test(formData.phone.replace(/\s+/g, ''))) {
      errors.phone = 'Please enter a valid 10-digit mobile number';
    }

    const pincodeRegex = /^\d{6}$/;
    if (formData.pincode && !pincodeRegex.test(formData.pincode)) {
      errors.pincode = 'Please enter a valid 6-digit pincode';
    }

    if (!formData.electricityBill) errors.electricityBill = 'Electricity bill is required';
    if (!formData.idProof) errors.idProof = 'ID proof is required';

    if (!formData.bankAccountNumber.trim()) {
      errors.bankAccountNumber = 'Bank account number is required';
    } else if (!/^\d{9,18}$/.test(formData.bankAccountNumber.trim())) {
      errors.bankAccountNumber = 'Bank account number must be 9 to 18 digits';
    }

    if (!formData.ifsc.trim()) {
      errors.ifsc = 'IFSC code is required';
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifsc.trim())) {
      errors.ifsc = 'Please enter a valid IFSC code (e.g., ABCD0123456)';
    }

    if (!formData.termsAccepted) errors.termsAccepted = 'Please accept the terms and conditions';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      setSnackbarMessage('Please fill in all required fields correctly');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return;
    }

    // Remove login token check to allow submission without login
    // const token = getAuthToken();
    // if (!token) {
    //   setSnackbarMessage('Please login to apply for subsidies');
    //   setSnackbarSeverity('error');
    //   setSnackbarOpen(true);
    //   return;
    // }

    try {
      const formPayload = new FormData();

      Object.keys(formData).forEach(key => {
        if (key === 'electricityBill' || key === 'idProof') {
          if (formData[key]) {
            formPayload.append(key, formData[key]);
          }
        } else {
          formPayload.append(key, formData[key]);
        }
      });

      const response = await fetch('http://localhost:8000/subsidies/apply-with-form', {
        method: 'POST',
        // Remove Authorization header since no login required
        // headers: {
        //   'Authorization': `Bearer ${token}`
        // },
        body: formPayload
      });

      if (response.ok) {
        // Store email in localStorage for PDF download
        localStorage.setItem('userEmail', formData.email);
        setSnackbarMessage('Application submitted successfully! Redirecting to subsidies...');
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
        setTimeout(() => {
          // Redirect with state and city as query params for subsidy suggestion
          navigate(`/subsidies/select?state=${encodeURIComponent(formData.state)}&city=${encodeURIComponent(formData.city)}&systemCapacity=${encodeURIComponent(formData.systemCapacity)}`);
        }, 2000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit application');
      }
    } catch (err) {
      setSnackbarMessage('Error submitting application. Please try again.');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      console.error('Error submitting application:', err);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Paper sx={{ p: 4, borderRadius: 3, boxShadow: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, textAlign: 'center' }}>
          Subsidy Application Form
        </Typography>
        <form onSubmit={handleSubmit} noValidate>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Full Name *"
                fullWidth
                value={formData.name}
                onChange={handleFormChange('name')}
                error={!!formErrors.name}
                helperText={formErrors.name}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Email *"
                type="email"
                fullWidth
                value={formData.email}
                onChange={handleFormChange('email')}
                error={!!formErrors.email}
                helperText={formErrors.email}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone Number *"
                fullWidth
                value={formData.phone}
                onChange={handleFormChange('phone')}
                error={!!formErrors.phone}
                helperText={formErrors.phone}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!formErrors.state} required>
                <InputLabel>State *</InputLabel>
                <Select
                  value={formData.state}
                  label="State *"
                  onChange={handleFormChange('state')}
                >
                  {indianStates.map(state => (
                    <MenuItem key={state} value={state}>{state}</MenuItem>
                  ))}
                </Select>
                {formErrors.state && <Typography color="error" variant="caption">{formErrors.state}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!formErrors.city} required>
                <InputLabel>City *</InputLabel>
                <Select
                  value={formData.city}
                  label="City *"
                  onChange={handleFormChange('city')}
                  disabled={!formData.state}
                >
                  {formData.state && stateCities[formData.state]?.map(city => (
                    <MenuItem key={city} value={city}>{city}</MenuItem>
                  ))}
                </Select>
                {formErrors.city && <Typography color="error" variant="caption">{formErrors.city}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Pincode *"
                fullWidth
                value={formData.pincode}
                onChange={handleFormChange('pincode')}
                error={!!formErrors.pincode}
                helperText={formErrors.pincode}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Full Address *"
                fullWidth
                multiline
                rows={3}
                value={formData.address}
                onChange={handleFormChange('address')}
                error={!!formErrors.address}
                helperText={formErrors.address}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="System Capacity (kW) *"
                type="number"
                fullWidth
                value={formData.systemCapacity}
                onChange={handleFormChange('systemCapacity')}
                error={!!formErrors.systemCapacity}
                helperText={formErrors.systemCapacity}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Installation Address *"
                fullWidth
                multiline
                rows={2}
                value={formData.installationAddress}
                onChange={handleFormChange('installationAddress')}
                error={!!formErrors.installationAddress}
                helperText={formErrors.installationAddress}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Bank Account Number *"
                fullWidth
                value={formData.bankAccountNumber}
                onChange={handleFormChange('bankAccountNumber')}
                error={!!formErrors.bankAccountNumber}
                helperText={formErrors.bankAccountNumber}
                inputProps={{ maxLength: 18 }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="IFSC Code *"
                fullWidth
                value={formData.ifsc}
                onChange={handleFormChange('ifsc')}
                error={!!formErrors.ifsc}
                helperText={formErrors.ifsc}
                inputProps={{ maxLength: 11 }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography>Electricity Bill (PDF/JPG/PNG) *</Typography>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFormChange('electricityBill')}
                style={{ marginTop: 8 }}
              />
              {formErrors.electricityBill && <Typography color="error" variant="caption">{formErrors.electricityBill}</Typography>}
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography>ID Proof (PDF/JPG/PNG) *</Typography>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFormChange('idProof')}
                style={{ marginTop: 8 }}
              />
              {formErrors.idProof && <Typography color="error" variant="caption">{formErrors.idProof}</Typography>}
            </Grid>
            <Grid item xs={12}>
              <FormControl required error={!!formErrors.termsAccepted}>
                <label>
                  <input
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={(e) => setFormData(prev => ({ ...prev, termsAccepted: e.target.checked }))}
                    style={{ marginRight: 8 }}
                  />
                  I accept the terms and conditions *
                </label>
                {formErrors.termsAccepted && <Typography color="error" variant="caption">{formErrors.termsAccepted}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              <Button type="submit" variant="contained" size="large" sx={{ minWidth: 200 }}>
                Submit Application
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SubsidyApplicationForm;
