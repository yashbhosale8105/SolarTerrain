import sys
import os
import io
from fastapi import FastAPI, HTTPException, Depends, status, Request, Response, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from passlib.context import CryptContext
import databases
import sqlalchemy
import pandas as pd

# Add the parent directory to Python path for module imports
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

# Initialize FastAPI app
app = FastAPI()

# Setup CORS middleware to allow frontend requests
origins = [
    "http://localhost:3000",
    "http://localhost:8000",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup (assuming you have a database URL)
db_path = os.path.join(os.path.dirname(__file__), "solarterrain.db")
DATABASE_URL = f"sqlite:///{db_path.replace(chr(92), '/')}"  # Use absolute path for cross-platform compatibility
database = databases.Database(DATABASE_URL)
metadata = sqlalchemy.MetaData()

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from datetime import datetime, timedelta
from fastapi import Depends

# Secret key for JWT
SECRET_KEY = "your_secret_key_here"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

from ml_model.solar_suitability_model import SolarSuitabilityModel
from backend.database_fixed import Database

# Initialize the model
model = SolarSuitabilityModel()

# Train the model on startup using the dataset
dataset_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset.csv')
if model.load_data(dataset_path):
    model.preprocess_data()
    model.train_models()
else:
    print("Failed to load dataset for training. Model not trained.")

# Initialize database
db = Database()

# Pydantic models
class User(BaseModel):
    username: str
    email: str
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class PredictionRequest(BaseModel):
    location: str

class ChatMessage(BaseModel):
    message: str

# Authentication functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.get_user_by_username(username)
    if user is None:
        raise credentials_exception
    return user

# Routes
@app.post("/register")
async def register(user: User):
    """Register a new user"""
    if db.check_username_exists(user.username):
        raise HTTPException(status_code=400, detail="Username already exists")
    if db.check_email_exists(user.email):
        raise HTTPException(status_code=400, detail="Email already exists")

    hashed_password = get_password_hash(user.password)
    user_id = db.create_user(user.username, user.email, hashed_password)

    return {"message": "User created successfully", "user_id": user_id}

@app.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    """Login endpoint to get access token"""
    user = db.get_user_by_username(form_data.username)
    if not user or not verify_password(form_data.password, user['hashed_password']):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user['username']}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/predict")
async def predict(request: PredictionRequest, current_user: dict = Depends(get_current_user)):
    """Endpoint to make solar suitability predictions"""
    location = request.location

    # Get features for the location
    try:
        # Split location into state and city if possible
        location_parts = location.split(',')
        if len(location_parts) >= 2:
            state = location_parts[-2].strip()
            city = location_parts[-1].strip()
        else:
            state = "Unknown"
            city = location

        # Get features from dataset
        features = model.get_features_by_location(state, city)
        if not features:
            raise HTTPException(status_code=404, detail="Location not found in dataset")

        # Make prediction
        prediction = model.predict_suitability(features)

        # Save prediction to database
        db.save_prediction(location, prediction.get("score", 0), current_user['id'])

        # Save recent activity for new report generated
        db.save_recent_activity(current_user['id'], 'report_generated', location)

        # Format response to match frontend expectations
        response = {
            "score": float(prediction.get("score", 0)),
            "class": prediction.get("class", None),
            "confidence": prediction.get("confidence", None),  # If available
            "model": "XGBOOST"
        }

        # Convert any numpy types in location_features to native Python types for JSON serialization
        def convert_numpy_types(obj):
            import numpy
            if isinstance(obj, dict):
                return {k: convert_numpy_types(v) for k, v in obj.items()}
            elif isinstance(obj, numpy.generic):
                return obj.item()
            else:
                return obj

        clean_features = convert_numpy_types(features)
        response.update(clean_features)

        return response

    except Exception as e:
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/predictions")
async def get_predictions(current_user: dict = Depends(get_current_user)):
    """Endpoint to get historical predictions for the logged-in user."""
    # Fetch predictions for the current user
    predictions = db.get_predictions_by_user(current_user['id'])

    return {
        "predictions": predictions
    }

@app.get("/recent-activity")
async def get_recent_activity(current_user: dict = Depends(get_current_user)):
    """Endpoint to get recent activity for the logged-in user."""
    # Fetch recent activity for the current user
    recent_activity = db.get_recent_activity_by_user(current_user['id'])

    return {
        "actions": recent_activity
    }

@app.post("/chatbot")
async def chat(chat_message: ChatMessage):
    """Chatbot endpoint to handle solar energy related queries."""
    message = chat_message.message.lower().strip()

    # Define responses for different queries
    responses = {
        "hello": "Hello! How can I assist you today?",
        "hi": "Hello! How can I assist you today?",
        "help": "You can ask me about your solar report, installation costs, or government subsidies.",
        "what is the installation cost": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies.",
        "installation cost": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies.",
        "cost": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies.",
        "tell me about government subsidies": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations.",
        "government subsidies": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations.",
        "subsidies": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations.",
        "what is solar energy": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint.",
        "solar energy": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint.",
        "solar": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint.",
    }

    # Check for exact matches first
    for key, response in responses.items():
        if key in message:
            return {"response": response}

    # Default response for unknown queries
    return {"response": "I'm here to help! What do you need?"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
