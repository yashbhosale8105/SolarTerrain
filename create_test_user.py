from backend.database_fixed import Database
from passlib.context import CryptContext

def create_test_user():
    """Create a test user for testing purposes"""
    db = Database()
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    # Create test user
    username = "testuser"
    email = "test@example.com"
    password = "testpass"
    hashed_password = pwd_context.hash(password)

    try:
        user_id = db.create_user(username, email, hashed_password)
        print(f"✅ Test user created with ID: {user_id}")
        return user_id
    except Exception as e:
        print(f"❌ Error creating test user: {e}")
        return None

if __name__ == "__main__":
    create_test_user()
