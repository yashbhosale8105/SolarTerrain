import pickle

# Load the model
with open('solar_suitability_model.pkl', 'rb') as file:
    model = pickle.load(file)

# Check model details
print("Model details:", model)
