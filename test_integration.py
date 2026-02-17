import requests
import json

# Test login to get token
login_data = {'username': 'test@example.com', 'password': 'password'}
login_response = requests.post('http://localhost:8000/token', data=login_data)
if login_response.status_code == 200:
    token = login_response.json()['access_token']
    print('Login successful, token:', token[:20] + '...')

    # Test prediction
    prediction_data = {
        'location': 'Test City, Test State',
        'Solar_Irradiance_kWh_m2': 5.2,
        'Average_Temperature_C': 27.5,
        'Annual_Rainfall_mm': 2428,
        'Wind_Speed_m_s': 3.2,
        'Air_Quality_Index': 156,
        'Elevation_m': 14,
        'Slope_Degrees': 2,
        'Aspect_Degrees': 180,
        'Proximity_to_Grid_km': 0.5,
        'Infrastructure_Score': 85,
        'Population_Density_km2': 21000,
        'GDP_per_Capita_Rs': 450000,
        'Energy_Consumption_kWh': 1800,
        'Cloud_Cover_Percentage': 45,
        'ROI_Score': 78,
        'Land_Use_Type': 'Urban',
        'Government_Incentives': 'High',
        'Air_Pollution_Level': 'High',
        'Maintenance_Accessibility': 'Excellent'
    }

    headers = {'Authorization': f'Bearer {token}'}
    pred_response = requests.post('http://localhost:8000/predict', json=prediction_data, headers=headers)
    print('Prediction response status:', pred_response.status_code)
    if pred_response.status_code == 200:
        pred_data = pred_response.json()
        print('Prediction score:', pred_data.get('score'))

        # Test fetch predictions
        fetch_response = requests.get('http://localhost:8000/predictions', headers=headers)
        print('Fetch predictions status:', fetch_response.status_code)
        if fetch_response.status_code == 200:
            fetch_data = fetch_response.json()
            print('Predictions count:', len(fetch_data.get('predictions', [])))
            if fetch_data.get('predictions'):
                print('Latest prediction:', fetch_data['predictions'][0])
        else:
            print('Fetch failed:', fetch_response.text)
    else:
        print('Prediction failed:', pred_response.text)
else:
    print('Login failed:', login_response.text)
