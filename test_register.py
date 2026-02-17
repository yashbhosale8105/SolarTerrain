import requests

def test_register():
    url = "http://127.0.0.1:8000/register"
    user_data = {
        "username": "newtestuser",
        "email": "newtest@example.com",  # Use a unique email
        "password": "testpassword123"    # Use a secure password
    }
    
    response = requests.post(url, json=user_data)
    if response.ok:
        print("Registration successful:", response.json())
    else:
        print("Registration failed:", response.json())

if __name__ == "__main__":
    test_register()
