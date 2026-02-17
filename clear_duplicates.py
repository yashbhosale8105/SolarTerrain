#!/usr/bin/env python3
"""
Script to clear duplicate predictions from the backend
"""

import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def login_user(username, password):
    """Login user and get token"""
    url = f"{BASE_URL}/login"
    data = {
        "username": username,
        "password": password
    }
    response = requests.post(url, data=data)
    if response.status_code == 200:
        return response.json()["access_token"]
    return None

def clear_predictions(token):
    """Clear predictions for a user"""
    url = f"{BASE_URL}/debug/clear-predictions"
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = requests.delete(url, headers=headers)
    return response.status_code == 200

def main():
    print("🧹 Clearing Duplicate Predictions")
    print("=" * 40)
    
    # Test with both users
    users = [
        ("john_doe", "password123"),
        ("jane_smith", "password456")
    ]
    
    for username, password in users:
        print(f"\n👤 Clearing predictions for {username}")
        token = login_user(username, password)
        if token:
            if clear_predictions(token):
                print(f"✅ Cleared predictions for {username}")
            else:
                print(f"❌ Failed to clear predictions for {username}")
        else:
            print(f"❌ Could not login {username}")
    
    print("\n🎉 Duplicate clearing completed!")

if __name__ == "__main__":
    main() 