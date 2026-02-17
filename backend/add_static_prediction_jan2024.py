import sqlite3
import os
from datetime import datetime

def add_static_prediction():
    db_path = os.path.join(os.path.dirname(__file__), 'solarterrain.db')
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Static prediction data for January 2024
    user_id = 1
    location = "Sample Location Jan 2024"
    suitability_score = 75.0
    created_at = datetime(2024, 1, 15, 12, 0, 0)  # January 15, 2024 at noon

    # Insert the static prediction record
    cursor.execute('''
        INSERT INTO predictions (user_id, location, suitability_score, created_at)
        VALUES (?, ?, ?, ?)
    ''', (user_id, location, suitability_score, created_at))

    conn.commit()
    conn.close()
    print("Static prediction for January 2024 added successfully.")

if __name__ == "__main__":
    add_static_prediction()
