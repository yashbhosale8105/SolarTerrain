import sqlite3
import os

# Update the Maharashtra subsidy to have state='Maharashtra'
db_path = os.path.join("backend", "solarterrain.db")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Update the Maharashtra Solar Initiative subsidy to have state='Maharashtra'
cursor.execute('''
    UPDATE subsidies
    SET state = 'Maharashtra'
    WHERE name = 'Maharashtra Solar Initiative'
''')

conn.commit()
conn.close()

print("Updated Maharashtra subsidy state to 'Maharashtra'")
