import requests
import json

def test_pdf_download():
    # First, login to get a token
    login_data = {
        "email": "test@example.com",
        "password": "testpassword123"
    }
    
    login_response = requests.post("http://localhost:8000/login", json=login_data)
    
    if login_response.status_code != 200:
        print(f"Login failed: {login_response.status_code} - {login_response.text}")
        return False
    
    token = login_response.json()["access_token"]
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Get predictions to find an existing prediction ID
    predictions_response = requests.get("http://localhost:8000/predictions", headers=headers)
    
    if predictions_response.status_code != 200:
        print(f"Failed to get predictions: {predictions_response.status_code} - {predictions_response.text}")
        return False
    
    predictions = predictions_response.json()["predictions"]
    
    if not predictions:
        print("No predictions found. Making a test prediction first...")
        
        # Make a test prediction
        prediction_data = {
            "city": "Mumbai",
            "state": "Maharashtra",
            "latitude": 19.0760,
            "longitude": 72.8777
        }
        
        prediction_response = requests.post("http://localhost:8000/predict", json=prediction_data, headers=headers)
        
        if prediction_response.status_code != 200:
            print(f"Prediction failed: {prediction_response.status_code} - {prediction_response.text}")
            return False
        
        # Get predictions again
        predictions_response = requests.get("http://localhost:8000/predictions", headers=headers)
        predictions = predictions_response.json()["predictions"]
    
    if predictions:
        prediction_id = predictions[0]["id"]
        print(f"Testing PDF download for prediction ID: {prediction_id}")
        
        # Test PDF download
        pdf_response = requests.get(f"http://localhost:8000/download-report/{prediction_id}", headers=headers)
        
        if pdf_response.status_code == 200:
            print(f"✅ PDF download successful! Content length: {len(pdf_response.content)} bytes")
            print(f"Content-Type: {pdf_response.headers.get('Content-Type')}")
            print(f"Content-Disposition: {pdf_response.headers.get('Content-Disposition')}")
            
            # Save the PDF file for verification
            with open(f"test_report_{prediction_id}.pdf", "wb") as f:
                f.write(pdf_response.content)
            print(f"✅ PDF saved as test_report_{prediction_id}.pdf")
            return True
        else:
            print(f"❌ PDF download failed: {pdf_response.status_code} - {pdf_response.text}")
            return False
    else:
        print("❌ No predictions available for testing")
        return False

if __name__ == "__main__":
    test_pdf_download()
