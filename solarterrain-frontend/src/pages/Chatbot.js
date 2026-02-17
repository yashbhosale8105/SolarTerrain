import React, { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Paper, 
  TextField, 
  Grid, 
  Card, 
  CardContent, 
  Avatar,
  Container,
  IconButton,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import SendIcon from '@mui/icons-material/Send';
import SettingsIcon from '@mui/icons-material/Settings';

// Gemini API Configuration
const GEMINI_API_KEY = 'AIzaSyAPz7xg-OwmM6a64K_JAhYlSnd2zAJdRR0'; // Replace with your actual API key
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

export default function Chatbot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! I\'m SolarBot, your advanced solar energy assistant. Ask me anything about solar panels, subsidies, installation, energy generation, or any solar-related questions!',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showError, setShowError] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // System prompt to guide Gemini's responses
  const systemPrompt = `You are SolarBot, an expert solar energy assistant. Your role is to provide accurate, helpful information about:
- Solar panel technology and types
- Government subsidies and incentives for solar installation
- Installation costs, processes, and ROI calculations
- Energy generation and efficiency
- Maintenance and best practices
- Environmental benefits
- Financial savings and payback periods

Provide clear, concise, and accurate answers. Be friendly and professional. If asked about topics outside solar energy, politely redirect to solar-related questions.`;

  const callGeminiAPI = async (userMessage) => {
    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\nUser Question: ${userMessage}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to get response from Gemini');
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Invalid response format from Gemini API');
      }
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    // Check if API key is configured
    if (GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      setError('Please configure your Gemini API key in the code');
      setShowError(true);
      return;
    }

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputMessage;
    setInputMessage('');
    setLoading(true);

    try {
      // Call Gemini API
      const geminiResponse = await callGeminiAPI(currentMessage);
      
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: geminiResponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'Sorry, I encountered an error processing your request. This could be due to API configuration issues or network problems. Please check your API key and try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setError(error.message);
      setShowError(true);
    }
    setLoading(false);
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleCloseError = () => {
    setShowError(false);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Error Snackbar */}
      <Snackbar 
        open={showError} 
        autoHideDuration={6000} 
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      {/* Header Section */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography 
          variant="h3" 
          sx={{ 
            fontWeight: 700,
            mb: 2,
            background: 'linear-gradient(45deg, #FFD600, #2196F3)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          SolarBot AI Assistant
        </Typography>
        <Typography 
          variant="h6" 
          sx={{ 
            color: 'text.secondary',
            mb: 1,
            maxWidth: 600,
            mx: 'auto'
          }}
        >
    
        </Typography>
        <Typography 
          variant="body2" 
          sx={{ 
            color: 'text.secondary',
            maxWidth: 700,
            mx: 'auto'
          }}
        >
          Ask me anything about solar energy, government subsidies, installation costs, ROI calculations, and more!
        </Typography>
      </Box>

      <Grid container justifyContent="center">
        <Grid item xs={12} md={10} lg={8}>
          <Card sx={{ 
            height: '75vh', 
            display: 'flex', 
            flexDirection: 'column',
            borderRadius: 3,
            boxShadow: 3,
            background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)'
          }}>
            {/* Chat Header */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              p: 3, 
              borderBottom: 1, 
              borderColor: darkMode ? '#444444' : '#e0e0e0',
              background: darkMode ? '#1a1a1a' : '#f5f5f5'
            }}>
              <Avatar sx={{ 
                bgcolor: '#FFD600', 
                mr: 2,
                width: 48,
                height: 48
              }}>
                <SmartToyIcon sx={{ color: '#000' }} />
              </Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ 
                  color: darkMode ? '#ffffff' : '#000000',
                  fontWeight: 600
                }}>
                  SolarBot AI
                </Typography>
                
              </Box>
            </Box>

            {/* Messages Area */}
            <Box sx={{ 
              flexGrow: 1, 
              overflowY: 'auto', 
              p: 3,
              background: darkMode ? '#1e1e1e' : '#ffffff'
            }}>
              {messages.map((message) => (
                <Box
                  key={message.id}
                  sx={{
                    display: 'flex',
                    justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                    mb: 2
                  }}
                >
                  <Card
                    sx={{
                      maxWidth: '70%',
                      bgcolor: message.sender === 'user' 
                        ? '#FFD600' 
                        : darkMode ? '#2d2d2d' : '#f5f5f5',
                      color: message.sender === 'user' 
                        ? '#000000' 
                        : darkMode ? '#ffffff' : '#000000',
                      borderRadius: 2,
                      boxShadow: 2
                    }}
                  >
                    <CardContent sx={{ py: 1.5, px: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {message.sender === 'bot' && (
                          <Avatar sx={{ 
                            width: 24, 
                            height: 24, 
                            mr: 1, 
                            bgcolor: '#FFD600'
                          }}>
                            <SmartToyIcon sx={{ fontSize: 16, color: '#000' }} />
                          </Avatar>
                        )}
                        {message.sender === 'user' && (
                          <Avatar sx={{ 
                            width: 24, 
                            height: 24, 
                            mr: 1, 
                            bgcolor: darkMode ? '#ffffff' : '#2196F3'
                          }}>
                            <PersonIcon sx={{ 
                              fontSize: 16, 
                              color: darkMode ? '#000000' : '#ffffff' 
                            }} />
                          </Avatar>
                        )}
                        <Typography variant="caption" sx={{ 
                          color: message.sender === 'user' 
                            ? '#000000' 
                            : darkMode ? '#b0b0b0' : '#666666',
                          fontWeight: 500
                        }}>
                          {message.sender === 'user' ? 'You' : 'SolarBot'} • {formatTime(message.timestamp)}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ 
                        color: message.sender === 'user' 
                          ? '#000000' 
                          : darkMode ? '#ffffff' : '#000000',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap'
                      }}>
                        {message.text}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              ))}
              {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
                  <Card sx={{ 
                    maxWidth: '70%', 
                    bgcolor: darkMode ? '#2d2d2d' : '#f5f5f5',
                    borderRadius: 2
                  }}>
                    <CardContent sx={{ py: 1.5, px: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Avatar sx={{ 
                          width: 24, 
                          height: 24, 
                          mr: 1, 
                          bgcolor: '#FFD600'
                        }}>
                          <SmartToyIcon sx={{ fontSize: 16, color: '#000' }} />
                        </Avatar>
                        <Typography variant="caption" sx={{ 
                          color: darkMode ? '#b0b0b0' : '#666666',
                          fontWeight: 500
                        }}>
                          SolarBot • Thinking...
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ 
                        color: darkMode ? '#b0b0b0' : '#666666'
                      }}>
                        Analyzing your question...
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              )}
              <div ref={messagesEndRef} />
            </Box>

            {/* Input Area */}
            <Box sx={{ 
              p: 3, 
              borderTop: 1, 
              borderColor: darkMode ? '#444444' : '#e0e0e0',
              background: darkMode ? '#1a1a1a' : '#f5f5f5'
            }}>
              <Box component="form" onSubmit={handleSendMessage} sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  placeholder="Ask me about solar energy, subsidies, installation costs..."
                  disabled={loading}
                  size="medium"
                  multiline
                  maxRows={3}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: darkMode ? '#2d2d2d' : '#ffffff',
                      color: darkMode ? '#ffffff' : '#000000',
                      '& fieldset': {
                        borderColor: darkMode ? '#555555' : '#cccccc',
                      },
                      '&:hover fieldset': {
                        borderColor: '#FFD600',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#FFD600',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: darkMode ? '#b0b0b0' : '#666666',
                      '&.Mui-focused': {
                        color: '#FFD600',
                      },
                    },
                    '& .MuiInputBase-input': {
                      color: darkMode ? '#ffffff' : '#000000',
                    },
                    '& .MuiInputBase-input::placeholder': {
                      color: darkMode ? '#888888' : '#999999',
                      opacity: 1,
                    },
                  }}
                />
                <Tooltip title="Send message">
                  <IconButton
                    type="submit"
                    disabled={loading || !inputMessage.trim()}
                    sx={{
                      bgcolor: '#FFD600',
                      color: '#000000',
                      width: 56,
                      height: 56,
                      '&:hover': {
                        bgcolor: '#FFC000',
                      },
                      '&:disabled': {
                        bgcolor: darkMode ? '#666666' : '#cccccc',
                        color: darkMode ? '#999999' : '#666666',
                      },
                    }}
                  >
                    <SendIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}