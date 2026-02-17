"""
Solar Suitability Prediction Model
Implementation of the machine learning algorithms for solar suitability assessment
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.svm import SVR
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import xgboost as xgb
import joblib
import os

class SolarSuitabilityModel:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.encoders = {}
        self.feature_importance = {}
        self.best_model = None
        
    def load_data(self, csv_path, additions_path=None):
        """Load and preprocess the solar suitability dataset"""
        try:
            self.data = pd.read_csv(csv_path)
            print(f"✅ Main dataset loaded successfully: {len(self.data)} cities, {len(self.data.columns)} features")

            # Load additions if provided
            if additions_path and os.path.exists(additions_path):
                additions_data = pd.read_csv(additions_path)
                self.data = pd.concat([self.data, additions_data], ignore_index=True)
                print(f"✅ Additions loaded: {len(additions_data)} additional cities")

            print(f"✅ Total dataset: {len(self.data)} cities")
            return True
        except Exception as e:
            print(f"❌ Error loading dataset: {e}")
            return False
    
    def preprocess_data(self):
        """Preprocess the data for machine learning"""
        # Separate numerical and categorical features
        numerical_features = [
            'Solar_Irradiance_kWh_m2', 'Average_Temperature_C', 'Annual_Rainfall_mm',
            'Wind_Speed_m_s', 'Air_Quality_Index', 'Elevation_m', 'Slope_Degrees',
            'Aspect_Degrees', 'Proximity_to_Grid_km', 'Infrastructure_Score',
            'Population_Density_km2', 'GDP_per_Capita_Rs', 'Energy_Consumption_kWh',
            'Cloud_Cover_Percentage', 'ROI_Score'
        ]
        
        categorical_features = ['Land_Use_Type', 'Government_Incentives', 'Air_Pollution_Level', 'Maintenance_Accessibility']
        
        # Handle missing values
        self.data = self.data.ffill()
        
        # Scale numerical features
        scaler = StandardScaler()
        self.data[numerical_features] = scaler.fit_transform(self.data[numerical_features])
        self.scalers['numerical'] = scaler
        
        # Encode categorical features
        for feature in categorical_features:
            if feature in self.data.columns:
                encoder = LabelEncoder()
                self.data[feature] = encoder.fit_transform(self.data[feature])
                self.encoders[feature] = encoder
        
        # Prepare features and target
        feature_columns = numerical_features + categorical_features
        self.X = self.data[feature_columns]
        self.y = self.data['Suitability_Score']
        
        # Set feature columns for later use
        self.feature_columns = list(self.X.columns)
        
        print(f"✅ Data preprocessed: {len(self.X.columns)} features ready for training")
        return True
    
    def train_models(self):
        """Train multiple machine learning models"""
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            self.X, self.y, test_size=0.2, random_state=42
        )
        
        # 1. Random Forest
        print("🌳 Training Random Forest...")
        rf_model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42
        )
        rf_model.fit(X_train, y_train)
        self.models['random_forest'] = rf_model
        
        # 2. XGBoost
        print("🚀 Training XGBoost...")
        xgb_model = xgb.XGBRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42
        )
        xgb_model.fit(X_train, y_train)
        self.models['xgboost'] = xgb_model
        
        # 3. Gradient Boosting
        print("📈 Training Gradient Boosting...")
        gb_model = GradientBoostingRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42
        )
        gb_model.fit(X_train, y_train)
        self.models['gradient_boosting'] = gb_model
        
        # 4. Support Vector Regression
        print("🔍 Training SVR...")
        svr_model = SVR(
            kernel='rbf',
            C=1.0,
            epsilon=0.1,
            gamma='scale'
        )
        svr_model.fit(X_train, y_train)
        self.models['svr'] = svr_model
        
        # Evaluate models
        self.evaluate_models(X_test, y_test)
        
        # Select best model
        self.select_best_model()
        
        return True
    
    def evaluate_models(self, X_test, y_test):
        """Evaluate all trained models"""
        print("\n📊 Model Evaluation Results:")
        print("=" * 60)
        
        results = {}
        for name, model in self.models.items():
            # Make predictions
            y_pred = model.predict(X_test)
            
            # Calculate metrics
            r2 = r2_score(y_test, y_pred)
            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            mape = np.mean(np.abs((y_test - y_pred) / y_test)) * 100
            
            results[name] = {
                'r2': r2,
                'mae': mae,
                'rmse': rmse,
                'mape': mape
            }
            
            print(f"{name.upper():<20} | R²: {r2:.3f} | MAE: {mae:.2f} | RMSE: {rmse:.2f} | MAPE: {mape:.1f}%")
        
        self.evaluation_results = results
        print("=" * 60)
    
    def select_best_model(self):
        """Select the best performing model based on R² score"""
        best_model_name = max(self.evaluation_results.keys(), 
                            key=lambda x: self.evaluation_results[x]['r2'])
        self.best_model = self.models[best_model_name]
        
        print(f"\n🏆 Best Model: {best_model_name.upper()}")
        print(f"   R² Score: {self.evaluation_results[best_model_name]['r2']:.3f}")
        
        # Get feature importance for tree-based models
        if hasattr(self.best_model, 'feature_importances_'):
            self.feature_importance = dict(zip(self.X.columns, self.best_model.feature_importances_))
            self.feature_importance = dict(sorted(self.feature_importance.items(), 
                                                key=lambda x: x[1], reverse=True))
    
    def cross_validate(self, cv_folds=5):
        """Perform cross-validation on the best model"""
        print(f"\n🔬 Cross-Validation ({cv_folds}-fold):")
        cv_scores = cross_val_score(self.best_model, self.X, self.y, cv=cv_folds, scoring='r2')
        
        print(f"   Mean R²: {cv_scores.mean():.3f}")
        print(f"   Std R²: ±{cv_scores.std() * 2:.3f}")
        print(f"   Min R²: {cv_scores.min():.3f}")
        print(f"   Max R²: {cv_scores.max():.3f}")
        
        return cv_scores
    
    def predict_suitability(self, location_features):
        """Predict solar suitability for a given location"""
        if self.best_model is None:
            raise ValueError("Model not trained. Please train the model first.")
        
        print(f"🔍 Input features for prediction: {location_features}")  # Log input features
        if isinstance(location_features, dict):
            # Encode categorical features using stored encoders
            categorical_features = ['Land_Use_Type', 'Government_Incentives', 'Air_Pollution_Level', 'Maintenance_Accessibility']
            for cat_feat in categorical_features:
                if cat_feat in location_features and cat_feat in self.encoders:
                    val = location_features[cat_feat]
                    encoder = self.encoders[cat_feat]
                    if isinstance(val, str):
                        if val in encoder.classes_:
                            location_features[cat_feat] = int(encoder.transform([val])[0])
                        else:
                            # Handle unknown category by assigning a default or most frequent class
                            location_features[cat_feat] = 0
                    else:
                        # If already numeric, keep as is
                        location_features[cat_feat] = int(val)
            
            # Convert dict to array in the correct order
            feature_array = []
            # Use feature_columns if available (from loaded model), otherwise use self.X.columns
            feature_columns = getattr(self, 'feature_columns', None)
            if feature_columns is None and hasattr(self, 'X'):
                feature_columns = self.X.columns
            elif feature_columns is None:
                raise ValueError("Feature columns not available for prediction")
            
            for col in feature_columns:
                if col in location_features:
                    feature_array.append(location_features[col])
                else:
                    feature_array.append(0)  # Default value
            location_features = np.array(feature_array).reshape(1, -1)
            
            # Convert to DataFrame with proper feature names to avoid warnings
            import pandas as pd
            location_features_df = pd.DataFrame(location_features, columns=feature_columns)
        
        # Make prediction
        score = self.best_model.predict(location_features_df)
        score = score[0]  # Get the first prediction score
        
        # Classify the result
        classification = self.classify_suitability(score)
        
        return {
            'score': round(score, 2),
            'class': classification,
            'confidence': self.calculate_confidence(score)
        }
    
    def classify_suitability(self, score):
        """Classify suitability score into categories"""
        if score >= 85:
            return "Excellent"
        elif score >= 75:
            return "Good"
        elif score >= 60:
            return "Fair"
        else:
            return "Poor"
    
    def calculate_confidence(self, score):
        """Calculate confidence level based on score"""
        if score >= 90:
            return "Very High"
        elif score >= 80:
            return "High"
        elif score >= 70:
            return "Medium"
        else:
            return "Low"
    
    def get_average_features_by_state(self, state):
        """Get average features for all cities in a given state from the dataset"""
        if self.data is None:
            raise ValueError("Dataset not loaded. Please load the dataset first.")

        # Filter data for the given state
        state_data = self.data[self.data['State'].str.lower() == state.lower()]

        if state_data.empty:
            return None

        # Calculate averages for numerical features
        numerical_features = [
            'Solar_Irradiance_kWh_m2', 'Average_Temperature_C', 'Annual_Rainfall_mm',
            'Wind_Speed_m_s', 'Air_Quality_Index', 'Elevation_m', 'Slope_Degrees',
            'Aspect_Degrees', 'Proximity_to_Grid_km', 'Infrastructure_Score',
            'Population_Density_km2', 'GDP_per_Capita_Rs', 'Energy_Consumption_kWh',
            'Cloud_Cover_Percentage', 'ROI_Score'
        ]

        categorical_features = ['Land_Use_Type', 'Government_Incentives', 'Air_Pollution_Level', 'Maintenance_Accessibility']

        features = {}
        for col in numerical_features:
            if col in state_data.columns:
                features[col] = state_data[col].mean()

        # For categorical features, use the most common value
        for col in categorical_features:
            if col in state_data.columns:
                features[col] = state_data[col].mode().iloc[0] if not state_data[col].mode().empty else 'Unknown'

        # Add state and city (will be overridden)
        features['State'] = state
        features['City'] = 'Average'

        return features

    def get_features_by_location(self, state, city):
        """Get features for a given state and city from the dataset, with fallback to state averages"""
        if self.data is None:
            raise ValueError("Dataset not loaded. Please load the dataset first.")

        # Filter data for the given state and city
        # Assuming the dataset has 'State' and 'City' columns
        location_data = self.data[
            (self.data['State'].str.lower() == state.lower()) &
            (self.data['City'].str.lower() == city.lower())
        ]

        if not location_data.empty:
            # Get the first matching row
            row = location_data.iloc[0]

            # Convert to dictionary, excluding the target columns if present
            features = {}
            for col in self.data.columns:
                if col not in ['Suitability_Score', 'Suitability_Class']:  # Exclude target columns
                    features[col] = row[col]

            return features
        else:
            # Fallback to state averages
            print(f"City '{city}' not found in dataset for state '{state}'. Using state averages.")
            return self.get_average_features_by_state(state)

    def get_feature_importance(self, top_n=10):
        """Get top N most important features"""
        if not self.feature_importance:
            return "Feature importance not available for this model type"
        
        top_features = list(self.feature_importance.items())[:top_n]
        return top_features
    
    def save_model(self, filepath="ml_model/solar_suitability_model.pkl"):
        """Save the trained model"""
        if self.best_model is not None:
            model_data = {
                'model': self.best_model,
                'scalers': self.scalers,
                'encoders': self.encoders,
                'feature_importance': self.feature_importance,
                'evaluation_results': self.evaluation_results,
                'feature_columns': self.feature_columns if hasattr(self, 'feature_columns') else None,
                'data': self.data if hasattr(self, 'data') else None
            }
            joblib.dump(model_data, filepath)
            print(f"✅ Model saved to: {filepath}")
            print("Model training and evaluation completed successfully!")
        else:
            print("❌ No trained model to save")
    
    def load_model(self, filepath):
        """Load a trained model"""
        if os.path.exists(filepath):
            model_data = joblib.load(filepath)
            self.best_model = model_data['model']
            self.scalers = model_data['scalers']
            self.encoders = model_data['encoders']
            self.feature_importance = model_data['feature_importance']
            self.evaluation_results = model_data['evaluation_results']
            # Set feature columns for prediction
            if 'feature_columns' in model_data and model_data['feature_columns'] is not None:
                self.feature_columns = model_data['feature_columns']
            # Restore dataset if present
            if 'data' in model_data and model_data['data'] is not None:
                self.data = model_data['data']
            else:
                self.data = None
            print(f"✅ Model loaded from: {filepath}")
            return True
        else:
            print(f"❌ Model file not found: {filepath}")
            return False

def main():
    """Main function to demonstrate the model training and evaluation"""
    print("🌞 Solar Suitability Prediction Model")
    print("=" * 50)
    
    # Initialize model
    model = SolarSuitabilityModel()
    
    # Load data
    csv_path = "dataset/solar_suitability_dataset.csv"
    if not model.load_data(csv_path):
        print("❌ Failed to load dataset. Please check the file path.")
        return
    
    # Preprocess data
    if not model.preprocess_data():
        print("❌ Failed to preprocess data.")
        return
    
    # Train models
    if not model.train_models():
        print("❌ Failed to train models.")
        return
    
    # Cross-validation
    cv_scores = model.cross_validate()
    
    # Show feature importance
    print("\n📊 Top 10 Most Important Features:")
    print("-" * 40)
    feature_importance = model.get_feature_importance(10)
    for i, (feature, importance) in enumerate(feature_importance, 1):
        print(f"{i:2d}. {feature:<25} : {importance:.3f}")
    
    # Example prediction
    print("\n🎯 Example Prediction:")
    print("-" * 30)
    
    # Sample location features (Mumbai-like)
    sample_features = {
        'Solar_Irradiance_kWh_m2': 5.2,
        'Average_Temperature_C': 27.5,
        'Annual_Rainfall_mm': 2428,
        'Wind_Speed_m_s': 3.2,
        'Air_Quality_Index': 156,
        'Elevation_m': 14,
        'Slope_Degrees': 2,
        'Aspect_Degrees': 180,
        'Proximity_to_Grid_km': 0.5,
        'Infrastructure_Score': 85,
        'Population_Density_km2': 21000,
        'GDP_per_Capita_Rs': 450000,
        'Energy_Consumption_kWh': 1800,
        'Cloud_Cover_Percentage': 45,
        'ROI_Score': 78,
        'Land_Use_Type': 'Urban',
        'Government_Incentives': 'High',
        'Air_Pollution_Level': 'High',
        'Maintenance_Accessibility': 'Excellent'
    }
    
    prediction = model.predict_suitability(sample_features)
    print(f"Location: Mumbai, Maharashtra")
    print(f"Suitability Score: {prediction['score']}")
    print(f"Classification: {prediction['class']}")
    print(f"Confidence: {prediction['confidence']}")
    
    # Save model
    model.save_model("solar_suitability_model.pkl")
    
    print("\n✅ Model training and evaluation completed successfully!")

if __name__ == "__main__":
    main() 