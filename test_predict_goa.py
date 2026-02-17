import requests

# Test the predict endpoint for Goa cities
base_url = "http://127.0.0.1:8000"

# First, we need to login to get a token
login_data = {
    "email": "test@example.com",
    "password": "testpass"
}

login_response = requests.post(f"{base_url}/login", json=login_data)
if login_response.status_code == 200:
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Test prediction for Vasco da Gama
    predict_data = {
        "state": "Goa",
        "city": "Vasco da Gama"
    }

    print("Testing prediction for Vasco da Gama, Goa...")
    response = requests.post(f"{base_url}/predict", json=predict_data, headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print(f"Score: {result['score']}")
        print(f"Class: {result['class']}")
        print(f"Confidence: {result['confidence']}")
        print("✅ Prediction successful!")
    else:
        print(f"Error: {response.text}")

    # Test prediction for Mapusa
    predict_data2 = {
        "state": "Goa",
        "city": "Mapusa"
    }

    print("\nTesting prediction for Mapusa, Goa...")
    response2 = requests.post(f"{base_url}/predict", json=predict_data2, headers=headers)
    print(f"Status: {response2.status_code}")
    if response2.status_code == 200:
        result2 = response2.json()
        print(f"Score: {result2['score']}")
        print(f"Class: {result2['class']}")
        print(f"Confidence: {result2['confidence']}")
        print("✅ Prediction successful!")
    else:
        print(f"Error: {response2.text}")

else:
    print("Login failed, cannot test prediction")
