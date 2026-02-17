# Prediction Fix TODO

## Issues Identified
1. Location parsing in /predict endpoint is incorrect - state and city are swapped
2. Deprecation warning for fillna(method='ffill') in model preprocessing

## Steps to Fix
- [x] Fix location parsing in backend/main.py /predict endpoint
- [x] Update fillna to use .ffill() in ml_model/solar_suitability_model.py
- [x] Test the prediction endpoint after fixes
