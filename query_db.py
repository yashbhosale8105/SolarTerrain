import sqlite3

db_path = 'backend/solarterrain.db'

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("""
SELECT p.id, p.user_id, u.email, p.location, p.suitability_score, p.created_at 
FROM predictions p 
LEFT JOIN users u ON p.user_id = u.id 
ORDER BY p.created_at DESC 
LIMIT 10
""")

results = cursor.fetchall()
print("Query Results:")
for row in results:
    print(row)

# Also check total predictions
cursor.execute("SELECT COUNT(*) FROM predictions")
total_preds = cursor.fetchone()[0]
print(f"\nTotal predictions in DB: {total_preds}")

# Check users
cursor.execute("SELECT COUNT(*) FROM users")
total_users = cursor.fetchone()[0]
print(f"Total users in DB: {total_users}")

conn.close()
