import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def test_backend():
    print("🧪 Testing SolarTerrain Backend API")
    print("=" * 50)
    
    # Test registration
    print("1. Testing user registration...")
    register_data = {
        "username": "testuser",
        "email": "test@example.com",
        "password": "testpassword123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/register", json=register_data)
        if response.status_code == 201:
            print("✅ Registration successful")
        elif response.status_code == 400:
            print("ℹ️ User already exists (this is expected if running multiple times)")
        else:
            print(f"❌ Registration failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return False
    
    # Test login
    print("2. Testing user login...")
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
            print(f"   Token: {access_token[:20]}...")
        else:
            print(f"❌ Login failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Login error: {e}")
        return False
    
    # Test prediction with authentication
    print("3. Testing prediction with authentication...")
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
        if response.status_code == 200:
            prediction_result = response.json()
            print("✅ Prediction successful!")
            print(f"   Score: {prediction_result.get('score', 'N/A')}")
            print(f"   Classification: {prediction_result.get('class', 'N/A')}")
            print(f"   Confidence: {prediction_result.get('confidence', 'N/A')}")
        else:
            print(f"❌ Prediction failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Prediction error: {e}")
        return False
    
    # Test getting predictions history
    print("4. Testing predictions history...")
    try:
        response = requests.get(f"{BASE_URL}/predictions", headers=headers)
        if response.status_code == 200:
            predictions = response.json()
            print("✅ Predictions history retrieved")
            print(f"   Number of predictions: {len(predictions.get('predictions', []))}")
        else:
            print(f"❌ Predictions history failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"❌ Predictions history error: {e}")
    
    print("\n🎉 Backend testing completed successfully!")
    return True

if __name__ == "__main__":
    test_backend()
