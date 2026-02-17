import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Tooltip } from '@mui/material';
import { Brightness4Outlined as Brightness4, Brightness7Outlined as Brightness7 } from '@mui/icons-material';
import { ThemeProviderWrapper, useTheme } from './contexts/ThemeContext';
import Home from './pages/Home';
import LoginPage from './pages/Login';
import MapPage from './pages/Map';
import Dashboard from './pages/Dashboard';
import Feedback from './pages/Feedback';
import Chatbot from './pages/Chatbot';
import PrivateRoute from './components/PrivateRoute';
import PredictionPage from './pages/Prediction';
import ComparePage from './pages/Compare';
import SubsidiesPage from './pages/Subsidies';
import SubsidyApplicationForm from './pages/SubsidyApplicationForm';
import SubsidySelection from './pages/SubsidySelection';
import AnalyticsPage from './pages/Analytics';

function AppContent() {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const isLoggedIn = localStorage.getItem('authToken');

  return (
    <Box sx={{
      minHeight: '100vh',
      minWidth: '100vw',
      background: darkMode
        ? 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1e1e1e 100%)'
        : 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 50%, #f9f6d7 100%)',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 0,
    }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, cursor: 'pointer' }}
            onClick={() => navigate('/')} // Make clickable
          >
            SolarTerrain
          </Typography>
          <Button color="inherit" component={Link} to="/map" sx={{ ml: 2 }}>Map</Button>
          <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
          <Button color="inherit" component={Link} to="/compare">Compare</Button>
          <Button color="inherit" component={Link} to="/subsidies">Subsidies</Button>
          <Button color="inherit" component={Link} to="/chatbot">Chatbot</Button>
          <Button color="inherit" component={Link} to="/feedback">Feedback</Button>
          <Box sx={{ flexGrow: 1 }} />

          {/* Dark/Light Mode Toggle */}
          <Tooltip title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            <IconButton
              onClick={toggleDarkMode}
              color="inherit"
              sx={{
                mr: 2,
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              {darkMode ? <Brightness7 /> : <Brightness4 />}
            </IconButton>
          </Tooltip>

          {isLoggedIn ? (
            <Button
              variant="contained"
              onClick={handleLogout}
              sx={{
                ml: 2,
                bgcolor: 'red',
                color: 'white',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                '&:hover': {
                  bgcolor: 'darkred'
                }
              }}
            >
              Logout
            </Button>
          ) : (
            <Button color="inherit" component={Link} to="/login" sx={{ ml: 2 }}>Login</Button>
          )}
        </Toolbar>
      </AppBar>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><MapPage /></PrivateRoute>} />
        <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/map" element={<PrivateRoute><MapPage /></PrivateRoute>} />
        <Route path="/compare" element={<PrivateRoute><ComparePage /></PrivateRoute>} />
        <Route path="/subsidies" element={<PrivateRoute><SubsidyApplicationForm /></PrivateRoute>} />
        <Route path="/subsidies/select" element={<PrivateRoute><SubsidySelection /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/feedback" element={<PrivateRoute><Feedback /></PrivateRoute>} />
        <Route path="/chatbot" element={<PrivateRoute><Chatbot /></PrivateRoute>} />
        <Route path="/prediction" element={<PrivateRoute><PredictionPage /></PrivateRoute>} />
        <Route path="/analytics" element={<PrivateRoute><AnalyticsPage /></PrivateRoute>} />
      </Routes>
    </Box>
  );
}

function App() {
  return (
    <ThemeProviderWrapper>
      <Router>
        <AppContent />
      </Router>
    </ThemeProviderWrapper>
  );
}

export default App;
