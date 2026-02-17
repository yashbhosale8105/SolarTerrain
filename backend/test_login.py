import requests

def test_login():
    url = "http://localhost:8000/login"
    payload = {
        "email": "test@example.com",
        "password": "Y@sh8105"
    }
    
    response = requests.post(url, json=payload)
    
    if response.status_code == 200:
        print("Login successful:", response.json())
    else:
        print("Login failed:", response.status_code, response.text)

if __name__ == "__main__":
    test_login()
