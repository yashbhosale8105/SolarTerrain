import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Paper, Grid, Card, CardContent, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Chip, CircularProgress, Alert, Snackbar, Checkbox, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';

import {
  CheckCircle as CheckCircleIcon, Info as InfoIcon, AttachMoney as MoneyIcon, Build as BuildIcon,
  PictureAsPdf as PdfIcon, Calculate as CalculateIcon
} from '@mui/icons-material';
import { useTheme } from '../contexts/ThemeContext';
import ScrollAnimation from '../components/ScrollAnimation';
import useSubsidyCalculator from '../hooks/useSubsidyCalculator';

const Subsidies = () => {
  const { darkMode } = useTheme();
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [subsidies, setSubsidies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [userSubsidies, setUserSubsidies] = useState([]);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
  const [selectedSubsidyForApplication, setSelectedSubsidyForApplication] = useState(null);
  const [applicationFormData, setApplicationFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    systemCapacity: '',
    installationAddress: '',
    electricityBill: null,
    idProof: null,
    termsAccepted: false
  });
  const [formErrors, setFormErrors] = useState({});
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showStateCity, setShowStateCity] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    // User Details
    name: '',
    email: '',
    phone: '',
    address: '',
    electricityConsumerNumber: '',
    systemCapacity: '',
    bankAccountNumber: '',
    ifsc: '',
    aadhaar: null,
    electricityBill: null,
    // System Details
    systemSize: '',
    totalCost: '',
    // Location
    state: '',
    city: '',
    // Selection
    selectedSubsidies: []
  });

  // Use the custom hook for calculator
  const {
    calculatorData,
    savings,
    realTimeSavings,
    isCalculating,
    currentStep,
    calculationSteps,
    savingsBreakdown,
    handleSubsidySelection,
    calculateSavings,
    updateCalculatorData,
    resetCalculator
  } = useSubsidyCalculator(subsidies);

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry'
  ];

  // Major cities for each state
  const stateCities = {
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

  // Sample subsidy data - in real implementation, this would come from backend
  const sampleSubsidies = [
    {
      id: 1,
      name: 'PM-KUSUM Scheme',
      description: 'Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan',
      amount: 'Up to 90% subsidy for solar pumps',
      eligibility: 'Farmers and agricultural workers',
      state: 'All States',
      category: 'Agricultural'
    },
    {
      id: 2,
      name: 'MNRE Rooftop Solar Subsidy',
      description: 'Ministry of New and Renewable Energy rooftop solar program',
      amount: 'Up to 40% subsidy for residential systems',
      eligibility: 'Homeowners with grid connection',
      state: 'All States',
      category: 'Residential'
    },
    {
      id: 3,
      name: 'State Solar Policy Subsidy',
      description: 'State-specific solar installation incentives',
      amount: 'Varies by state (10-30% additional)',
      eligibility: 'All consumers',
      state: 'All States',
      category: 'General'
    }
  ];

  // Get auth token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch subsidies
  const fetchSubsidies = useCallback(async (state) => {
    if (!state) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:8000/subsidies/${state}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSubsidies(data.subsidies || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching subsidies:', err);
      // Retry logic: try once more after 2s
      setTimeout(() => {
        if (state === selectedState) {
          fetchSubsidies(state);
        }
      }, 2000);
    } finally {
      setLoading(false);
    }
  }, [selectedState]);

  // Fetch user subsidies with retry
  const fetchUserSubsidies = useCallback(async (retries = 2) => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch('http://localhost:8000/user/subsidies', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUserSubsidies(data.subsidies || []);
      } else if (retries > 0) {
        setTimeout(() => fetchUserSubsidies(retries - 1), 1000);
      }
    } catch (err) {
      console.error('Error fetching user subsidies:', err);
      if (retries > 0) {
        setTimeout(() => fetchUserSubsidies(retries - 1), 1000);
      }
    }
  }, []);

  useEffect(() => {
    fetchSubsidies(selectedState);
    fetchUserSubsidies();
  }, [selectedState, fetchUserSubsidies]);

  const handleCalculatorOpen = () => {
    setCalculatorOpen(true);
  };

  const handleCalculatorClose = () => {
    setCalculatorOpen(false);
    resetCalculator();
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Agricultural': return '#4CAF50';
      case 'Residential': return '#2196F3';
      case 'Commercial': return '#FF9800';
      case 'General': return '#9C27B0';
      default: return '#9C27B0';
    }
  };

  const handleApplyForSubsidy = useCallback(async (subsidyId) => {
    const token = getAuthToken();
    if (!token) {
      setSnackbarMessage('Please login to apply for subsidies');
      setSnackbarOpen(true);
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/subsidies/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subsidy_id: subsidyId })
      });

      if (response.ok) {
        setSnackbarMessage('Successfully applied for subsidy!');
        setSnackbarOpen(true);
        fetchUserSubsidies();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to apply for subsidy');
      }
    } catch (err) {
      setSnackbarMessage(`Error applying for subsidy: ${err.message}. Please try again.`);
      setSnackbarOpen(true);
      console.error('Error applying for subsidy:', err);
    }
  }, [fetchUserSubsidies]);

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const isSubsidyApplied = (subsidyId) => {
    return userSubsidies.some(us => us.id === subsidyId);
  };



  // Enhanced Parse subsidy information from text
  const parseSubsidyText = useCallback((text) => {
    const subsidies = [];
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

    let currentSubsidy = null;
    let subsidyId = Date.now();

    for (const line of lines) {
      // Enhanced scheme patterns
      const schemePatterns = [
        /(?:scheme|subsidy|program|initiative|yojana)[\s:]+([A-Z][a-zA-Z\s\-&]+?)(?:\s*\(|\s*$|\s*for|\s*up to|[:.])/i,
        /([A-Z][a-zA-Z\s\-&]+?)(?:\s*(?:scheme|subsidy|program|yojana)[\s:]+(?:up to|maximum|₹?[\d,]+|%))/i,
        /^[\d\.\-\s]*([A-Z][^:]+?):?\s*(.+?)(?:\s*\(|\s*$|\s*for|\s*up to)/i,
        /(?:Rs\.?|₹)\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakh|crore|per\s*(?:kW|kWp)))?\s*(?:for|on|under)\s*([A-Z][a-zA-Z\s\-&]+?)(?:scheme|program)/i
      ];

      let schemeMatch = null;
      for (const pattern of schemePatterns) {
        schemeMatch = line.match(pattern);
        if (schemeMatch) break;
      }

      if (schemeMatch) {
        if (currentSubsidy) {
          subsidies.push(currentSubsidy);
        }

        const schemeName = (schemeMatch[1] || schemeMatch[2] || schemeMatch[0].split(/[:\s\-]+/)[0]).trim();
        currentSubsidy = {
          id: subsidyId++,
          name: schemeName,
          description: '',
          amount: '',
          eligibility: '',
          state: selectedState || 'All States',
          category: 'General',
          source: 'PDF Upload'
        };
      } else if (currentSubsidy) {
        // Enhanced amount patterns
        const amountPatterns = [
          /(?:up to|maximum|upto|min\.?|max\.?)\s*(?:Rs\.?|₹)?\s*([\d,]+(?:\.\d+)?)\s*(?:lakh(?:s)?|crore(?:s)?|%|\s*per\s*(?:kW|kWp|unit|watt|kWh))/i,
          /(?:Rs\.?|₹)?\s*([\d,]+(?:\.\d+)?)\s*(?:lakh(?:s)?|crore(?:s)?|%)(?:\s*(?:subsidy|grant|incentive))/i,
          /(\d+(?:\.\d+)?%)\s*(?:subsidy|assistance|support|incentive)/i,
          /subsidy\s*(?:of|up to|maximum)\s*(?:Rs\.?|₹)?\s*([\d,]+(?:\.\d+)?)(?:\s*(?:lakh|crore|per\s*kW))/i
        ];

        for (const pattern of amountPatterns) {
          const amountMatch = line.match(pattern);
          if (amountMatch && !currentSubsidy.amount) {
            currentSubsidy.amount = amountMatch[0].trim();
            break;
          }
        }

        // Eligibility
        const eligibilityKeywords = ['farmer', 'residential', 'commercial', 'industrial', 'eligible', 'criteria', 'beneficiary', 'applicable to'];
        if (eligibilityKeywords.some(keyword => line.toLowerCase().includes(keyword)) && !currentSubsidy.eligibility) {
          currentSubsidy.eligibility = line.trim();
        }

        // Description (multi-line support, limit length)
        if (!currentSubsidy.amount && !currentSubsidy.eligibility && currentSubsidy.description.length < 300) {
          currentSubsidy.description += (currentSubsidy.description ? ' ' : '') + line.trim();
        }

        // Category
        const categoryKeywords = {
          'Agricultural': ['farm', 'agri', 'crop', 'irrigation', 'pump', 'kisan', 'kusum'],
          'Residential': ['home', 'residential', 'household', 'domestic', 'rooftop'],
          'Commercial': ['commercial', 'business', 'industry', 'industrial', 'msme'],
          'General': ['all', 'any', 'public']
        };

        for (const [category, keywords] of Object.entries(categoryKeywords)) {
          if (keywords.some(keyword => line.toLowerCase().includes(keyword))) {
            currentSubsidy.category = category;
            break;
          }
        }
      }
    }

    if (currentSubsidy) {
      subsidies.push(currentSubsidy);
    }

    // Enhanced cleanup: Sanitize and validate
    return subsidies
      .filter(subsidy =>
        subsidy.name &&
        subsidy.name.length > 3 &&
        subsidy.name.match(/[A-Z]/) && // Has proper capitalization
        (subsidy.amount || subsidy.eligibility || subsidy.description)
      );
  }, [selectedState]);

};

export default Subsidies;
