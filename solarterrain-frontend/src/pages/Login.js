import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Paper, Tabs, Tab, IconButton, InputAdornment, Link } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const solarBgUrl = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'; // Replace with the new solar panels image URL provided by user

export default function LoginPage() {
  const [tab, setTab] = useState(0);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [regUser, setRegUser] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const navigate = useNavigate();

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

  const handleLogin = async () => {
      if (!loginEmail || !loginPass) {
        alert('Please enter email and password');
        return;
      }
      try {
        const res = await fetch(`${BACKEND_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPass }),
        });
        if (res.ok) {
          const data = await res.json();
          localStorage.setItem('authToken', data.access_token);
          localStorage.setItem('email', loginEmail);
          navigate('/');
        } else {
          const error = await res.json();
          alert('Login failed: ' + (typeof error.detail === 'string' ? error.detail : JSON.stringify(error.detail) || 'Unknown error'));
        }
      } catch (err) {
        alert('Login failed: ' + err.message);
      }
  };

  const handleRegister = async () => {
    if (!regUser || !regEmail || !regPass) {
      alert('Please fill all registration fields');
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: regUser, email: regEmail, password: regPass }),
      });
      if (res.ok) {
        alert('Registration successful! Please login.');
        setTab(0);
        setRegUser('');
        setRegEmail('');
        setRegPass('');
        setShowRegPass(false);
      } else {
        const error = await res.json();
        alert('Registration failed: ' + (error.detail || 'Unknown error'));
      }
    } catch (err) {
      alert('Registration failed: ' + err.message);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Box sx={{
        position: 'fixed',
        top: 0, left: 0, width: '100vw', height: '100vh',
        background: `url(${solarBgUrl}) center center/cover no-repeat`,
        zIndex: 0,
        filter: 'brightness(0.7) blur(1px)'
      }} />
      <svg className="solar-sun" width="180" height="180" viewBox="0 0 200 200" style={{ position: 'absolute', top: 40, left: 40, zIndex: 1, opacity: 0.8, animation: 'rotate 20s linear infinite' }}>
        <circle cx="100" cy="100" r="40" fill="#FFD600" />
        {[...Array(12)].map((_, i) => (
          <rect key={i} x="97" y="10" width="6" height="30" fill="#FFD600" opacity="0.7" transform={`rotate(${i * 30} 100 100)`} />
        ))}
        <style>{`@keyframes rotate {0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}`}</style>
      </svg>
      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
        position: 'relative',
      }}>
        <Paper elevation={8} sx={{
          p: 5,
          minWidth: 350,
          maxWidth: 400,
          borderRadius: 6,
          backdropFilter: 'blur(12px)',
          background: 'rgba(255,255,255,0.15)',
          boxShadow: '0 8px 32px 0 rgba(31,38,135,0.37)',
        }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: 2, color: '#FFD600', fontFamily: 'Orbitron, monospace' }}>SolarTerrain</Typography>
            <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 500, letterSpacing: 1 }}>Clean Energy Portal</Typography>
          </Box>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} centered sx={{ mb: 2 }}>
            <Tab label="Login" sx={{ color: '#FFD600' }} />
            <Tab label="Register" sx={{ color: '#FFD600' }} />
          </Tabs>
          {tab === 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>Login</Typography>
              <TextField
                label="Email"
                fullWidth
                sx={{ mb: 2 }}
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                InputProps={{ style: { color: '#fff' } }}
                InputLabelProps={{ style: { color: '#FFD600' } }}
              />
              <TextField
                label="Password"
                type={showLoginPass ? 'text' : 'password'}
                fullWidth
                sx={{ mb: 1 }}
                value={loginPass}
                onChange={e => setLoginPass(e.target.value)}
                InputProps={{
                  style: { color: '#fff' },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowLoginPass(!showLoginPass)}
                        edge="end"
                        sx={{ color: '#FFD600' }}
                      >
                        {showLoginPass ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                InputLabelProps={{ style: { color: '#FFD600' } }}
              />
              <Box sx={{ textAlign: 'right', mb: 2 }}>
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => {
                    const email = prompt('Please enter your registered email for password reset:');
                    if (email) {
                      fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/request-password-reset`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email }),
                      })
                        .then(res => {
                          if (res.ok) {
                            alert('Password reset email sent. Please check your inbox.');
                          } else {
                            res.json().then(data => {
                              alert('Error: ' + (data.detail || 'Unknown error'));
                            });
                          }
                        })
                        .catch(err => {
                          alert('Error: ' + err.message);
                        });
                    }
                  }}
                  sx={{ color: '#FFD600', cursor: 'pointer' }}
                >
                  Forgot Password?
                </Link>
              </Box>
              <Button variant="contained" color="warning" fullWidth sx={{ fontWeight: 700, letterSpacing: 1, mb: 2 }} onClick={handleLogin}>Login</Button>
            </Box>
          )}
          {tab === 1 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>Register</Typography>
              <TextField
                label="Username"
                fullWidth
                sx={{ mb: 2 }}
                value={regUser}
                onChange={e => setRegUser(e.target.value)}
                InputProps={{ style: { color: '#fff' } }}
                InputLabelProps={{ style: { color: '#FFD600' } }}
              />
              <TextField
                label="Email"
                fullWidth
                sx={{ mb: 2 }}
                value={regEmail}
                onChange={e => setRegEmail(e.target.value)}
                InputProps={{ style: { color: '#fff' } }}
                InputLabelProps={{ style: { color: '#FFD600' } }}
              />
              <TextField
                label="Password"
                type={showRegPass ? 'text' : 'password'}
                fullWidth
                sx={{ mb: 2 }}
                value={regPass}
                onChange={e => setRegPass(e.target.value)}
                InputProps={{
                  style: { color: '#fff' },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowRegPass(!showRegPass)}
                        edge="end"
                        sx={{ color: '#FFD600' }}
                      >
                        {showRegPass ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                InputLabelProps={{ style: { color: '#FFD600' } }}
              />
              <Button variant="contained" color="warning" fullWidth sx={{ fontWeight: 700, letterSpacing: 1, mb: 2 }} onClick={handleRegister}>Register</Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
