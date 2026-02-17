#!/usr/bin/env python3
"""
Test script to verify user-specific predictions
"""

import requests
import json

# Base URL
BASE_URL = "http://localhost:8000"

def register_user(username, email, password):
    """Register a new user"""
    url = f"{BASE_URL}/register"
    data = {
        "username": username,
        "email": email,
        "password": password
    }
    response = requests.post(url, json=data)
    return response.status_code == 200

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

def make_prediction(token, latitude, longitude):
    """Make a prediction with authentication"""
    url = f"{BASE_URL}/predict"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    data = {
        "latitude": latitude,
        "longitude": longitude
    }
    response = requests.post(url, json=data, headers=headers)
    if response.status_code == 200:
        return response.json()
    return None

def get_history(token):
    """Get user's prediction history"""
    url = f"{BASE_URL}/reports/history"
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = requests.get(url, headers=headers)
    if response.status_code == 200:
        return response.json()
    return []

def test_user_specific_predictions():
    """Test that different users have different predictions"""
    print("🧪 Testing User-Specific Predictions")
    print("=" * 50)
    
    # Test User 1
    print("\n👤 Testing User 1 (john_doe)")
    if register_user("john_doe", "john@example.com", "password123"):
        print("✅ User 1 registered successfully")
    else:
        print("⚠️  User 1 registration failed (might already exist)")
    
    token1 = login_user("john_doe", "password123")
    if token1:
        print("✅ User 1 logged in successfully")
        
        # Make predictions for user 1
        pred1 = make_prediction(token1, 19.0760, 72.8777)  # Mumbai
        pred2 = make_prediction(token1, 12.9716, 77.5946)  # Bangalore
        
        print(f"📍 Mumbai prediction: {pred1}")
        print(f"📍 Bangalore prediction: {pred2}")
        
        history1 = get_history(token1)
        print(f"📊 User 1 history: {len(history1)} predictions")
    else:
        print("❌ User 1 login failed")
    
    # Test User 2
    print("\n👤 Testing User 2 (jane_smith)")
    if register_user("jane_smith", "jane@example.com", "password456"):
        print("✅ User 2 registered successfully")
    else:
        print("⚠️  User 2 registration failed (might already exist)")
    
    token2 = login_user("jane_smith", "password456")
    if token2:
        print("✅ User 2 logged in successfully")
        
        # Make predictions for user 2
        pred3 = make_prediction(token2, 28.7041, 77.1025)  # Delhi
        pred4 = make_prediction(token2, 22.5726, 88.3639)  # Kolkata
        
        print(f"📍 Delhi prediction: {pred3}")
        print(f"📍 Kolkata prediction: {pred4}")
        
        history2 = get_history(token2)
        print(f"📊 User 2 history: {len(history2)} predictions")
    else:
        print("❌ User 2 login failed")
    
    # Verify isolation
    print("\n🔍 Verifying User Data Isolation")
    print("=" * 30)
    
    if token1 and token2:
        history1_again = get_history(token1)
        history2_again = get_history(token2)
        
        print(f"User 1 has {len(history1_again)} predictions")
        print(f"User 2 has {len(history2_again)} predictions")
        
        if len(history1_again) == 2 and len(history2_again) == 2:
            print("✅ User data isolation working correctly!")
        else:
            print("❌ User data isolation failed!")
    
    print("\n🎉 Test completed!")

if __name__ == "__main__":
    test_user_specific_predictions() 