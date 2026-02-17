import os
import sqlite3
from passlib.context import CryptContext

db_path = os.path.join(os.path.dirname(__file__), "solarterrain.db")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_test_user():
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Create users table if not exists
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT UNIQUE,
        hashed_password TEXT
    )
    """)

    # Insert test user
    username = "testuser"
    email = "test@example.com"
    password = "testpass"
    hashed_password = pwd_context.hash(password)

    try:
        cursor.execute("INSERT INTO users (username, email, hashed_password) VALUES (?, ?, ?)",
                       (username, email, hashed_password))
        conn.commit()
        print("Test user created successfully.")
    except sqlite3.IntegrityError:
        print("Test user already exists.")
    finally:
        conn.close()

if __name__ == "__main__":
    create_test_user()
