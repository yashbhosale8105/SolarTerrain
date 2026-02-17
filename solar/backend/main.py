import sys
import os
import io
from fastapi import FastAPI, HTTPException, Depends, status, Request, Response, Body, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from passlib.context import CryptContext
import databases
import sqlalchemy
import pandas as pd
from datetime import datetime, timedelta
import sqlite3
import shutil
import uuid
import logging
import json

# Add the parent directory to Python path for module imports
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

# Initialize FastAPI app
app = FastAPI()

# Setup CORS middleware to allow frontend requests
origins = [
    "*"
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

def convert_numpy_types(obj):
    """Recursively convert numpy types to Python native types for JSON serialization"""
    if isinstance(obj, dict):
        return {key: convert_numpy_types(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [convert_numpy_types(item) for item in obj]
    elif hasattr(obj, 'item'):  # numpy scalar
        return obj.item()
    else:
        return obj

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
from backend.pdf_simple import generate_pdf_report_simple
from fastapi.responses import Response

# Initialize the model
model = SolarSuitabilityModel()

# Train the model on startup using the dataset
dataset_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset.csv')
if model.load_data(dataset_path):
    model.preprocess_data()
    model.train_models()
    print("✅ Model trained successfully")
else:
    print("❌ Failed to load dataset for training. Model not trained.")

# Initialize database
db = Database()

# Pydantic models
class User(BaseModel):
    username: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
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

# Existing routes here...

from fastapi import Form

@app.post("/login")
async def login(request: Request):
    data = await request.json()
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password are required")

    user = db.get_user_by_email(email)
    if not user or not verify_password(password, user['hashed_password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user['username']}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# New route to handle subsidy application form submission
@app.post("/subsidies/apply-with-form")
async def apply_with_form(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    address: str = Form(...),
    city: str = Form(...),
    state: str = Form(...),
    pincode: str = Form(...),
    systemCapacity: str = Form(...),
    installationAddress: str = Form(...),
    bankAccountNumber: str = Form(...),
    ifsc: str = Form(...),
    termsAccepted: bool = Form(...),
    electricityBill: UploadFile = File(...),
    idProof: UploadFile = File(...)
):
    try:
        # Validate terms accepted
        if not termsAccepted:
            raise HTTPException(status_code=400, detail="Terms and conditions must be accepted")

        # Save uploaded files
        upload_dir = os.path.join(os.path.dirname(__file__), "uploads")
        os.makedirs(upload_dir, exist_ok=True)

        def save_upload_file(upload_file: UploadFile, prefix: str):
            ext = os.path.splitext(upload_file.filename)[1]
            unique_filename = f"{prefix}_{uuid.uuid4().hex}{ext}"
            file_path = os.path.join(upload_dir, unique_filename)
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(upload_file.file, buffer)
            return unique_filename

        electricity_bill_path = save_upload_file(electricityBill, "electricity_bill")
        id_proof_path = save_upload_file(idProof, "id_proof")

        # Store application data in database
        query = """
        INSERT INTO subsidy_applications
        (name, email, phone, address, city, state, pincode, system_capacity, installation_address,
         bank_account_number, ifsc, terms_accepted, electricity_bill_path, id_proof_path, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        values = (
            name, email, phone, address, city, state, pincode, systemCapacity, installationAddress,
            bankAccountNumber, ifsc, int(termsAccepted), electricity_bill_path, id_proof_path, datetime.utcnow()
        )
        # Use sqlite3 connection directly for simplicity
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute(query, values)
        conn.commit()
        conn.close()

        return {"message": "Application submitted successfully"}

    except Exception as e:
        logging.error(f"Error in apply_with_form: {e}")
        raise HTTPException(status_code=500, detail="Failed to submit application. Please try again.")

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

@app.post("/predict")
async def predict(request: dict, current_user: dict = Depends(get_current_user)):
    """Endpoint to predict solar suitability for a single city"""
    try:
        state = request.get("state")
        city = request.get("city")
        if not state or not city:
            raise HTTPException(status_code=400, detail="State and city must be provided")

        location = f"{state},{city}"

        # Get features for the location
        features = model.get_features_by_location(state, city)
        if features is None:
            raise HTTPException(status_code=404, detail="Location features not found")

        # Make prediction
        prediction = model.predict_suitability(features)

        # Convert numpy types to Python types for JSON serialization
        prediction_serializable = {
            "score": float(prediction['score']),
            "class": str(prediction['class']),  # Ensure class is string
            "confidence": str(prediction.get('confidence', 'Medium')),  # Ensure confidence is string
            "model": str(prediction.get('model', 'default')),  # Ensure model is string
        }
        # Include all other features in prediction_serializable
        for key, value in features.items():
            if key not in prediction_serializable:
                # Convert numpy types to Python types for JSON serialization
                if hasattr(value, 'item'):  # numpy scalar
                    prediction_serializable[key] = value.item()
                else:
                    prediction_serializable[key] = value

        # Save prediction to database
        db.save_prediction(location, prediction_serializable['score'], current_user['id'])

        # Save recent activity
        db.save_recent_activity(current_user['id'], "prediction", location)

        return prediction_serializable

    except Exception as e:
        logging.error(f"Error in predict: {e}")
        raise HTTPException(status_code=500, detail="Failed to make prediction")

@app.post("/predict_all")
async def predict_all(request: dict = Body(None), current_user: dict = Depends(get_current_user)):
    """Endpoint to predict solar suitability for all cities in the specified states or all if none specified"""
    try:
        states_filter = request.get("states") if request else None

        # Load dataset
        csv_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset.csv')
        if not os.path.exists(csv_path):
            raise HTTPException(status_code=404, detail="Dataset not found")
        df = pd.read_csv(csv_path)

        # Filter by states if provided
        if states_filter:
            states_filter_lower = [s.lower() for s in states_filter]
            df = df[df['State'].str.lower().isin(states_filter_lower)]

        predictions = []
        for _, row in df.iterrows():
            state = row['State']
            city = row['City']
            location = f"{state},{city}"

            # Get features for the location
            features = model.get_features_by_location(state, city)
            if features is None:
                continue  # Skip if not found

            # Make prediction
            prediction = model.predict_suitability(features)

            # Convert numpy types to Python types for JSON serialization
            prediction_serializable = {
                "score": float(prediction['score']),
                "class": str(prediction['class']),  # Ensure class is string
                "confidence": str(prediction.get('confidence', 'Medium')),  # Ensure confidence is string
                "model": str(prediction.get('model', 'default')),  # Ensure model is string
            }
            # Include all other features in prediction_serializable
            for key, value in features.items():
                if key not in prediction_serializable:
                    # Convert numpy types to Python types for JSON serialization
                    if hasattr(value, 'item'):  # numpy scalar
                        prediction_serializable[key] = value.item()
                    else:
                        prediction_serializable[key] = value

            # Save prediction to database
            db.save_prediction(location, prediction_serializable['score'], current_user['id'])

            predictions.append({
                "location": location,
                "prediction": prediction_serializable
            })

        # Save recent activity
        db.save_recent_activity(current_user['id'], "bulk_prediction", "specified_states" if states_filter else "all_states")

        return {
            "predictions": predictions
        }

    except Exception as e:
        logging.error(f"Error in predict_all: {e}")
        raise HTTPException(status_code=500, detail="Failed to make bulk predictions")

@app.get("/features_by_location")
async def features_by_location(state: str, city: str):
    """Endpoint to fetch feature data for a given state and city from dataset"""
    csv_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset.csv')
    additions_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset_additions.csv')
    if not os.path.exists(csv_path):
        raise HTTPException(status_code=404, detail="Dataset not found")
    df = pd.read_csv(csv_path)
    # Load additions if available
    if os.path.exists(additions_path):
        additions_df = pd.read_csv(additions_path)
        df = pd.concat([df, additions_df], ignore_index=True)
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

@app.get("/reports/{prediction_id}/download")
async def download_report(prediction_id: int, current_user: dict = Depends(get_current_user)):
    """Endpoint to download a PDF report for a specific prediction"""
    try:
        # Fetch the prediction for the current user
        prediction = db.get_prediction_by_id(current_user['id'], prediction_id)
        if not prediction:
            raise HTTPException(status_code=404, detail="Report not found")

        # Determine classification based on score
        score = prediction['suitability_score']
        if score >= 80:
            classification = "Excellent"
        elif score >= 60:
            classification = "Good"
        elif score >= 40:
            classification = "Fair"
        else:
            classification = "Poor"

        # Generate PDF bytes
        pdf_bytes = generate_pdf_report_simple({}, prediction['location'], score, classification)

        # Log the download activity
        db.save_recent_activity(current_user['id'], "report_downloaded", prediction['location'])

        # Return PDF response
        return Response(content=pdf_bytes, media_type="application/pdf")

    except Exception as e:
        logging.error(f"Error generating PDF report: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate report")

# Chatbot model for handling messages
class ChatMessage(BaseModel):
    message: str

@app.post("/chatbot")
async def chatbot(chat_message: ChatMessage):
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
