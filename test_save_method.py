import joblib
import os
from ml_model.solar_suitability_model import SolarSuitabilityModel

# Create a simple test
model = SolarSuitabilityModel()

# Load and preprocess data
csv_path = "dataset/solar_suitability_dataset.csv"
model.load_data(csv_path)
model.preprocess_data()
model.train_models()

# Test save method directly
test_path = "test_save.pkl"
model.save_model(test_path)

# Check what was saved
if os.path.exists(test_path):
    data = joblib.load(test_path)
    print("Keys in saved file:", list(data.keys()))
    if 'feature_columns' in data:
        print("✅ Feature columns found:", data['feature_columns'])
    else:
        print("❌ Feature columns NOT found")
    
    # Clean up
    os.remove(test_path)
else:
    print("❌ File not created")
