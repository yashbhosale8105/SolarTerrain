import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def test_prediction_with_auth():
    try:
        # First try to register a new test user
        register_data = {
            "username": "testuser_new",
            "email": "test_new@example.com", 
            "password": "testpassword"
        }
        
        register_response = requests.post(f"{BASE_URL}/register", json=register_data)
        print(f"Register response: {register_response.status_code}")
        
        if register_response.status_code == 201:
            print("✅ New user registered successfully")
            login_data = {
                "email": "test_new@example.com",
                "password": "testpassword"
            }
        else:
            print(f"Register error (user may already exist): {register_response.text}")
            # Try with a different email
            login_data = {
                "email": "testuser@example.com",
                "password": "testpassword"
            }
        
        login_response = requests.post(f"{BASE_URL}/login", json=login_data)
        print(f"Login response: {login_response.status_code}")
        
        if login_response.status_code == 200:
            token_data = login_response.json()
            access_token = token_data["access_token"]
            print(f"Got access token: {access_token}")
            
            # Test prediction with authentication
            headers = {
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json"
            }
            
            prediction_data = {
                "city": "Mumbai",
                "state": "Maharashtra",
                "latitude": 19.0760,
                "longitude": 72.8777
            }
            
            prediction_response = requests.post(
                f"{BASE_URL}/predict", 
                headers=headers, 
                json=prediction_data
            )
            
            print(f"Prediction response status: {prediction_response.status_code}")
            if prediction_response.status_code == 200:
                result = prediction_response.json()
                print("✅ Prediction successful!")
                print(f"Score: {result.get('score')}")
                print(f"Class: {result.get('class')}")
                print("Report:")
                print(result.get('report', 'No report generated'))
            else:
                print(f"Prediction error: {prediction_response.text}")
        else:
            print(f"Login error: {login_response.text}")
            
    except Exception as e:
        print(f"Error during test: {str(e)}")

if __name__ == "__main__":
    test_prediction_with_auth()
