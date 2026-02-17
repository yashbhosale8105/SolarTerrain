import requests
import json

# Test the predictions endpoint structure
url = "http://localhost:8000/predictions"

# You'll need to get a valid token first by logging in
# For now, let's just check what the structure should be based on the database_updated.py

print("Based on database_updated.py, the backend should return:")
print("- An array of prediction objects directly (not wrapped in {predictions: [...]})")
print("- Each prediction object has: id, user_id, location, suitability_score, created_at")
print("- The frontend was expecting data.predictions but should now expect data directly")

# Let's also check what the actual database contains
import sqlite3

conn = sqlite3.connect('backend/solarterrain.db')
cursor = conn.cursor()
cursor.execute('SELECT * FROM predictions')
predictions = cursor.fetchall()
conn.close()

print(f"\nDatabase contains {len(predictions)} predictions:")
for pred in predictions:
    print(f"ID: {pred[0]}, User ID: {pred[1]}, Location: {pred[2]}, Score: {pred[3]}, Created: {pred[4]}")
