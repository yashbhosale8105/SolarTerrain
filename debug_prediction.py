import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def debug_prediction():
    print("🔍 Debugging Prediction Response")
    print("=" * 40)
    
    # Login first
    login_data = {
        "email": "test@example.com",
        "password": "testpassword123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/login", json=login_data)
        if response.status_code == 200:
            token_data = response.json()
            access_token = token_data["access_token"]
            print("✅ Login successful")
        else:
            print(f"❌ Login failed: {response.status_code} - {response.text}")
            return
    except Exception as e:
        print(f"❌ Login error: {e}")
        return
    
    # Test prediction with authentication
    prediction_data = {
        "location": "Mumbai, Maharashtra",
        "Solar_Irradiance_kWh_m2": 5.2,
        "Average_Temperature_C": 27.5,
        "Annual_Rainfall_mm": 2428,
        "Wind_Speed_m_s": 3.2,
        "Air_Quality_Index": 156,
        "Elevation_m": 14,
        "Slope_Degrees": 2,
        "Aspect_Degrees": 180,
        "Proximity_to_Grid_km": 0.5,
        "Infrastructure_Score": 85,
        "Population_Density_km2": 21000,
        "GDP_per_Capita_Rs": 450000,
        "Energy_Consumption_kWh": 1800,
        "Cloud_Cover_Percentage": 45,
        "ROI_Score": 78,
        "Land_Use_Type": "Urban",
        "Government_Incentives": "High",
        "Air_Pollution_Level": "High",
        "Maintenance_Accessibility": "Excellent"
    }
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/predict", json=prediction_data, headers=headers)
        print(f"Response Status: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        print(f"Response Content: {response.text}")
        
        if response.status_code == 200:
            try:
                prediction_result = response.json()
                print("\n✅ Prediction successful!")
                print(f"Full response: {json.dumps(prediction_result, indent=2)}")
            except:
                print("❌ Could not parse JSON response")
        else:
            print(f"❌ Prediction failed: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Prediction error: {e}")

if __name__ == "__main__":
    debug_prediction()
