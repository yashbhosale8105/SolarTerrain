import requests

def test_predictions_direct():
    print("Testing /predictions endpoint directly...")
    
    # Test without authentication first
    try:
        response = requests.get("http://localhost:8000/predictions")
        print(f"Response without auth: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Error without auth: {e}")
    
    # Test with authentication
    try:
        # First login to get token
        login_response = requests.post(
            "http://localhost:8000/login",
            json={"email": "test@example.com", "password": "testpassword123"}
        )
        
        if login_response.status_code == 200:
            token = login_response.json()["access_token"]
            print(f"✅ Login successful, token: {token}")
            
            # Now test predictions endpoint
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            predictions_response = requests.get(
                "http://localhost:8000/predictions",
                headers=headers
            )
            
            print(f"Predictions response: {predictions_response.status_code} - {predictions_response.text}")
        else:
            print(f"❌ Login failed: {login_response.status_code} - {login_response.text}")
            
    except Exception as e:
        print(f"Error with auth: {e}")

if __name__ == "__main__":
    test_predictions_direct()
