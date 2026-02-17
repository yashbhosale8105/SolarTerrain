import requests
import json

def test_predict_with_auth():
    """Test the predict endpoint with proper authentication"""

    # First, login to get a token - try different passwords
    login_credentials = [
        {"email": "test@example.com", "password": "testpass"},
        {"email": "test@example.com", "password": "testpassword123"},
        {"email": "test@example.com", "password": "Y@sh8105"},
        {"email": "test@example.com", "password": "testpassword"}
    ]

    try:
        # Try different login credentials
        token = None
        for login_data in login_credentials:
            print(f"Trying login with password: {login_data['password']}")
            login_response = requests.post("http://localhost:8000/login", json=login_data)
            print(f"Login status: {login_response.status_code}")

            if login_response.status_code == 200:
                token = login_response.json().get("access_token")
                print("✅ Got authentication token")
                break
            else:
                print(f"❌ Login failed: {login_response.text}")

        if token:

            # Now test the predict endpoint
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }

            # Test prediction for Mumbai
            predict_data = {
                "state": "Maharashtra",
                "city": "Mumbai"
            }

            predict_response = requests.post("http://localhost:8000/predict",
                                           headers=headers,
                                           json=predict_data)

            print(f"Predict status: {predict_response.status_code}")

            if predict_response.status_code == 200:
                prediction = predict_response.json()
                print("✅ Prediction successful!")
                print(f"Location: Maharashtra, Mumbai")
                print(f"Score: {prediction.get('score')}")
                print(f"Class: {prediction.get('class')}")
                print(f"Confidence: {prediction.get('confidence')}")
            else:
                print(f"❌ Prediction failed: {predict_response.text}")

        else:
            print(f"❌ Login failed: {login_response.text}")

    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Make sure it's running on port 8000")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_predict_with_auth()
