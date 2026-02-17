import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def test_reports_endpoint():
    print("🔍 Testing Reports/History Endpoint")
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
    
    # Test reports/history endpoint
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/reports/history", headers=headers)
        print(f"Response Status: {response.status_code}")
        
        if response.status_code == 200:
            reports_data = response.json()
            print(f"✅ Reports fetched successfully!")
            print(f"Number of reports: {len(reports_data)}")
            print(f"Reports data: {json.dumps(reports_data, indent=2)}")
        else:
            print(f"❌ Reports fetch failed: {response.status_code}")
            print(f"Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Reports error: {e}")

if __name__ == "__main__":
    test_reports_endpoint()
