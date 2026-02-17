# TODO: Fix Subsidy Calculation in Form

## Steps:

- [ ] Edit solarterrain-frontend/src/pages/Subsidies.js:
  - Update the main subsidy form's onSubmit to use handleCalculatorSubmit instead of handleFormSubmit.
  - In the results section, replace formData.totalCost with calculatorData.totalCost for consistency in calculations and displays.
  - Add a check in handleCalculatorSubmit: if no subsidies available for the state, show error snackbar and prevent calculation.

- [ ] Verify the changes by running the frontend and testing the form submission for Maharashtra state.

- [ ] If subsidies data is missing, investigate backend (e.g., run update_maharashtra_subsidy.py or seed_subsidies.py).

- [ ] Update this TODO with progress and close when fixed.
