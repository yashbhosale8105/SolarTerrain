import sys
import os
import joblib

# Add parent directory to Python path to find ml_model
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import ml_model.solar_suitability_model as solar_model

# Initialize model
model_instance = solar_model.SolarSuitabilityModel()

# Fix path issues - use absolute paths relative to project root
project_root = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(project_root, "ml_model", "solar_suitability_model.pkl")

print(f"🔍 Debugging model loading from: {model_path}")
print(f"File exists: {os.path.exists(model_path)}")

if os.path.exists(model_path):
    # Check what's in the model file
    model_data = joblib.load(model_path)
    print(f"Keys in model file: {list(model_data.keys())}")
    print(f"Feature columns available: {'feature_columns' in model_data}")
    
    if 'feature_columns' in model_data:
        print(f"Feature columns: {model_data['feature_columns']}")
    
    # Now try to load the model
    print("\n🔍 Loading model through SolarSuitabilityModel class...")
    if model_instance.load_model(model_path):
        print("✅ Model loaded successfully through class method")
        
        # Check if feature_columns is available in the instance
        if hasattr(model_instance, 'feature_columns'):
            print(f"✅ Feature columns available in instance: {model_instance.feature_columns}")
        else:
            print("❌ Feature columns NOT available in instance")
            
        # Check other attributes
        print(f"Best model type: {type(model_instance.best_model)}")
        print(f"Scalers available: {bool(model_instance.scalers)}")
        print(f"Encoders available: {bool(model_instance.encoders)}")
        
    else:
        print("❌ Model failed to load through class method")
else:
    print("❌ Model file does not exist")
