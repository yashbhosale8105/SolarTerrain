import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Checkbox,
  FormControlLabel,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { useLocation } from 'react-router-dom';

const sampleSubsidies = [
  {
    id: 1,
    name: 'Central Government Solar Subsidy',
    description: 'Subsidy provided by the central government for solar installations across India.',
    amount: '₹50,000',
    percentage: 20,
    category: 'General',
    eligibility: 'Available for all residential and commercial users',
    applicableStates: [], // applicable to all states
  },
  {
    id: 2,
    name: 'Maharashtra State Solar Incentive',
    description: 'Subsidy provided by the Maharashtra state government for solar installations.',
    amount: '₹30,000',
    percentage: 15,
    category: 'Residential',
    eligibility: 'Available for residential users in Maharashtra',
    applicableStates: ['Maharashtra'],
  },
  {
    id: 3,
    name: 'Gujarat State Solar Incentive',
    description: 'Subsidy provided by the Gujarat state government for solar installations.',
    amount: '₹35,000',
    percentage: 18,
    category: 'Residential',
    eligibility: 'Available for residential users in Gujarat',
    applicableStates: ['Gujarat'],
  },
  {
    id: 4,
    name: 'Rajasthan State Solar Incentive',
    description: 'Subsidy provided by the Rajasthan state government for solar installations.',
    amount: '₹25,000',
    percentage: 12,
    category: 'Residential',
    eligibility: 'Available for residential users in Rajasthan',
    applicableStates: ['Rajasthan'],
  },
  {
    id: 5,
    name: 'Karnataka State Solar Incentive',
    description: 'Subsidy provided by the Karnataka state government for solar installations.',
    amount: '₹28,000',
    percentage: 14,
    category: 'Residential',
    eligibility: 'Available for residential users in Karnataka',
    applicableStates: ['Karnataka'],
  },
  {
    id: 6,
    name: 'Tamil Nadu State Solar Incentive',
    description: 'Subsidy provided by the Tamil Nadu state government for solar installations.',
    amount: '₹32,000',
    percentage: 16,
    category: 'Residential',
    eligibility: 'Available for residential users in Tamil Nadu',
    applicableStates: ['Tamil Nadu'],
  },
  {
    id: 7,
    name: 'Uttar Pradesh State Solar Incentive',
    description: 'Subsidy provided by the Uttar Pradesh state government for solar installations.',
    amount: '₹27,000',
    percentage: 13,
    category: 'Residential',
    eligibility: 'Available for residential users in Uttar Pradesh',
    applicableStates: ['Uttar Pradesh'],
  },
  {
    id: 8,
    name: 'Delhi NCR Solar Incentive',
    description: 'Special subsidy for solar installations in Delhi and NCR region.',
    amount: '₹45,000',
    percentage: 19,
    category: 'Residential',
    eligibility: 'Available for residential users in Delhi',
    applicableStates: ['Delhi'],
  },
  {
    id: 9,
    name: 'Agricultural Solar Subsidy',
    description: 'Subsidy for agricultural solar installations to promote sustainable farming.',
    amount: '₹40,000',
    percentage: 25,
    category: 'Agricultural',
    eligibility: 'Available for agricultural users',
    applicableStates: [], // applicable to all states
  },
  {
    id: 10,
    name: 'Commercial Solar Subsidy',
    description: 'Subsidy for commercial solar installations to reduce business energy costs.',
    amount: '₹60,000',
    percentage: 22,
    category: 'Commercial',
    eligibility: 'Available for commercial users',
    applicableStates: [], // applicable to all states
  },
  {
    id: 11,
    name: 'Industrial Solar Subsidy',
    description: 'Subsidy for industrial solar installations to support manufacturing sector.',
    amount: '₹70,000',
    percentage: 24,
    category: 'Industrial',
    eligibility: 'Available for industrial users',
    applicableStates: [], // applicable to all states
  },
  {
    id: 12,
    name: 'Rooftop Solar Subsidy',
    description: 'Subsidy for rooftop solar installations in urban areas.',
    amount: '₹55,000',
    percentage: 21,
    category: 'Rooftop',
    eligibility: 'Available for rooftop installations',
    applicableStates: [], // applicable to all states
  },
];

