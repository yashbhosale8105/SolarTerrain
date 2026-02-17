import { useState, useMemo, useCallback } from 'react';

const useSubsidyCalculator = (subsidies) => {
  const [calculatorData, setCalculatorData] = useState({
    systemSize: '',
    totalCost: '',
    selectedSubsidies: []
  });
  const [savings, setSavings] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [calculationSteps, setCalculationSteps] = useState([]);

  // Real-time savings calculation using useMemo
  const realTimeSavings = useMemo(() => {
    if (calculatorData.selectedSubsidies.length === 0) return 0;

    const systemSize = parseFloat(calculatorData.systemSize) || 0;
    const totalCost = parseFloat(calculatorData.totalCost) || 0;
    if (totalCost === 0) return 0;

    let totalSavings = 0;

    calculatorData.selectedSubsidies.forEach(subsidyId => {
      const subsidy = subsidies.find(s => s.id === subsidyId);
        if (subsidy) {
          const amountStr = subsidy.amount.toLowerCase();

          // Improved parsing for ranges and descriptive text
          let percentage = 0;
          let fixedAmount = 0;
          let perKwAmount = 0;

          // Try to extract percentage range or single percentage
          const percentageMatch = amountStr.match(/(\d+(\.\d+)?)\s*-\s*(\d+(\.\d+)?)%/);
          if (percentageMatch) {
            // Use average of range
            percentage = (parseFloat(percentageMatch[1]) + parseFloat(percentageMatch[3])) / 2;
          } else {
            // Single percentage
            const singlePercentageMatch = amountStr.match(/(\d+(\.\d+)?)%/);
            if (singlePercentageMatch) {
              percentage = parseFloat(singlePercentageMatch[1]);
            }
          }

          if (percentage > 0) {
            totalSavings += totalCost * (percentage / 100);
          } else if (amountStr.includes('₹') || amountStr.includes('lakhs') || amountStr.includes('crores')) {
            // Extract fixed amount with commas and decimals
            const fixedAmountMatch = amountStr.match(/₹?\s*([\d,]+(\.\d+)?)/);
            if (fixedAmountMatch) {
              fixedAmount = parseFloat(fixedAmountMatch[1].replace(/,/g, '')) || 0;
              if (amountStr.includes('lakhs')) {
                fixedAmount *= 100000;
              } else if (amountStr.includes('crores')) {
                fixedAmount *= 10000000;
              }
            }
            totalSavings += fixedAmount;
          } else if (amountStr.includes('per kw') || amountStr.includes('per kwp')) {
            const perKwMatch = amountStr.match(/([\d.]+)/);
            if (perKwMatch) {
              perKwAmount = parseFloat(perKwMatch[1]) || 0;
            }
            totalSavings += perKwAmount * systemSize;
          } else {
            // Fallback to hardcoded logic for known schemes
            if (subsidy.name.includes('MNRE')) {
              totalSavings += totalCost * 0.4;
            } else if (subsidy.name.includes('PM-KUSUM')) {
              totalSavings += totalCost * 0.9;
            } else {
              totalSavings += totalCost * 0.2;
            }
          }
        }
    });

    // Cap savings at total cost
    return Math.min(totalSavings, totalCost);
  }, [calculatorData, subsidies]);

  const handleSubsidySelection = useCallback((subsidyId) => {
    setCalculatorData(prev => ({
      ...prev,
      selectedSubsidies: prev.selectedSubsidies.includes(subsidyId)
        ? prev.selectedSubsidies.filter(id => id !== subsidyId)
        : [...prev.selectedSubsidies, subsidyId]
    }));
  }, []);

  const calculateSavings = useCallback(async () => {
    if (calculatorData.selectedSubsidies.length === 0) {
      return { success: false, message: 'Please select at least one subsidy to calculate savings' };
    }

    setIsCalculating(true);
    setCurrentStep(0);
    setSavings(0);

    const steps = [
      { message: '🔍 Analyzing system specifications...', duration: 1000 },
      { message: '📊 Calculating base subsidy amounts...', duration: 1500 },
      { message: '⚡ Processing selected subsidies...', duration: 1200 },
      { message: '💰 Computing total savings...', duration: 1000 },
      { message: '✅ Finalizing results...', duration: 800 }
    ];

    setCalculationSteps(steps);

    // Execute steps sequentially
    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(i);
      await new Promise(resolve => setTimeout(resolve, steps[i].duration));

      if (i === steps.length - 1) { // On final step
        setSavings(realTimeSavings);
      }
    }

    setIsCalculating(false);
    return { success: true, savings: realTimeSavings };
  }, [calculatorData.selectedSubsidies, realTimeSavings]);

  const updateCalculatorData = useCallback((field, value) => {
    setCalculatorData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const resetCalculator = useCallback(() => {
    setCalculatorData({ systemSize: '', totalCost: '', selectedSubsidies: [] });
    setSavings(0);
    setIsCalculating(false);
    setCurrentStep(0);
    setCalculationSteps([]);
  }, []);

  // Get breakdown of savings by subsidy
  const savingsBreakdown = useMemo(() => {
    if (calculatorData.selectedSubsidies.length === 0) return [];

    const totalCost = parseFloat(calculatorData.totalCost) || 0;
    const systemSize = parseFloat(calculatorData.systemSize) || 0;

    return calculatorData.selectedSubsidies.map(subsidyId => {
      const subsidy = subsidies.find(s => s.id === subsidyId);
      if (!subsidy) return null;

      let subsidySavings = 0;
      const amountStr = subsidy.amount.toLowerCase();

      if (amountStr.includes('%')) {
        const percentage = parseFloat(amountStr.replace(/[^\d.]/g, '')) || 0;
        subsidySavings = totalCost * (percentage / 100);
      } else if (amountStr.includes('₹') || amountStr.includes('lakhs') || amountStr.includes('crores')) {
        subsidySavings = parseFloat(amountStr.replace(/[^\d.,]/g, '').replace(',', '')) || 0;
        if (amountStr.includes('lakhs')) {
          subsidySavings *= 100000;
        } else if (amountStr.includes('crores')) {
          subsidySavings *= 10000000;
        }
      } else if (amountStr.includes('per kw') || amountStr.includes('per kwp')) {
        const perKwAmount = parseFloat(amountStr.replace(/[^\d.]/g, '')) || 0;
        subsidySavings = perKwAmount * systemSize;
      } else {
        // Fallback logic
        if (subsidy.name.includes('MNRE')) {
          subsidySavings = totalCost * 0.4;
        } else if (subsidy.name.includes('PM-KUSUM')) {
          subsidySavings = totalCost * 0.9;
        } else {
          subsidySavings = totalCost * 0.2;
        }
      }

      return {
        id: subsidy.id,
        name: subsidy.name,
        amount: subsidy.amount,
        savings: Math.min(subsidySavings, totalCost),
        percentage: totalCost > 0 ? ((subsidySavings / totalCost) * 100).toFixed(1) : 0
      };
    }).filter(Boolean);
  }, [calculatorData, subsidies]);

  return {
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
  };
};

export default useSubsidyCalculator;
