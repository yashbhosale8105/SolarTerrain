# Subsidy Flow Update Implementation Steps

## Tasks
- [ ] Remove the commented-out Application Form Section
- [ ] Update formData state to include all required fields: name, email, phone, address, electricityConsumerNumber, systemCapacity, bankAccountNumber, ifsc, aadhaar, electricityBill, systemSize, totalCost, state, city
- [ ] Move state and city selection to always be at the top of the page
- [ ] Add city dropdown that populates based on selected state
- [ ] Set showForm to true only after both state and city are selected
- [ ] Uncomment and update the Application Form Section with all new fields, including file upload fields for Aadhaar and Electricity Bill
- [ ] Add comprehensive form validation for all fields
- [ ] Modify form submission to trigger subsidy calculation using handleCalculatorSubmit
- [ ] Display calculation results after form submission
- [ ] Hide subsidies list until after calculation results are shown
- [ ] Fix any syntax or logical errors in the code
- [ ] Test the complete flow

## Files to Edit
- solarterrain-frontend/src/pages/Subsidies.js

## Notes
- Use existing useSubsidyCalculator hook for calculations
- Auto-select all available subsidies for the state during calculation
- Show results in the existing results section
- Ensure proper error handling and user feedback
