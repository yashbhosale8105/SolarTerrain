import requests

# Test the Maharashtra subsidies endpoint
url = "http://localhost:8000/subsidies/Maharashtra"
response = requests.get(url)

print(f"Status Code: {response.status_code}")
if response.status_code == 200:
    data = response.json()
    print(f"Number of subsidies returned: {len(data['subsidies'])}")
    for subsidy in data['subsidies']:
        print(f"- {subsidy['name']} (State: {subsidy['state']})")
else:
    print(f"Error: {response.text}")
