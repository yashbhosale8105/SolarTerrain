import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  Divider,
  Alert,
  IconButton,
  Tooltip,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Rating
} from '@mui/material';
import {
  Send as SendIcon,
  LocationOn as LocationIcon,
  Star as StarIcon,
  ThumbUp as ThumbUpIcon,
  Comment as CommentIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  Feedback as FeedbackIcon,
  EmojiEmotions as EmojiIcon
} from '@mui/icons-material';
import { useTheme } from '../contexts/ThemeContext';
import ScrollAnimation from '../components/ScrollAnimation';

export default function Feedback() {
  const [location, setLocation] = useState('');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [feedbackList, setFeedbackList] = useState([]);
  const { darkMode } = useTheme();

  // Mock feedback data
  const mockFeedback = [
    {
      id: 1,
      location: 'Mumbai, Maharashtra',
      feedback: 'Excellent solar potential! The analysis was spot on. My rooftop installation is generating more power than expected.',
      rating: 5,
      date: '2025-07-27',
      user: 'Solar Enthusiast'
    },
    {
      id: 2,
      location: 'Bangalore, Karnataka',
      feedback: 'Great tool for comparing different locations. Helped me make an informed decision about my solar investment.',
      rating: 4,
      date: '2025-07-26',
      user: 'Green Energy User'
    },
    {
      id: 3,
      location: 'Pune, Maharashtra',
      feedback: 'The detailed factor analysis really helped me understand why my location is suitable for solar panels.',
      rating: 5,
      date: '2025-07-25',
      user: 'Tech Professional'
    },
    {
      id: 4,
      location: 'Chennai, Tamil Nadu',
      feedback: 'Very accurate predictions. The comparison feature helped me choose between two potential locations.',
      rating: 4,
      date: '2025-07-24',
      user: 'Business Owner'
    }
  ];

  useEffect(() => {
    setFeedbackList(mockFeedback);
  }, []);

  const handleSubmit = async () => {
    if (!location.trim() || !feedback.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    if (rating === 0) {
      setError('Please provide a rating');
      return;
    }

    setError('');
    
    // Simulate API call
    const newFeedback = {
      id: feedbackList.length + 1,
      location: location,
      feedback: feedback,
      rating: rating,
      date: new Date().toISOString().split('T')[0],
      user: 'You'
    };

    setFeedbackList([newFeedback, ...feedbackList]);
    setLocation('');
    setFeedback('');
    setRating(0);
    setSubmitted(true);

    setTimeout(() => setSubmitted(false), 3000);
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'error';
  };

  const getRatingText = (rating) => {
    if (rating === 5) return 'Excellent';
    if (rating === 4) return 'Very Good';
    if (rating === 3) return 'Good';
    if (rating === 2) return 'Fair';
    return 'Poor';
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header Section */}
      <ScrollAnimation direction="up" delay={0.2}>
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
            Feedback & Reviews
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: 'text.secondary',
              mb: 3,
              maxWidth: 600,
              mx: 'auto'
            }}
          >
            Share your experiences and read feedback from other users about solar suitability in different locations
          </Typography>
        </Box>
      </ScrollAnimation>

      {/* Success Message */}
      {submitted && (
        <ScrollAnimation direction="scale" delay={0.1}>
          <Alert 
            severity="success" 
            sx={{ 
              mb: 3,
              borderRadius: 2,
              '& .MuiAlert-icon': { fontSize: 28 }
            }}
          >
            Thank you for your feedback! Your review has been submitted successfully.
          </Alert>
        </ScrollAnimation>
      )}

      {/* Error Message */}
      {error && (
        <ScrollAnimation direction="up" delay={0.1}>
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              borderRadius: 2
            }}
          >
            {error}
          </Alert>
        </ScrollAnimation>
      )}

      <Grid container spacing={4}>
        {/* Share Experience Form */}
        <Grid item xs={12} lg={6}>
          <ScrollAnimation direction="left" delay={0.3}>
            <Card sx={{ 
              borderRadius: 3,
              boxShadow: 3,
              background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
              border: '1px solid',
              borderColor: darkMode ? '#444' : '#e0e0e0'
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <FeedbackIcon sx={{ mr: 2, color: '#FFD600', fontSize: 32 }} />
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    Share Your Experience
                  </Typography>
                </Box>

                <TextField
                  fullWidth
                  label="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter city and state"
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />

                <TextField
                  fullWidth
                  label="Your Feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share your experience with solar suitability analysis..."
                  multiline
                  rows={4}
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: <CommentIcon sx={{ mr: 1, color: 'text.secondary', alignSelf: 'flex-start', mt: 1 }} />
                  }}
                />

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                    Rate your experience:
                  </Typography>
                  <Rating
                    value={rating}
                    onChange={(event, newValue) => setRating(newValue)}
                    size="large"
                    sx={{
                      '& .MuiRating-iconFilled': {
                        color: '#FFD600'
                      },
                      '& .MuiRating-iconHover': {
                        color: '#FFC000'
                      }
                    }}
                  />
                  {rating > 0 && (
                    <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                      {getRatingText(rating)} experience
                    </Typography>
                  )}
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSubmit}
                  startIcon={<SendIcon />}
                  sx={{
                    bgcolor: '#FFD600',
                    color: '#000',
                    fontWeight: 700,
                    py: 2,
                    borderRadius: 3,
                    fontSize: '1.1rem',
                    textTransform: 'uppercase',
                    boxShadow: '0 8px 24px rgba(255, 214, 0, 0.3)',
                    '&:hover': {
                      bgcolor: '#FFC000',
                      boxShadow: '0 12px 32px rgba(255, 214, 0, 0.4)',
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  Submit Feedback
                </Button>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>

        {/* Recent Feedback */}
        <Grid item xs={12} lg={6}>
          <ScrollAnimation direction="right" delay={0.4}>
            <Card sx={{ 
              borderRadius: 3,
              boxShadow: 3,
              background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
              border: '1px solid',
              borderColor: darkMode ? '#444' : '#e0e0e0',
              height: 'fit-content'
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <EmojiIcon sx={{ mr: 2, color: '#2196F3', fontSize: 32 }} />
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    Recent Feedback
                  </Typography>
                </Box>

                {feedbackList.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <EmojiIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1 }}>
                      No feedback yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Be the first to share your experience!
                    </Typography>
                  </Box>
                ) : (
                  <List sx={{ p: 0 }}>
                    {feedbackList.map((item, index) => (
                      <React.Fragment key={item.id}>
                        <ListItem sx={{ px: 0, py: 2 }}>
                          <ListItemAvatar>
                            <Avatar sx={{ 
                              bgcolor: item.user === 'You' ? '#FFD600' : 'primary.main',
                              color: item.user === 'You' ? '#000' : '#fff'
                            }}>
                              <PersonIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mr: 2 }}>
                                  {item.user}
                                </Typography>
                                <Rating 
                                  value={item.rating} 
                                  readOnly 
                                  size="small"
                                  sx={{
                                    '& .MuiRating-iconFilled': {
                                      color: '#FFD600'
                                    }
                                  }}
                                />
                                <Chip 
                                  label={getRatingText(item.rating)}
                                  color={getRatingColor(item.rating)}
                                  size="small"
                                  sx={{ ml: 1, fontWeight: 600 }}
                                />
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                  <LocationIcon sx={{ mr: 0.5, fontSize: 16, color: 'text.secondary' }} />
                                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                    {item.location}
                                  </Typography>
                                  <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
                                    <ScheduleIcon sx={{ mr: 0.5, fontSize: 16, color: 'text.secondary' }} />
                                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                      {item.date}
                                    </Typography>
                                  </Box>
                                </Box>
                                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                                  {item.feedback}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                        {index < feedbackList.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>
      </Grid>

      {/* Statistics Section */}
      <ScrollAnimation direction="up" delay={0.5}>
        <Card sx={{ 
          mt: 4,
          borderRadius: 3,
          boxShadow: 2,
          background: 'linear-gradient(135deg, #FFD600, #FFC000)',
          color: '#000'
        }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
              Community Insights
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
                  {feedbackList.length}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Total Reviews
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
                  {(feedbackList.reduce((sum, item) => sum + item.rating, 0) / feedbackList.length).toFixed(1)}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Average Rating
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
                  {feedbackList.filter(item => item.rating >= 4).length}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Positive Reviews
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </ScrollAnimation>
    </Box>
  );
} 