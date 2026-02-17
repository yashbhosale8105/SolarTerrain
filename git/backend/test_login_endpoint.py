import requests
import json

def test_login():
    url = "http://localhost:8000/login"
    headers = {"Content-Type": "application/json"}
    
    # Test with testuser credentials
    data = {
        "email": "test@example.com",
        "password": "testpassword"  # This is a guess, replace with actual password
    }
    
    try:
        response = requests.post(url, headers=headers, data=json.dumps(data))
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except requests.exceptions.ConnectionError:
        print("Connection error: Make sure the backend server is running on port 8000")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_login()
