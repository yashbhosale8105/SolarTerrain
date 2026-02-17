import sqlite3
import os

def check_database_schema():
    db_path = 'backend/solarterrain.db'
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check tables
    cursor.execute('SELECT name FROM sqlite_master WHERE type="table"')
    tables = cursor.fetchall()
    print('Tables:', tables)
    
    # Check predictions table schema
    cursor.execute('PRAGMA table_info(predictions)')
    predictions_schema = cursor.fetchall()
    print('\nPredictions schema:')
    for col in predictions_schema:
        print(col)
    
    # Check users table schema
    cursor.execute('PRAGMA table_info(users)')
    users_schema = cursor.fetchall()
    print('\nUsers schema:')
    for col in users_schema:
        print(col)

    # Check subsidies table schema
    cursor.execute('PRAGMA table_info(subsidies)')
    subsidies_schema = cursor.fetchall()
    print('\nSubsidies schema:')
    for col in subsidies_schema:
        print(col)

    conn.close()

if __name__ == "__main__":
    check_database_schema()
