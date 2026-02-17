import sqlite3
import os

def check_users():
    db_path = os.path.join(os.path.dirname(__file__), 'solarterrain.db')
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM users;")
    users = cursor.fetchall()
    
    conn.close()
    return users

if __name__ == "__main__":
    users = check_users()
    if users:
        print("Users in the database:")
        for user in users:
            print(user)
    else:
        print("No users found in the database.")
