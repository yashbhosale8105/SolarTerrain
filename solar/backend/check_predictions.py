import sqlite3
import os

def check_predictions(db_path='solarterrain.db', user_id=None):
    db_path = os.path.join(os.path.dirname(__file__), db_path)
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("PRAGMA table_info(predictions);")
    columns = [col[1] for col in cursor.fetchall()]
    
    if user_id is not None:
        cursor.execute("SELECT * FROM predictions WHERE user_id = ?", (user_id,))
    else:
        cursor.execute("SELECT * FROM predictions;")
    predictions = cursor.fetchall()
    
    conn.close()
    return columns, predictions

if __name__ == "__main__":
    # Set user_id to filter by user, or None to show all
    user_id = None  # e.g., user_id = 1
    columns, predictions = check_predictions(user_id=user_id)
    print("Predictions in the database:")
    print(" | ".join(columns))
    for prediction in predictions:
        print(" | ".join(str(x) for x in prediction))
    print(f"\nTotal predictions found: {len(predictions)}")