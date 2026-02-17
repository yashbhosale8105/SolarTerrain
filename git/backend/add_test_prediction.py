rimport sqlite3

def add_test_prediction():
    db_path = 'backend/solarterrain.db'
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Test predictions for multiple users (user_ids 1-8)
    test_predictions = [
        (1, 'Mumbai, Maharashtra', 85.5),
        (1, 'Delhi, Delhi', 78.2),
        (1, 'Bangalore, Karnataka', 92.1),
        (2, 'Pune, Maharashtra', 88.7),
        (2, 'Chennai, Tamil Nadu', 76.4),
        (2, 'Hyderabad, Telangana', 89.3),
        (3, 'Kolkata, West Bengal', 82.9),
        (3, 'Ahmedabad, Gujarat', 91.2),
        (3, 'Jaipur, Rajasthan', 84.6),
        (4, 'Lucknow, Uttar Pradesh', 79.8),
        (4, 'Bhubaneswar, Odisha', 87.5),
        (5, 'Thiruvananthapuram, Kerala', 81.3),
        (5, 'Indore, Madhya Pradesh', 90.4),
        (6, 'Nagpur, Maharashtra', 83.7),
        (6, 'Vadodara, Gujarat', 88.9),
        (7, 'Coimbatore, Tamil Nadu', 77.1),
        (7, 'Mysore, Karnataka', 93.2),
        (8, 'Surat, Gujarat', 86.0),
        (8, 'Visakhapatnam, Andhra Pradesh', 80.5),
        (8, 'Bhopal, Madhya Pradesh', 89.7)
    ]
    
    inserted = 0
    for user_id, location, score in test_predictions:
        try:
            cursor.execute('''
                INSERT INTO predictions (user_id, location, suitability_score, created_at)
                VALUES (?, ?, ?, CURRENT_TIMESTAMP)
            ''', (user_id, location, score))
            inserted += 1
        except sqlite3.IntegrityError:
            # Skip if duplicate or user doesn't exist
            pass
    
    conn.commit()
    conn.close()
    print(f"Added {inserted} test predictions successfully for users 1-8.")

if __name__ == "__main__":
    add_test_prediction()
