import sys
import os
import json

# Add the parent directory to Python path for module imports
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from ml_model.solar_suitability_model import SolarSuitabilityModel
from backend.database_fixed import Database

# India states and cities data (copied from indiaStatesCities_expanded.js)
indiaStatesCities = {
    "Maharashtra": [
        "Mumbai", "Pune", "Nagpur", "Aurangabad", "Nashik", "Thane", "Pimpri-Chinchwad",
        "Navi Mumbai", "Kalyan-Dombivli", "Vasai-Virar", "Ulhasnagar", "Kolhapur",
        "Sangli", "Solapur", "Akola"
    ],
    "Gujarat": [
        "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh",
        "Gandhinagar", "Anand", "Nadiad", "Morbi", "Surendranagar", "Bharuch", "Mehsana", "Porbandar"
    ],
    "Karnataka": [
        "Bangalore", "Mysore", "Mangalore", "Hubli", "Bellary", "Davangere", "Belgaum",
        "Gulbarga", "Tumkur", "Shimoga", "Bijapur", "Raichur", "Hospet", "Bagalkot", "Udupi"
    ],
    "Tamil Nadu": [
        "Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli", "Tirunelveli",
        "Tiruppur", "Vellore", "Erode", "Thoothukudi", "Dindigul", "Thanjavur", "Ranipet",
        "Sivakasi", "Karur"
    ],
    "Telangana": [
        "Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Ramagundam",
        "Mahbubnagar", "Nalgonda", "Adilabad", "Suryapet", "Miryalaguda", "Jagtial",
        "Wanaparthy", "Vikarabad", "Jangaon"
    ],
    "Andhra Pradesh": [
        "Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Rajahmundry",
        "Tirupati", "Kadapa", "Anantapur", "Eluru", "Vizianagaram", "Proddatur", "Nandyal",
        "Machilipatnam", "Hindupur"
    ],
    "Kerala": [
        "Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Kannur",
        "Alappuzha", "Palakkad", "Malappuram", "Kottayam", "Pathanamthitta", "Idukki",
        "Ernakulam", "Wayanad", "Kasaragod"
    ],
    "Rajasthan": [
        "Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar",
        "Bharatpur", "Sikar", "Pali", "Sri Ganganagar", "Churu", "Hanumangarh", "Dausa"
    ],
    "Madhya Pradesh": [
        "Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna",
        "Ratlam", "Rewa", "Murwara", "Singrauli", "Burhanpur", "Khandwa", "Bhind"
    ],
    "Uttar Pradesh": [
        "Lucknow", "Kanpur", "Agra", "Varanasi", "Allahabad", "Meerut", "Ghaziabad",
        "Noida", "Moradabad", "Aligarh", "Saharanpur", "Bareilly", "Gorakhpur", "Faizabad", "Jhansi"
    ],
    "West Bengal": [
        "Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Maheshtala", "Rajpur Sonarpur",
        "South Dum Dum", "Rajarhat Gopalpur", "Bhatpara", "Panihati", "Kamarhati", "Bardhaman",
        "Kulti", "Uluberia"
    ],
    "Bihar": [
        "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif",
        "Arrah", "Begusarai", "Katihar", "Munger", "Chhapra", "Danapur", "Bettiah", "Saharsa"
    ],
    "Jharkhand": [
        "Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar", "Phusro",
        "Adityapur", "Giridih", "Ramgarh", "Medininagar", "Chirkunda", "Jamadoba", "Sahibganj", "Chaibasa"
    ],
    "Odisha": [
        "Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore",
        "Bhadrak", "Baripada", "Rayagada", "Jaypur", "Brahmapur", "Jharsuguda", "Paradip", "Bargarh"
    ],
    "Assam": [
        "Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur",
        "Bongaigaon", "Karimganj", "Sivasagar", "Goalpara", "Barpeta", "Golaghat", "Hailakandi", "Lakhimpur"
    ],
    "Punjab": [
        "Chandigarh", "Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Bathinda", "Mohali",
        "Ferozepur", "Moga", "Pathankot", "Hoshiarpur", "Barnala", "Kapurthala", "Sangrur", "Faridkot"
    ],
    "Haryana": [
        "Gurgaon", "Faridabad", "Panipat", "Ambala", "Yamunanagar", "Rohtak", "Hisar",
        "Karnal", "Sonipat", "Panchkula", "Bhiwani", "Sirsa", "Bahadurgarh", "Jind", "Thanesar"
    ],
    "Himachal Pradesh": [
        "Shimla", "Solan", "Mandi", "Kullu", "Dharamshala", "Baddi", "Nahan", "Hamirpur",
        "Una", "Palampur", "Kangra", "Chamba", "Bilaspur", "Sundernagar", "Mandi"
    ],
    "Uttarakhand": [
        "Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rudrapur", "Kashipur", "Rishikesh",
        "Pithoragarh", "Almora", "Nainital", "Mussoorie", "Tehri", "Pauri", "Udham Singh Nagar", "Champawat"
    ],
    "Delhi": [
        "New Delhi", "Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi",
        "Central Delhi", "North East Delhi", "North West Delhi", "South West Delhi",
        "New Delhi", "Karol Bagh", "Lajpat Nagar", "Connaught Place", "Dwarka"
    ],
    "Sikkim": [
        "Gyalshing", "Gangtok", "Namchi", "Mangan", "Ravangla"
    ],
    "Arunachal Pradesh": [
        "Itanagar", "Naharlagun", "Pasighat", "Along", "Tawang"
    ],
    "Nagaland": [
        "Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"
    ],
    "Manipur": [
        "Imphal", "Thoubal", "Bishnupur", "Ukhrul", "Churachandpur"
    ],
    "Mizoram": [
        "Aizawl", "Lunglei", "Saiha", "Champhai", "Serchhip"
    ],
    "Tripura": [
        "Agartala", "Udaipur", "Dharmanagar", "Kailasahar", "Belonia"
    ],
    "Meghalaya": [
        "Shillong", "Tura", "Jowai", "Nongstoin", "Williamnagar"
    ],
    "Goa": [
        "Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"
    ],
    "Chhattisgarh": [
        "Raipur", "Bhilai", "Bilaspur", "Korba", "Durg"
    ],
    "Jammu and Kashmir": [
        "Srinagar", "Jammu", "Anantnag", "Baramulla", "Pulwama"
    ],
    "Puducherry": [
        "Puducherry", "Karaikal", "Mahe", "Yanam"
    ],
    "Chandigarh": [
        "Chandigarh"
    ],
    "Dadra and Nagar Haveli and Daman and Diu": [
        "Daman", "Diu", "Silvassa"
    ],
    "Lakshadweep": [
        "Kavaratti", "Agatti", "Amini", "Kadmat", "Kiltan"
    ],
    "Andaman and Nicobar Islands": [
        "Port Blair", "Havelock Island", "Neil Island", "Diglipur", "Mayabunder"
    ]
}

