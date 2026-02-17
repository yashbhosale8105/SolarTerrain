# Subsidy Flow Update TODO

## Tasks
- [x] Move state and city selection to the top of the page
- [x] Add city dropdown that populates based on selected state
- [x] Show detailed user details form only after state and city are selected
- [x] Add new form fields: Full Name, Address, Mobile Number, Email, Electricity Consumer Number, Solar System Capacity, Bank Account Number, IFSC, System Size, Total Cost
- [x] Add file upload fields for Aadhaar and Latest Electricity Bill
- [x] Add form validation for all fields
- [x] Modify form submission to trigger subsidy calculation instead of application
- [x] Display calculation results after form submission
- [x] Hide subsidies list until after calculation or integrate into flow
- [x] Test the complete flow

## Files to Edit
- solarterrain-frontend/src/pages/Subsidies.js

## Notes
- Use existing useSubsidyCalculator hook for calculations
- Auto-select all available subsidies for the state during calculation
- Show results in the existing results section
