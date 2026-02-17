from backend.database import Database

def test_database_methods():
    print("Testing Database Methods...")
    
    # Initialize database
    db = Database()
    
    # Test get_all_predictions
    try:
        predictions = db.get_all_predictions()
        print(f"✅ get_all_predictions() successful: {len(predictions)} predictions found")
        for pred in predictions:
            print(f"  - {pred}")
    except Exception as e:
        print(f"❌ get_all_predictions() failed: {e}")
    
    # Test save_prediction
    try:
        db.save_prediction("Test Location 2", 92.1)
        print("✅ save_prediction() successful")
    except Exception as e:
        print(f"❌ save_prediction() failed: {e}")

if __name__ == "__main__":
    test_database_methods()
