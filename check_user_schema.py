import sqlite3
import os

# Connect to the database
db_path = os.path.join('backend', 'solarterrain.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Get the schema of the users table
cursor.execute('PRAGMA table_info(users)')
columns = cursor.fetchall()

print("Columns in the users table:")
for column in columns:
    print(f"- {column[1]} (type: {column[2]})")

# Check if there are any users in the table
cursor.execute('SELECT * FROM users LIMIT 1')
user = cursor.fetchone()

if user:
    print("\nSample user data:")
    print(user)
else:
    print("\nNo users found in the table")

conn.close()
