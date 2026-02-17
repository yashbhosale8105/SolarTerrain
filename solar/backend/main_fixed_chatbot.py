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

@app.get("/")
def read_root():
    return {"message": "SolarTerrain Backend is running!"}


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

# Helper function to convert numpy types to native Python types for JSON serialization
def convert_numpy_types(obj):
    import numpy
    if isinstance(obj, dict):
        return {k: convert_numpy_types(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_numpy_types(item) for item in obj]
    elif isinstance(obj, numpy.generic):
        return obj.item()
    else:
        return obj

from ml_model.solar_suitability_model import SolarSuitabilityModel
from backend.database_updated import Database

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

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.get_user_by_email(email)
    if user is None:
        raise credentials_exception
    return user

# User model
class User(BaseModel):
    email: str
    password: str

# Login response model
class LoginResponse(BaseModel):
    access_token: str

@app.post("/login", response_model=LoginResponse)
async def login(user: User):
    user_record = db.get_user_by_email(user.email)

    if user_record is None or not pwd_context.verify(user.password, user_record["hashed_password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    # Generate JWT token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_record['email']}, expires_delta=access_token_expires
    )

    return LoginResponse(access_token=access_token)

@app.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user_record = db.get_user_by_email(form_data.username)
    if not user_record or not pwd_context.verify(form_data.password, user_record['hashed_password']):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_record['email']}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/predict")
async def predict(request: Request, current_user: dict = Depends(get_current_user)):
    """Endpoint to make predictions based on location features."""
    body = await request.json()
    # Extract features from request body with defaults or error handling
    location_features = {
        'Solar_Irradiance_kWh_m2': body.get('Solar_Irradiance_kWh_m2', 5.2),
        'Average_Temperature_C': body.get('Average_Temperature_C', 27.5),
        'Annual_Rainfall_mm': body.get('Annual_Rainfall_mm', 2428),
        'Wind_Speed_m_s': body.get('Wind_Speed_m_s', 3.2),
        'Air_Quality_Index': body.get('Air_Quality_Index', 156),
        'Elevation_m': body.get('Elevation_m', 14),
        'Slope_Degrees': body.get('Slope_Degrees', 2),
        'Aspect_Degrees': body.get('Aspect_Degrees', 180),
        'Proximity_to_Grid_km': body.get('Proximity_to_Grid_km', 0.5),
        'Infrastructure_Score': body.get('Infrastructure_Score', 85),
        'Population_Density_km2': body.get('Population_Density_km2', 21000),
        'GDP_per_Capita_Rs': body.get('GDP_per_Capita_Rs', 450000),
        'Energy_Consumption_kWh': body.get('Energy_Consumption_kWh', 1800),
        'Cloud_Cover_Percentage': body.get('Cloud_Cover_Percentage', 45),
        'ROI_Score': body.get('ROI_Score', 78),
        'Land_Use_Type': body.get('Land_Use_Type', 'Urban'),
        'Government_Incentives': body.get('Government_Incentives', 'High'),
        'Air_Pollution_Level': body.get('Air_Pollution_Level', 'High'),
        'Maintenance_Accessibility': body.get('Maintenance_Accessibility', 'Excellent')
    }

    # Get location from request body
    location = body.get('location', 'Unknown Location')

    # Preprocess input features: scale numerical and encode categorical
    numerical_features = [
        'Solar_Irradiance_kWh_m2', 'Average_Temperature_C', 'Annual_Rainfall_mm',
        'Wind_Speed_m_s', 'Air_Quality_Index', 'Elevation_m', 'Slope_Degrees',
        'Aspect_Degrees', 'Proximity_to_Grid_km', 'Infrastructure_Score',
        'Population_Density_km2', 'GDP_per_Capita_Rs', 'Energy_Consumption_kWh',
        'Cloud_Cover_Percentage', 'ROI_Score'
    ]
    categorical_features = ['Land_Use_Type', 'Government_Incentives', 'Air_Pollution_Level', 'Maintenance_Accessibility']

    # Scale numerical features
    scaler = model.scalers.get('numerical', None)
    if scaler:
        num_values = [location_features.get(f, 0) for f in numerical_features]
        scaled_values = scaler.transform([num_values])[0]
        for i, f in enumerate(numerical_features):
            location_features[f] = scaled_values[i]

    # Encode categorical features
    for feature in categorical_features:
        encoder = model.encoders.get(feature, None)
        if encoder and feature in location_features:
            try:
                location_features[feature] = encoder.transform([location_features[feature]])[0]
            except ValueError:
                location_features[feature] = 0  # Default if unknown category

    # Make prediction
    prediction = model.predict_suitability(location_features)

    # Save prediction to database
    db.save_prediction(location, prediction.get("score", 0), current_user['id'])

    # Format response to match frontend expectations
    response = {
        "score": float(prediction.get("score", 0)),
        "class": prediction.get("class", None),
        "confidence": prediction.get("confidence", None),  # If available
        "model": "XGBOOST"
    }

    clean_features = convert_numpy_types(location_features)
    response.update(clean_features)

    return response

@app.get("/features_by_location")
async def features_by_location(state: str, city: str):
    """Endpoint to fetch feature data for a given state and city from dataset"""
    csv_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset.csv')
    if not os.path.exists(csv_path):
        raise HTTPException(status_code=404, detail="Dataset not found")
    df = pd.read_csv(csv_path)
    # Filter by state and city (case insensitive)
    filtered = df[(df['State'].str.lower() == state.lower()) & (df['City'].str.lower() == city.lower())]
    if filtered.empty:
        # Try to find closest city in the state if exact city not found
        state_filtered = df[df['State'].str.lower() == state.lower()]
        if state_filtered.empty:
            raise HTTPException(status_code=404, detail="State not found in dataset")
        # Return first city in the state as fallback
        row = state_filtered.iloc[0].to_dict()
    else:
        row = filtered.iloc[0].to_dict()
    # Remove target columns if present
    row.pop('Suitability_Score', None)
    row.pop('Suitability_Class', None)
    row.pop('State', None)
    row.pop('City', None)
    return row

@app.get("/predictions")
async def get_predictions(current_user: dict = Depends(get_current_user)):
    """Endpoint to get historical predictions for the logged-in user."""
    # Fetch predictions for the current user
    predictions = db.get_predictions_by_user(current_user['id'])

    # Convert predictions to ensure JSON serializable
    serializable_predictions = convert_numpy_types(predictions)

    return {
        "predictions": serializable_predictions
    }

# Chatbot model for handling messages
class ChatMessage(BaseModel):
    message: str

@app.post("/chat")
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

@app.post("/chatbot")
async def chatbot(chat_message: ChatMessage):
    """Chatbot endpoint to handle solar energy related queries (alternative endpoint)."""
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
