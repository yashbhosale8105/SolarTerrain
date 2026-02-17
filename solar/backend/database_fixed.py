import sqlite3
import os
from datetime import datetime

class Database:
    def __init__(self, db_path='solarterrain.db'):
        self.db_path = os.path.join(os.path.dirname(__file__), db_path)
        self.init_database()

    def init_database(self):
        """Initialize the database with required tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Create users table with additional fields
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                hashed_password TEXT NOT NULL,
                first_name TEXT,
                last_name TEXT,
                phone TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')



        # Create predictions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                location TEXT NOT NULL,
                suitability_score REAL NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')

        # Create recent_activity table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS recent_activity (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                action_type TEXT NOT NULL,
                location TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')

        conn.commit()
        conn.close()

    def create_user(self, username, email, hashed_password, first_name=None, last_name=None, phone=None):
        """Create a new user with additional fields"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        try:
            cursor.execute('''
                INSERT INTO users (username, email, hashed_password)
                VALUES (?, ?, ?)
            ''', (username, email, hashed_password))

            conn.commit()
            user_id = cursor.lastrowid
            conn.close()
            return user_id
        except sqlite3.IntegrityError as e:
            conn.close()
            raise e

    def get_user_by_email(self, email):
        """Get user by email address"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, username, email, hashed_password, created_at
            FROM users
            WHERE email = ?
        ''', (email,))

        user = cursor.fetchone()
        conn.close()

        if user:
            return {
                'id': user[0],
                'username': user[1],
                'email': user[2],
                'hashed_password': user[3],
                'created_at': user[4]
            }
        return None

    def get_user_by_username(self, username):
        """Get user by username"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, username, email, hashed_password, created_at
            FROM users
            WHERE username = ?
        ''', (username,))

        user = cursor.fetchone()
        conn.close()

        if user:
            return {
                'id': user[0],
                'username': user[1],
                'email': user[2],
                'hashed_password': user[3],
                'created_at': user[4]
            }
        return None

    def check_email_exists(self, email):
        """Check if email already exists"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT COUNT(*) FROM users WHERE email = ?
        ''', (email,))

        count = cursor.fetchone()[0]
        conn.close()
        return count > 0

    def check_username_exists(self, username):
        """Check if username already exists"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT COUNT(*) FROM users WHERE username = ?
        ''', (username,))

        count = cursor.fetchone()[0]
        conn.close()
        return count > 0

    def save_prediction(self, location, suitability_score, user_id=1):
        """Save a prediction to the database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Convert suitability_score to float to handle numpy types
        try:
            # Handle numpy types and other numeric types
            if hasattr(suitability_score, 'item'):  # numpy scalar
                suitability_score = suitability_score.item()
            suitability_score = float(suitability_score)
        except (ValueError, TypeError):
            # If conversion fails, try to extract numeric value
            suitability_score = 0.0

        print(f"Saving prediction for user_id={user_id}, location={location}, score={suitability_score}")  # Debug log

        cursor.execute('''
            INSERT INTO predictions (user_id, location, suitability_score, created_at)
            VALUES (?, ?, ?, ?)
        ''', (user_id, location, suitability_score, datetime.now()))

        conn.commit()
        conn.close()

    def get_all_predictions(self):
        """Get all predictions from the database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, location, suitability_score, created_at
            FROM predictions
            ORDER BY created_at DESC
        ''')

        predictions = cursor.fetchall()
        conn.close()

        return [
            {
                'id': pred[0],
                'location': pred[1],
                'suitability_score': pred[2],
                'created_at': pred[3]
            }
            for pred in predictions
        ]

    def get_predictions_by_user(self, user_id):
        """Get predictions for a specific user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, location, suitability_score, created_at
            FROM predictions
            WHERE user_id = ?
            ORDER BY created_at DESC
        ''', (user_id,))

        predictions = cursor.fetchall()
        conn.close()

        # Convert numpy types to native Python types for JSON serialization
        result = []
        for pred in predictions:
            try:
                # Convert suitability_score to float if it's a numpy type
                score = pred[2]
                if hasattr(score, 'item'):  # numpy scalar
                    score = score.item()
                score = float(score)

                result.append({
                    'id': pred[0],
                    'location': pred[1],
                    'suitability_score': score,
                    'created_at': pred[3]
                })
            except (ValueError, TypeError):
                # If conversion fails, skip this prediction or use default
                result.append({
                    'id': pred[0],
                    'location': pred[1],
                    'suitability_score': 0.0,
                    'created_at': pred[3]
                })

        return result

    def get_recent_activity_by_user(self, user_id):
        """Get recent activity for a specific user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, action_type, location, created_at
            FROM recent_activity
            WHERE user_id = ?
            ORDER BY created_at DESC
        ''', (user_id,))

        activities = cursor.fetchall()
        conn.close()

        return [
            {
                'id': act[0],
                'action_type': act[1],
                'location': act[2],
                'created_at': act[3]
            }
            for act in activities
        ]

    def save_recent_activity(self, user_id, action_type, location=None):
        """Save a recent activity record"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            INSERT INTO recent_activity (user_id, action_type, location, created_at)
            VALUES (?, ?, ?, ?)
        ''', (user_id, action_type, location, datetime.now()))

        conn.commit()
        conn.close()

    def get_prediction_by_id(self, user_id, prediction_id):
        """Get a specific prediction by ID for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, location, suitability_score, created_at
            FROM predictions
            WHERE id = ? AND user_id = ?
        ''', (prediction_id, user_id))

        pred = cursor.fetchone()
        conn.close()

        if pred:
            score = pred[2]
            if hasattr(score, 'item'):
                score = score.item()
            score = float(score)
            return {
                'id': pred[0],
                'location': pred[1],
                'suitability_score': score,
                'created_at': pred[3]
            }
        return None
