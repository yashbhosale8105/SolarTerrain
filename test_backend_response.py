import requests
import json

# Test the backend predictions endpoint
url = "http://localhost:8000/predictions"

# Try to get predictions without auth first to see the response structure
try:
    response = requests.get(url)
    print(f"Response without auth: Status {response.status_code}")
    print(f"Response content: {response.text}")
except Exception as e:
    print(f"Error without auth: {e}")

print("\n" + "="*50)

# Let's also test the reports endpoint which might have a different structure
reports_url = "http://localhost:8000/reports/history"
try:
    response = requests.get(reports_url)
    print(f"Reports endpoint without auth: Status {response.status_code}")
    print(f"Response content: {response.text}")
except Exception as e:
    print(f"Error with reports endpoint: {e}")
