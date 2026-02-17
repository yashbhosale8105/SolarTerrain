import pickle
import joblib
import numpy as np
import os

# Get the absolute path to the model file
current_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(current_dir, 'solar_suitability_model.pkl')

with open(model_path, 'rb') as f:
    model_data = joblib.load(f)
    model = model_data['model']

def predict_solar_suitability(input_data):
    """
    Predict solar suitability based on input features.
    
    Parameters:
    - input_data: A list or array of input features.
    
    Returns:
    - Prediction result from the model.
    """
    # Ensure input data is in the correct format
    input_array = np.array(input_data).reshape(1, -1)  # Reshape for a single sample
    prediction = model.predict(input_array)
    return prediction

# Show model info
print("Model type:", type(model))
print("\nParameters:\n", model.get_params())
print("\nFeature Names:\n", getattr(model, 'feature_names_in_', 'Not available'))
print("\nFeature Importances:\n", getattr(model, 'feature_importances_', 'Not available'))
