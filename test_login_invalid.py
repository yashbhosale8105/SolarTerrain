import requests

url = "http://127.0.0.1:8000/login"
data = {
    "email": "yashbhosale696@gmail.com",
    "password": "wrongpassword"
}

response = requests.post(url, json=data)

print("Status Code:", response.status_code)
try:
    print("Response:", response.json())
except ValueError:
    print("Response content is not in JSON format:", response.text)
