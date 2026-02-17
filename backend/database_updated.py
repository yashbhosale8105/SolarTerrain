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

        # Create password reset tokens table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS password_reset_tokens (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                token TEXT UNIQUE NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                used BOOLEAN DEFAULT 0,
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

        # Create subsidies table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS subsidies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                amount TEXT NOT NULL,
                eligibility TEXT,
                state TEXT NOT NULL,
                category TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        # Create user_subsidies table (junction table for many-to-many relationship)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_subsidies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                subsidy_id INTEGER NOT NULL,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status TEXT DEFAULT 'applied',
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (subsidy_id) REFERENCES subsidies (id),
                UNIQUE(user_id, subsidy_id)
            )
        ''')

        # Create user_actions table for logging activities
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_actions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                action_type TEXT NOT NULL,
                location TEXT,
                details TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')

        # Create subsidy_applications table for full form applications
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS subsidy_applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                address TEXT NOT NULL,
                city TEXT NOT NULL,
                state TEXT NOT NULL,
                pincode TEXT NOT NULL,
                system_capacity REAL NOT NULL,
                installation_address TEXT NOT NULL,
                bank_account_number TEXT NOT NULL,
                ifsc TEXT NOT NULL,
                electricity_bill_path TEXT,
                id_proof_path TEXT,
                terms_accepted BOOLEAN DEFAULT 0,
                status TEXT DEFAULT 'submitted',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        conn.commit()
        conn.close()

        # Seed the database with initial subsidy data
        self.seed_subsidies()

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

    def get_subsidies_by_state(self, state):
        """Get subsidies available for a specific state"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, name, description, amount, eligibility, state, category, created_at
            FROM subsidies
            WHERE state = ? OR state = 'All States'
            ORDER BY category, name
        ''', (state,))

        subsidies = cursor.fetchall()
        conn.close()

        return [
            {
                'id': subsidy[0],
                'name': subsidy[1],
                'description': subsidy[2],
                'amount': subsidy[3],
                'eligibility': subsidy[4],
                'state': subsidy[5],
                'category': subsidy[6],
                'created_at': subsidy[7]
            }
            for subsidy in subsidies
        ]

    def apply_for_subsidy(self, user_id, subsidy_id):
        """Apply for a subsidy (create user-subsidy relationship)"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        try:
            cursor.execute('''
                INSERT INTO user_subsidies (user_id, subsidy_id, status)
                VALUES (?, ?, 'applied')
            ''', (user_id, subsidy_id))

            conn.commit()
            conn.close()
            return True
        except sqlite3.IntegrityError:
            # User already applied for this subsidy
            conn.close()
            return False
        except sqlite3.Error as e:
            conn.close()
            raise e

    def get_user_subsidies(self, user_id):
        """Get all subsidies applied by a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT us.id, s.name, s.description, s.amount, s.eligibility, s.state, s.category, us.applied_at, us.status
            FROM user_subsidies us
            JOIN subsidies s ON us.subsidy_id = s.id
            WHERE us.user_id = ?
            ORDER BY us.applied_at DESC
        ''', (user_id,))

        user_subsidies = cursor.fetchall()
        conn.close()

        return [
            {
                'id': us[0],
                'name': us[1],
                'description': us[2],
                'amount': us[3],
                'eligibility': us[4],
                'state': us[5],
                'category': us[6],
                'applied_at': us[7],
                'status': us[8]
            }
            for us in user_subsidies
        ]

    def seed_subsidies(self):
        """Seed the database with initial subsidy data"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Sample subsidy data
        subsidies_data = [
            ('PM-KUSUM Scheme', 'Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan', 'Up to 90% subsidy for solar pumps', 'Farmers and agricultural workers', 'All States', 'Agricultural'),
            ('MNRE Rooftop Solar Subsidy', 'Ministry of New and Renewable Energy rooftop solar program', 'Up to 40% subsidy for residential systems', 'Homeowners with grid connection', 'All States', 'Residential'),
            ('State Solar Policy Subsidy', 'State-specific solar installation incentives', 'Varies by state (10-30% additional)', 'All consumers', 'All States', 'General'),
            ('Kerala Solar Subsidy', 'Kerala state solar energy policy incentives', 'Up to 25% additional subsidy', 'Kerala residents', 'Kerala', 'General'),
            ('Gujarat Solar Policy', 'Gujarat state renewable energy incentives', 'Up to 30% subsidy for solar installations', 'Gujarat residents', 'Gujarat', 'General'),
            ('Rajasthan Solar Scheme', 'Rajasthan renewable energy policy', 'Up to 20% subsidy for solar projects', 'Rajasthan residents', 'Rajasthan', 'General'),
            ('Tamil Nadu Solar Program', 'Tamil Nadu solar energy incentives', 'Up to 25% subsidy for rooftop solar', 'Tamil Nadu residents', 'Tamil Nadu', 'Residential'),
            ('Maharashtra Solar Initiative', 'Maharashtra renewable energy program', 'Up to 20% additional subsidy', 'Maharashtra residents', 'Maharashtra', 'General'),
            ('Karnataka Solar Policy', 'Karnataka state solar incentives', 'Up to 30% subsidy for solar installations', 'Karnataka residents', 'Karnataka', 'General'),
            ('Andhra Pradesh Solar Scheme', 'Andhra Pradesh renewable energy policy', 'Up to 25% subsidy for solar projects', 'Andhra Pradesh residents', 'Andhra Pradesh', 'General')
        ]

        # Check if subsidies already exist
        cursor.execute('SELECT COUNT(*) FROM subsidies')
        count = cursor.fetchone()[0]

        if count == 0:
            # Insert sample data
            cursor.executemany('''
                INSERT INTO subsidies (name, description, amount, eligibility, state, category)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', subsidies_data)

            conn.commit()
            print(f"Inserted {len(subsidies_data)} sample subsidies")
        else:
            print(f"Subsidies table already has {count} records")

        conn.close()

    def save_action(self, user_id, action_type, location=None, details=None):
        """Log a user action"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            INSERT INTO user_actions (user_id, action_type, location, details)
            VALUES (?, ?, ?, ?)
        ''', (user_id, action_type, location, details))

        conn.commit()
        conn.close()

    def get_recent_actions(self, user_id, limit=4):
        """Get recent actions for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, action_type, location, details, created_at
            FROM user_actions
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT ?
        ''', (user_id, limit))

        actions = cursor.fetchall()
        conn.close()

        return [
            {
                'id': action[0],
                'action_type': action[1],
                'location': action[2],
                'details': action[3],
                'created_at': action[4]
            }
            for action in actions
        ]

    def get_all_subsidies(self):
        """Get all subsidies from the database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            SELECT id, name, description, amount, eligibility, state, category, created_at
            FROM subsidies
            ORDER BY category, name
        ''')

        subsidies = cursor.fetchall()
        conn.close()

        return [
            {
                'id': subsidy[0],
                'name': subsidy[1],
                'description': subsidy[2],
                'amount': subsidy[3],
                'eligibility': subsidy[4],
                'state': subsidy[5],
                'category': subsidy[6],
                'created_at': subsidy[7]
            }
            for subsidy in subsidies
        ]

    def save_subsidy_application(self, application_data):
        """Save a subsidy application to the database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute('''
            INSERT INTO subsidy_applications (
                name, email, phone, address, city, state, pincode,
                system_capacity, installation_address, bank_account_number, ifsc,
                electricity_bill_path, id_proof_path, terms_accepted, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            application_data['name'],
            application_data['email'],
            application_data['phone'],
            application_data['address'],
            application_data['city'],
            application_data['state'],
            application_data['pincode'],
            application_data['systemCapacity'],
            application_data['installationAddress'],
            application_data['bankAccountNumber'],
            application_data['ifsc'],
            application_data.get('electricityBillPath'),
            application_data.get('idProofPath'),
            application_data['termsAccepted'],
            'submitted'
        ))

        conn.commit()
        application_id = cursor.lastrowid
        conn.close()
        return application_id
