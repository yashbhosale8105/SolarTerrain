import requests
import json

def test_prediction_fix():
    """Test the fixed prediction endpoint with state and city inputs"""
    url = "http://127.0.0.1:8000/predict"
    
    # First, get a valid token by logging in
    login_url = "http://127.0.0.1:8000/login"
    login_data = {
        "email": "newtest@example.com",
        "password": "testpassword123"
    }
    
    try:
        login_response = requests.post(login_url, json=login_data)
        if login_response.status_code == 200:
            token = login_response.json()["access_token"]
            print(f"✅ Login successful, token: {token[:20]}...")
        else:
            print(f"❌ Login failed: {login_response.status_code}")
            print(login_response.text)
            return
    except Exception as e:
        print(f"❌ Login error: {e}")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Test with a city that exists in the dataset
    test_data = {
        "state": "Odisha",
        "city": "Bhubaneswar",
        "latitude": 20.2961,
        "longitude": 85.8245
    }
    
    print(f"🔍 Testing prediction for: {test_data['city']}, {test_data['state']}")
    
    try:
        response = requests.post(url, json=test_data, headers=headers)
        print(f"✅ Response status: {response.status_code}")
        print(f"✅ Response data: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200 and 'score' in response.json():
            print("🎉 Prediction successful! The fix is working.")
        else:
            print("❌ Prediction failed or unexpected response format")
            
    except Exception as e:
        print(f"❌ Prediction request error: {e}")

if __name__ == "__main__":
    test_prediction_fix()
