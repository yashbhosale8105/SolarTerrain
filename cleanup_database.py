import sqlite3
import os

def cleanup_database():
    # Connect to database
    db_path = os.path.join('backend', 'solarterrain.db')
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Find and delete corrupted predictions (those with bytes objects)
    cursor.execute('SELECT id, location, suitability_score FROM predictions WHERE typeof(suitability_score) = "blob"')
    corrupted = cursor.fetchall()

    print(f'Found {len(corrupted)} corrupted predictions:')
    for pred in corrupted:
        print(f'ID: {pred[0]}, Location: {pred[1]}, Score: {pred[2]}')

    if corrupted:
        cursor.execute('DELETE FROM predictions WHERE typeof(suitability_score) = "blob"')
        print(f'Deleted {cursor.rowcount} corrupted predictions')

    conn.commit()
    conn.close()
    print('Database cleanup completed!')

if __name__ == "__main__":
    cleanup_database()
