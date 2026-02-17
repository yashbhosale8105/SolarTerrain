import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_password_reset():
    print("Testing Password Reset Functionality")
    print("=" * 50)

    # Test 1: Request password reset for existing user
    print("\n1. Testing password reset request for existing user (test@example.com)")
    try:
        response = requests.post(
            f"{BASE_URL}/request-password-reset",
            json={"email": "test@example.com"}
        )
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {data}")
            print("✅ Password reset request successful")
        else:
            print(f"❌ Password reset request failed: {response.text}")
    except Exception as e:
        print(f"❌ Error: {e}")

    # Test 2: Request password reset for non-existing user
    print("\n2. Testing password reset request for non-existing user")
    try:
        response = requests.post(
            f"{BASE_URL}/request-password-reset",
            json={"email": "nonexistent@example.com"}
        )
        print(f"Status Code: {response.status_code}")
        if response.status_code == 404:
            print("✅ Correctly rejected non-existing user")
        else:
            print(f"❌ Unexpected response: {response.text}")
    except Exception as e:
        print(f"❌ Error: {e}")

    # Test 3: Test reset password with invalid token
    print("\n3. Testing password reset with invalid token")
    try:
        response = requests.post(
            f"{BASE_URL}/reset-password",
            json={"token": "invalid-token", "new_password": "newpassword123"}
        )
        print(f"Status Code: {response.status_code}")
        if response.status_code == 400:
            print("✅ Correctly rejected invalid token")
        else:
            print(f"❌ Unexpected response: {response.text}")
    except Exception as e:
        print(f"❌ Error: {e}")

    print("\n" + "=" * 50)
    print("Password reset testing completed!")
    print("Note: To test valid token reset, you would need to:")
    print("1. Check the email sent to test@example.com")
    print("2. Extract the token from the reset link")
    print("3. Use that token to call /reset-password endpoint")

if __name__ == "__main__":
    test_password_reset()
