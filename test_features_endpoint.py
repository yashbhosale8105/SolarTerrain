import requests

# Test the features endpoint for Goa cities
base_url = "http://127.0.0.1:8000"

cities = ["Vasco da Gama", "Mapusa"]

for city in cities:
    url = f"{base_url}/features_by_location?state=Goa&city={city.replace(' ', '%20')}"
    print(f"Testing: {url}")
    try:
        response = requests.get(url)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            print("Success!")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Exception: {e}")
    print()
