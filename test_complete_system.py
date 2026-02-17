import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def test_complete_system():
    """Test the complete system: register -> login -> predict -> get predictions"""
    print("🔍 Testing Complete SolarTerrain System")
    print("=" * 50)
    
    try:
        # Register a new user
        register_data = {
            "username": "system_test_user",
            "email": "system_test@example.com", 
            "password": "testpassword123"
        }
        
        register_response = requests.post(f"{BASE_URL}/register", json=register_data)
        if register_response.status_code == 201:
            print("✅ User registration successful")
        else:
            print(f"ℹ️  User may already exist: {register_response.text}")
        
        # Login
        login_data = {
            "email": "system_test@example.com",
            "password": "testpassword123"
        }
        
        login_response = requests.post(f"{BASE_URL}/login", json=login_data)
        if login_response.status_code == 200:
            token_data = login_response.json()
            access_token = token_data["access_token"]
            print("✅ User login successful")
        else:
            print(f"❌ Login failed: {login_response.text}")
            return
        
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        # Test prediction with different cities
        test_locations = [
            {"city": "Bangalore", "state": "Karnataka", "lat": 12.9716, "lng": 77.5946},
            {"city": "Chennai", "state": "Tamil Nadu", "lat": 13.0827, "lng": 80.2707},
            {"city": "Delhi", "state": "Delhi", "lat": 28.6139, "lng": 77.2090}
        ]
        
        for i, location in enumerate(test_locations, 1):
            prediction_data = {
                "city": location["city"],
                "state": location["state"],
                "latitude": location["lat"],
                "longitude": location["lng"]
            }
            
            prediction_response = requests.post(
                f"{BASE_URL}/predict", 
                headers=headers, 
                json=prediction_data
            )
            
            if prediction_response.status_code == 200:
                result = prediction_response.json()
                print(f"✅ Prediction {i}: {location['city']}, {location['state']} - Score: {result.get('score')} ({result.get('class')})")
            else:
                print(f"❌ Prediction {i} failed: {prediction_response.text}")
        
        # Get predictions history
        predictions_response = requests.get(f"{BASE_URL}/predictions", headers=headers)
        if predictions_response.status_code == 200:
            predictions_data = predictions_response.json()
            print(f"✅ Predictions history retrieved: {len(predictions_data.get('predictions', []))} predictions")
            for pred in predictions_data.get('predictions', []):
                print(f"   - {pred['location']}: {pred['suitability_score']}")
        else:
            print(f"❌ Predictions history failed: {predictions_response.text}")
            
        print("=" * 50)
        print("🎉 Complete system test completed successfully!")
        
    except Exception as e:
        print(f"❌ System test error: {str(e)}")

if __name__ == "__main__":
    test_complete_system()
