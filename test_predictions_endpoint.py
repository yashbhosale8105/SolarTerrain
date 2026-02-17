import requests
import json

def test_predictions_endpoint():
    """Test the predictions endpoint to see if it returns proper JSON"""

    # First, let's try to login to get a token
    login_data = {
        "email": "test@example.com",
        "password": "testpass"
    }

    try:
        # Try to login
        login_response = requests.post("http://localhost:8000/login", json=login_data)
        print(f"Login status: {login_response.status_code}")

        if login_response.status_code == 200:
            token = login_response.json().get("access_token")
            print(f"Got token: {token}")

            # Now test the predictions endpoint
            headers = {"Authorization": f"Bearer {token}"}
            predictions_response = requests.get("http://localhost:8000/predictions", headers=headers)

            print(f"Predictions status: {predictions_response.status_code}")

            if predictions_response.status_code == 200:
                predictions_data = predictions_response.json()
                print("✅ Success! Predictions endpoint working correctly")
                print(f"Number of predictions: {len(predictions_data.get('predictions', []))}")

                # Show first prediction if available
                predictions = predictions_data.get('predictions', [])
                if predictions:
                    print(f"First prediction: {predictions[0]}")
                    print(f"Type of suitability_score: {type(predictions[0].get('suitability_score'))}")
            else:
                print(f"❌ Error: {predictions_response.text}")
        else:
            print(f"❌ Login failed: {login_response.text}")

    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Make sure it's running on port 8000")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_predictions_endpoint()
