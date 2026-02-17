import requests

def test_predict():
    url = "http://127.0.0.1:8000/predict"
    headers = {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJuZXd0ZXN0QGV4YW1wbGUuY29tIiwiZXhwIjoxNzU2MDc1Mjc0fQ.P7NxpJDRgxOzSKvii4V1E8rh4v50ZfjaLV67vXl0Vsc",  # Valid token
        "Content-Type": "application/json"
    }
    
    # Valid input data with all required features
    valid_data = {
        "Solar_Irradiance_kWh_m2": 5.0,  # Example value
        "Average_Temperature_C": 25.0,   # Example value
        "Annual_Rainfall_mm": 500.0,      # Example value
        "Wind_Speed_m_s": 3.0,            # Example value
        "Air_Quality_Index": 50,           # Example value
        "Elevation_m": 100,                # Example value
        "Slope_Degrees": 10,               # Example value
        "Aspect_Degrees": 180,             # Example value
        "Proximity_to_Grid_km": 1.0,       # Example value
        "Infrastructure_Score": 0.8,       # Example value
        "Population_Density_km2": 1000,    # Example value
        "GDP_per_Capita_Rs": 500000,      # Example value
        "Energy_Consumption_kWh": 3000,    # Example value
        "Cloud_Cover_Percentage": 20,      # Example value
        "ROI_Score": 0.15,                 # Example value
        "Land_Use_Type": 1,                # Example value
        "Government_Incentives": 1,         # Example value
        "Air_Pollution_Level": 30,          # Example value
        "Maintenance_Accessibility": 1      # Example value
    }
    
    response = requests.post(url, json=valid_data, headers=headers)
    print("Response for valid input:", response.json())
    
    # Invalid input data
    invalid_data = {
        "state": None,
        "city": "Los Angeles",
        "latitude": "invalid_latitude",
        "longitude": -118.2437
    }
    
    response = requests.post(url, json=invalid_data, headers=headers)
    print("Response for invalid input:", response.json())

if __name__ == "__main__":
    test_predict()