const SubsidySelection = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const cityParam = queryParams.get('city') || '';
  const stateParam = queryParams.get('state') || '';
  const systemCapacityParam = queryParams.get('systemCapacity') || '';

  const [selectedSubsidies, setSelectedSubsidies] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [calculationResult, setCalculationResult] = useState(null);
  const [city, setCity] = useState(cityParam);
  const [state, setState] = useState(stateParam);
  const [systemCapacity, setSystemCapacity] = useState(systemCapacityParam);

  // Filter subsidies based on state
  const filteredSubsidies = sampleSubsidies.filter(subsidy => {
    if (subsidy.applicableStates.length === 0) return true; // applicable to all
    return subsidy.applicableStates.includes(state);
  });

  const handleCheckboxChange = (id) => (event) => {
    if (event.target.checked) {
      setSelectedSubsidies((prev) => [...prev, id]);
    } else {
      setSelectedSubsidies((prev) => prev.filter((sid) => sid !== id));
      setAmounts((prev) => {
        const newAmounts = { ...prev };
        delete newAmounts[id];
        return newAmounts;
      });
    }
  };

  const handleAmountChange = (id) => (event) => {
    const value = event.target.value;
    if (/^\d*\.?\d*$/.test(value)) {
      setAmounts((prev) => ({
        ...prev,
        [id]: value,
      }));
    }
  };

  const handleCityChange = (event) => {
    const newCity = event.target.value;
    setCity(newCity);
    // Fetch subsidies for the new city and update sampleSubsidies accordingly
    // For now, simulate fetching by resetting selected subsidies and amounts
    setSelectedSubsidies([]);
    setAmounts({});
    setCalculationResult(null);
    // TODO: Implement actual fetch logic to update subsidies based on city
  };

  const calculateSavings = () => {
    if (selectedSubsidies.length === 0) {
      alert('Please select at least one subsidy to calculate savings.');
      return;
    }

    let totalCost = 0;
    let totalSavings = 0;
    const breakdown = [];

    // Use systemCapacity from query params
    const systemCapacityValue = parseFloat(systemCapacity);
    if (isNaN(systemCapacityValue) || systemCapacityValue <= 0) {
      alert('Please enter a valid System Capacity in kW');
      return;
    }

    selectedSubsidies.forEach((id) => {
      const subsidy = sampleSubsidies.find((s) => s.id === id);
      // Use user-entered amount for calculation if available, else fallback to systemCapacityValue * 100000
      const userAmountStr = amounts[id];
      let amount = 0;
      if (userAmountStr && userAmountStr.trim() !== '') {
        amount = parseFloat(userAmountStr);
        if (isNaN(amount) || amount < 0) {
          amount = 0;
        }
      }
      if (amount === 0) {
        amount = systemCapacityValue * 100000; // fallback
      }
      const savings = (amount * subsidy.percentage) / 100;
      totalCost += amount;
      totalSavings += savings;
      breakdown.push({
        name: subsidy.name,
        amount,
        percentage: subsidy.percentage,
        savings,
      });
    });

    const finalCost = totalCost - totalSavings;

    setCalculationResult({
      totalCost,
      totalSavings,
      finalCost,
      breakdown,
    });
  };

  const downloadCSV = () => {
    if (!calculationResult) return;

    // Remove CSV download, add PDF download instead
  };

  const downloadPDF = () => {
    if (!calculationResult) return;

    const { jsPDF } = require('jspdf');
    const doc = new jsPDF('p', 'pt', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(22);
    doc.setFont('times', 'bold');
    doc.text('Subsidy Calculation Summary', pageWidth / 2, 40, { align: 'center' });

    // User input info box
    doc.setFontSize(12);
    doc.setFont('times', 'normal');
    const infoStartY = 70;
    const infoLeftMargin = 40;
    const lineHeight = 18;
    doc.text(`City: ${city}`, infoLeftMargin, infoStartY);
    doc.text(`State: ${state}`, infoLeftMargin, infoStartY + lineHeight);
    doc.text(`System Capacity: ${systemCapacity} kW`, infoLeftMargin, infoStartY + 2 * lineHeight);

    // Additional form info (if any) - add here if you have more form fields to include
    // Example: doc.text(`User Name: ${userName}`, infoLeftMargin, infoStartY + 3 * lineHeight);

    // Table headers with background
    const startY = infoStartY + 3 * lineHeight + 20;
    let y = startY;
    const marginLeft = 25; // shifted further left from 30 to 25 for better alignment
    // Increased column widths to prevent overlap
    const colWidths = [200, 130, 110, 130];
    const colPositions = [
      marginLeft,
      marginLeft + colWidths[0],
      marginLeft + colWidths[0] + colWidths[1],
      marginLeft + colWidths[0] + colWidths[1] + colWidths[2],
    ];

    doc.setFillColor(200, 200, 200);
    doc.rect(marginLeft - 5, y - 15, colWidths.reduce((a, b) => a + b, 0) + 10, 22, 'F');
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text('Subsidy Name', colPositions[0], y);
    doc.text('Amount', colPositions[1] + colWidths[1] - 10, y, { align: 'right' });
    doc.text('Percentage', colPositions[2] + colWidths[2] - 10, y, { align: 'right' });
    doc.text('Savings', colPositions[3] + colWidths[3] - 10, y, { align: 'right' });

    y += 28;
    doc.setFont('times', 'normal');
    doc.setFontSize(12);

    // Table rows with alternating background colors
    calculationResult.breakdown.forEach((item, index) => {
      if (index % 2 === 0) {
        doc.setFillColor(245, 245, 245);
        doc.rect(marginLeft - 5, y - 14, colWidths.reduce((a, b) => a + b, 0) + 10, 20, 'F');
      }
      doc.text(item.name, colPositions[0], y);
      doc.text(item.amount.toFixed(2), colPositions[1] + colWidths[1] - 10, y, { align: 'right' });
      doc.text(item.percentage + '%', colPositions[2] + colWidths[2] - 10, y, { align: 'right' });
      doc.text(item.savings.toFixed(2), colPositions[3] + colWidths[3] - 10, y, { align: 'right' });
      y += 22;
    });

    y += 25;
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.text('Total Cost:', colPositions[0], y);
    doc.text(calculationResult.totalCost.toFixed(2), colPositions[1] + colWidths[1] - 10, y, { align: 'right' });
    y += 22;
    doc.text('Total Savings:', colPositions[0], y);
    doc.text(calculationResult.totalSavings.toFixed(2), colPositions[1] + colWidths[1] - 10, y, { align: 'right' });
    y += 22;
    doc.text('Final Cost After Subsidies:', colPositions[0], y);
    doc.text(calculationResult.finalCost.toFixed(2), colPositions[1] + colWidths[1] - 10, y, { align: 'right' });

    doc.save('subsidy_calculation.pdf');
  };

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto', p: 3 }}>
      <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 3 }}>
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
          Suggested Subsidies for {city}
        </Typography>

        <TextField
          label="City"
          variant="outlined"
          size="small"
          value={city}
          InputProps={{
            readOnly: true,
          }}
          sx={{ mb: 3, width: '300px' }}
        />

        <TextField
          label="System Capacity (kW)"
          variant="outlined"
          size="small"
          value={systemCapacity}
          InputProps={{
            readOnly: true,
          }}
          sx={{ mb: 3, width: '200px' }}
        />

        <Typography variant="h6" sx={{ mb: 2 }}>
          Select Eligible Subsidies
        </Typography>

        {filteredSubsidies.map((sub) => (
          <Box key={sub.id} sx={{ mb: 2, p: 2, border: '1px solid #ccc', borderRadius: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedSubsidies.includes(sub.id)}
                  onChange={handleCheckboxChange(sub.id)}
                />
              }
              label={
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {sub.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {sub.description}
                  </Typography>
                </Box>
              }
            />
            {selectedSubsidies.includes(sub.id) && (
              <TextField
                label="Enter Amount"
                variant="outlined"
                size="small"
                value={amounts[sub.id] || ''}
                onChange={handleAmountChange(sub.id)}
                sx={{ mt: 1, width: '150px' }}
                inputProps={{ inputMode: 'decimal' }}
              />
            )}
          </Box>
        ))}

        <Button
          variant="contained"
          color="primary"
          onClick={calculateSavings}
          disabled={selectedSubsidies.length === 0}
          sx={{ mt: 2, mr: 2 }}
        >
          Calculate Savings
        </Button>

        <Button
          variant="outlined"
          color="secondary"
          onClick={downloadPDF}
          disabled={!calculationResult}
          sx={{ mt: 2 }}
        >
          Download PDF
        </Button>

        {calculationResult && (
          <>
            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
              Calculation Summary
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Subsidy Name</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">Percentage</TableCell>
                    <TableCell align="right">Savings</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {calculationResult.breakdown.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="right">{item.amount.toFixed(2)}</TableCell>
                      <TableCell align="right">{item.percentage}%</TableCell>
                      <TableCell align="right">{item.savings.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>
                      Total Cost
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                      {calculationResult.totalCost.toFixed(2)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>
                      Total Savings
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                      {calculationResult.totalSavings.toFixed(2)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>
                      Final Cost After Subsidies
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                      {calculationResult.finalCost.toFixed(2)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default SubsidySelection;
