import csv
import sqlite3
from database import Database

def fix_unknown_locations():
    db = Database()
    conn = sqlite3.connect(db.db_path)
    cursor = conn.cursor()

    # Create locations table if it doesn't exist
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS locations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            state TEXT NOT NULL,
            city TEXT NOT NULL,
            UNIQUE(state, city)
        )
    ''')

    # Load known locations from the additions dataset
    with open('dataset/solar_suitability_dataset_additions.csv', newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            state = row['State']
            city = row['City']

            # Check if location exists in the database
            cursor.execute("SELECT id FROM locations WHERE state = ? AND city = ?", (state, city))
            result = cursor.fetchone()
            if not result:
                # Insert missing location
                cursor.execute("INSERT INTO locations (state, city) VALUES (?, ?)", (state, city))
                print(f"Inserted missing location: {city}, {state}")

    conn.commit()
    cursor.close()
    conn.close()

if __name__ == "__main__":
    fix_unknown_locations()
