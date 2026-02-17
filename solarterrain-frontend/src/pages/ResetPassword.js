import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Paper } from '@mui/material';
import { useSearchParams, useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      setMessage('Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      if (res.ok) {
        setMessage('Password reset successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        const error = await res.json();
        setMessage('Error: ' + (error.detail || 'Unknown error'));
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  if (!token) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant="h6" color="error">Invalid or missing token.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Paper sx={{ p: 4, minWidth: 300 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Reset Password</Typography>
        <TextField
          label="New Password"
          type="password"
          fullWidth
          sx={{ mb: 2 }}
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
        />
        <TextField
          label="Confirm Password"
          type="password"
          fullWidth
          sx={{ mb: 2 }}
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
        />
        {message && <Typography sx={{ mb: 2, color: message.startsWith('Error') ? 'error.main' : 'success.main' }}>{message}</Typography>}
        <Button variant="contained" color="primary" fullWidth onClick={handleReset}>Reset Password</Button>
      </Paper>
    </Box>
  );
}
