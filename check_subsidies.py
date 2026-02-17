import sqlite3
import os

db_path = os.path.join("backend", "solarterrain.db")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check subsidies table
cursor.execute("SELECT * FROM subsidies")
subsidies = cursor.fetchall()
print(f"Total subsidies: {len(subsidies)}")
for s in subsidies:
    print(s)

# Check state_subsidies table
cursor.execute("SELECT * FROM state_subsidies")
state_subsidies = cursor.fetchall()
print(f"Total state_subsidies: {len(state_subsidies)}")
for ss in state_subsidies:
    print(ss)

conn.close()
