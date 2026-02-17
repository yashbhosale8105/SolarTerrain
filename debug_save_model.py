import joblib
import os
from ml_model.solar_suitability_model import SolarSuitabilityModel

# Test the save_model method directly
model = SolarSuitabilityModel()

# Load data and preprocess
csv_path = "dataset/solar_suitability_dataset.csv"
if model.load_data(csv_path):
    print("✅ Dataset loaded")
    if model.preprocess_data():
        print("✅ Data preprocessed")
        print("Feature columns available:", hasattr(model, 'feature_columns'))
        if hasattr(model, 'feature_columns'):
            print("Feature columns:", model.feature_columns)
        
        # Train models first
        if model.train_models():
            print("✅ Models trained")
            
            # Test save_model
            test_path = "test_model.pkl"
            model.save_model(test_path)
            
            # Check if file was created
            if os.path.exists(test_path):
                print("✅ Model file created")
                # Load and check contents
                loaded_data = joblib.load(test_path)
                print("Keys in saved file:", list(loaded_data.keys()))
                if 'feature_columns' in loaded_data:
                    print("✅ Feature columns found in saved file:", loaded_data['feature_columns'])
                else:
                    print("❌ Feature columns NOT found in saved file")
                
                # Clean up
                os.remove(test_path)
            else:
                print("❌ Model file not created")
        else:
            print("❌ Failed to train models")
    else:
        print("❌ Failed to preprocess data")
else:
    print("❌ Failed to load dataset")
