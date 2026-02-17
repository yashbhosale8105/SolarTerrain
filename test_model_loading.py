import joblib
import os

# Test loading the model with joblib
model_path = "ml_model/solar_suitability_model.pkl"
if os.path.exists(model_path):
    try:
        model_data = joblib.load(model_path)
        print("✅ Model loaded successfully with joblib")
        print("Model data keys:", model_data.keys() if hasattr(model_data, 'keys') else "Not a dictionary")
        
        if isinstance(model_data, dict):
            print("Model object type:", type(model_data.get('model')))
            print("Scalers available:", 'scalers' in model_data)
            print("Encoders available:", 'encoders' in model_data)
            print("Feature importance available:", 'feature_importance' in model_data)
            print("Evaluation results available:", 'evaluation_results' in model_data)
            
            # Check if feature_columns is available
            if 'feature_columns' in model_data:
                print("✅ Feature columns found in saved model data")
                print("Feature columns:", model_data['feature_columns'])
            else:
                print("❌ Feature columns not found in saved model data")
                print("Available keys:", list(model_data.keys()))
        else:
            print("❌ Model data is not a dictionary")
            
    except Exception as e:
        print(f"❌ Error loading model with joblib: {e}")
else:
    print(f"❌ Model file not found: {model_path}")
