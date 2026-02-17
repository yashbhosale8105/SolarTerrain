# SolarTerrain - Solar Suitability Assessment Platform

A comprehensive web application for assessing solar panel suitability across India, featuring interactive maps, ML predictions, user authentication, and an intelligent chatbot.

## 🌟 Features

- **Interactive Map**: India-focused map with state/city selection
- **ML Predictions**: Solar suitability scoring and classification
- **User Authentication**: Secure login/registration system
- **Dashboard**: Report history and energy trends visualization
- **Chatbot**: AI-powered solar energy assistant
- **Feedback System**: User feedback collection and display
- **PDF Reports**: Downloadable solar assessment reports
- **Modern UI**: Material-UI with dark/light mode support

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm

### Installation

1. **Install Backend Dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd solarterrain-frontend
   npm install --legacy-peer-deps
   ```

### Running the Application

#### Option 1: Using Batch Files (Windows)
1. Double-click `start_backend.bat` to start the backend server
2. Double-click `start_frontend.bat` to start the frontend server

#### Option 2: Manual Start
1. **Start Backend**
   ```bash
   cd backend
   python -m uvicorn main:app --reload
   ```
   Backend will be available at: http://localhost:8000

2. **Start Frontend**
   ```bash
   cd solarterrain-frontend
   npm start
   ```
   Frontend will be available at: http://localhost:3000

## 📁 Project Structure

```
Final_Solarterrain/
├── backend/
│   ├── main.py              # FastAPI backend server
│   └── requirements.txt     # Python dependencies
├── ml_model/
│   └── model_placeholder.py # ML model placeholder
├── solarterrain-frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.js      # Main dashboard
│   │   │   ├── Login.js     # Authentication
│   │   │   ├── Map.js       # Interactive map
│   │   │   ├── Dashboard.js # Reports & trends
│   │   │   ├── Feedback.js  # Feedback system
│   │   │   └── Chatbot.js   # AI chatbot
│   │   └── components/
│   │       └── PrivateRoute.js # Route protection
│   └── package.json
├── start_backend.bat        # Backend startup script
├── start_frontend.bat       # Frontend startup script
└── README.md
```

## 🔧 Configuration

### Backend Configuration
The backend uses in-memory storage by default. For production, you can:
1. Set up MySQL database
2. Update database credentials in `backend/main.py`
3. Uncomment SQLAlchemy imports and database models

### ML Model Integration
Replace `ml_model/model_placeholder.py` with your actual ML model:
```python
def predict(features):
    # Your ML model logic here
    return score, classification
```

## 🎯 Usage Guide

1. **Registration/Login**: Create an account or login with existing credentials
2. **Home Dashboard**: View all available features and navigate to different sections
3. **Interactive Map**: 
   - Select a state by clicking on the map
   - Enter a city name
   - Get solar suitability predictions
   - Download PDF reports
4. **Dashboard**: View prediction history and energy trends
5. **Chatbot**: Ask questions about solar energy, costs, government schemes
6. **Feedback**: Submit and view feedback for locations

## 🔌 API Endpoints

- `POST /register` - User registration
- `POST /login` - User authentication
- `POST /predict` - Solar suitability prediction
- `GET /reports/history` - Prediction history
- `POST /feedback` - Submit feedback
- `GET /feedback/{location_id}` - Get feedback for location
- `POST /compare` - Compare two locations
- `POST /chatbot` - Chat with SolarBot

## 🛠️ Development

### Adding New Features
1. **Backend**: Add new endpoints in `backend/main.py`
2. **Frontend**: Create new components in `solarterrain-frontend/src/pages/`
3. **Routing**: Update routes in `solarterrain-frontend/src/App.js`

### Styling
- Uses Material-UI components
- Custom CSS for animations and effects
- Responsive design for different screen sizes

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `build` folder

### Backend (Render/Heroku)
1. Set environment variables for database
2. Deploy using the provided `requirements.txt`

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected routes
- CORS configuration
- Input validation

## 📊 Data Sources

- Solar radiation data (placeholder)
- Geographic coordinates for Indian states/cities
- Weather patterns (placeholder)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **"Failed to fetch" Error**
   - Ensure backend is running on port 8000
   - Check CORS configuration
   - Verify network connectivity

2. **Module Import Errors**
   - Install all dependencies: `pip install -r requirements.txt`
   - Check Python path configuration

3. **Frontend Build Errors**
   - Use `npm install --legacy-peer-deps`
   - Clear npm cache: `npm cache clean --force`

### Support
For issues and questions, please check the troubleshooting section or create an issue in the repository.

---

**SolarTerrain** - Empowering India's Solar Future 🌞 

---

## 1. **Test Backend Directly**

- Open your browser and go to:  
  **http://localhost:8000/**
- You should see:  
  `{ "message": "SolarTerrain Backend is running!" }`
- If you do **not** see this, your backend is NOT running.  
  - Start it with `start_backend.bat` or:
    ```bash
    cd backend
    python -m uvicorn main:app --reload
    ```

---

## 2. **Test API Docs**

- Go to: **http://localhost:8000/docs**
- You should see the FastAPI Swagger UI.
- Try the `/register` endpoint there with a test user.

---

## 3. **Check Backend Terminal**

- When you try to register from the frontend, does the backend terminal show any log or error?
  - **If yes:** Copy and paste the error here.
  - **If no:** The request is not reaching the backend at all.

---

## 4. **Check Browser Network Tab**

- Open your browser’s **Developer Tools** (F12) → **Network** tab.
- Try to register.
- Click the failed request (to `/register`).
- What is the **Status Code**?  
- What is the **Error Message** in the response?

---

## 5. **Possible Causes & Fixes**

### **A. Backend Not Running**
- Solution: Start the backend.

### **B. Wrong Port**
- Make sure backend is on **8000** and frontend is on **3000**.

### **C. Firewall/Antivirus**
- Temporarily disable Windows Firewall/Antivirus and try again.

### **D. Wrong URL**
- Your frontend should use `http://localhost:8000/register` and `http://localhost:8000/login`.

### **E. HTTPS vs HTTP**
- If your frontend is running on `https://localhost:3000`, but backend is on `http://localhost:8000`, some browsers block this.  
  - Solution: Make sure both are using **http** (not https).

---

## 6. **If All Else Fails**

- **Restart your computer** (sometimes ports get stuck).
- Try running both servers again.

---

### **Please do this:**
1. Tell me if you see 