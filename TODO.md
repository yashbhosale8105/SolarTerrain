# TODO for Adding Predictions for All States and Cities

## Backend
- [x] Remove limitation on states_with_no_predictions in `backend/add_all_city_predictions.py`.
- [ ] Ensure predictions are generated for all states and cities in `indiaStatesCities`.
- [ ] Handle cases where features are missing gracefully, possibly by improving dataset or fallback logic.

## Frontend
- [ ] Verify frontend uses the updated list of states and cities for displaying predictions.
- [ ] Ensure predictions display correctly for all states and cities.

## Testing
- [ ] Critical-path testing:
  - Verify predictions exist for key states and cities previously excluded.
  - Verify frontend displays predictions correctly for these states.
- [ ] Thorough testing:
  - Full coverage of all states and cities in backend prediction generation.
  - Full coverage of frontend display and interaction for all states and cities.
  - Test edge cases and error handling.

## Follow-up
- [ ] After testing, incorporate any bug fixes or improvements.
- [ ] Confirm with user for final acceptance.