def add_all_city_predictions():
    print("🌞 Starting prediction generation for all cities in indiaStatesCities...")

    # Initialize model
    model = SolarSuitabilityModel()

    # Load dataset
    dataset_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset.csv')
    additions_path = os.path.join(os.path.dirname(__file__), '../dataset/solar_suitability_dataset_additions.csv')

    if not model.load_data(dataset_path, additions_path):
        print("❌ Failed to load dataset.")
        return

    model.preprocess_data()

    # Load saved model if exists, otherwise train
    model_path = os.path.join(os.path.dirname(__file__), '../ml_model/solar_suitability_model.pkl')
    if not model.load_model(model_path):
        print("⚠️  No saved model found, training new model...")
        model.train_models()
        model.save_model(model_path)

    # Initialize database
    db = Database()

    total_predictions = 0
    skipped_states = []

    for state, cities in indiaStatesCities.items():
        cities_to_process = cities

        print(f"\n📍 Processing state: {state} ({len(cities_to_process)} cities)")

        state_predictions = 0
        skipped_cities = 0

        for city in cities_to_process:
            location = f"{city}, {state}"

            try:
                # Get features (will use state averages if city not found)
                features = model.get_features_by_location(state, city)

                if features is None:
                    print(f"⚠️  No features available for {location}, skipping.")
                    skipped_cities += 1
                    continue

                # Make prediction
                prediction = model.predict_suitability(features)

                # Save prediction to database (for user_id=1 as default)
                db.save_prediction(location, prediction.get("score", 0), user_id=1)

                state_predictions += 1
                total_predictions += 1

                print(f"✅ Predicted for {location}: Score {prediction.get('score', 0):.2f}")

            except Exception as e:
                print(f"❌ Error predicting for {location}: {e}")
                skipped_cities += 1
                continue

        print(f"   → Added {state_predictions} predictions for {state}")
        if skipped_cities > 0:
            print(f"   → Skipped {skipped_cities} cities for {state}")

        if state_predictions == 0:
            skipped_states.append(state)

    print("\n🎉 Prediction generation completed!")
    print(f"   Total predictions added: {total_predictions}")
    print(f"   States with no predictions: {skipped_states}")

    if skipped_states:
        print("⚠️  Some states had no cities with available features. Check dataset for missing state data.")

if __name__ == "__main__":
    add_all_city_predictions()
