import requests

# Login with provided credentials
login_url = 'http://127.0.0.1:8000/login'
login_data = {'email': 'yashbhosale8105@gmail.com', 'password': 'Y@sh8105'}

try:
    login_response = requests.post(login_url, json=login_data)
    print(f'Login Status: {login_response.status_code}')

    if login_response.status_code == 200:
        token = login_response.json()['access_token']
        print('Successfully logged in and got token')

        # Test multiple locations
        locations = ['Mangalore, Karnataka', 'Nashik, Maharashtra', 'Mumbai, Maharashtra']

        for location in locations:
            predict_url = 'http://127.0.0.1:8000/predict'
            predict_headers = {'Content-Type': 'application/json', 'Authorization': f'Bearer {token}'}
            predict_data = {'location': location}
            predict_response = requests.post(predict_url, json=predict_data, headers=predict_headers)

            print(f'Location: {location}')
            print(f'Predict Status: {predict_response.status_code}')

            if predict_response.status_code == 200:
                data = predict_response.json()
                print(f'Score: {data.get("score", "N/A")}, Class: {data.get("class", "N/A")}')
            else:
                print(f'Error: {predict_response.text}')
            print('---')
    else:
        print(f'Login Response: {login_response.text}')

except Exception as e:
    print(f'Error: {e}')
