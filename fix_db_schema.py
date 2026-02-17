import sqlite3
import os

def fix_subsidies_table():
    db_path = 'backend/solarterrain.db'
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Check current schema
    cursor.execute('PRAGMA table_info(subsidies)')
    schema = cursor.fetchall()
    columns = [col[1] for col in schema]

    print("Current subsidies table columns:", columns)

    # Add state column if it doesn't exist
    if 'state' not in columns:
        print("Adding 'state' column to subsidies table...")
        cursor.execute('ALTER TABLE subsidies ADD COLUMN state TEXT NOT NULL DEFAULT "All States"')
        print("Added 'state' column.")

    # Check if we need to update existing data
    cursor.execute('SELECT COUNT(*) FROM subsidies WHERE state IS NULL OR state = ""')
    count = cursor.fetchone()[0]
    if count > 0:
        print(f"Updating {count} records to have default state 'All States'")
        cursor.execute('UPDATE subsidies SET state = "All States" WHERE state IS NULL OR state = ""')

    conn.commit()
    conn.close()
    print("Database schema fixed.")

if __name__ == "__main__":
    fix_subsidies_table()
