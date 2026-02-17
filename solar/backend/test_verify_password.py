from passlib.context import CryptContext

# Password hashing context - fix bcrypt version reading issue
try:
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__ident="2b")
except Exception as e:
    print(f"⚠️  Warning: bcrypt context initialization issue (can be safely ignored): {e}")
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

if __name__ == "__main__":
    # Example hashed password from the database for 'testuser'
    hashed_password = "$2b$12$gOrMXIQgyATakQbyzbDOMumXQ7VdUKdvyd7yDW.I.wRUwXmQbM.xm"
    
    # Test with the password you want to verify
    test_password = "your_password_here"  # Replace with the actual password to test
    if verify_password(test_password, hashed_password):
        print("Password is correct!")
    else:
        print("Password is incorrect.")
