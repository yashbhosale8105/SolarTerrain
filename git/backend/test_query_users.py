import sqlite3
import os

def query_users():
    db_path = os.path.join(os.path.dirname(__file__), 'solarterrain.db')
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users;")
    users = cursor.fetchall()
    conn.close()
    return users

if __name__ == "__main__":
    users = query_users()
    for user in users:
        print(user)
