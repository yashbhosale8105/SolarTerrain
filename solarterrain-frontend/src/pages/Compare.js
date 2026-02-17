import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Link,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  CompareOutlined as CompareIcon,
  LocationOn as LocationIcon,
  TrendingUp as TrendingUpIcon,
  Lightbulb as LightbulbIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  School as SchoolIcon,
  Business as BusinessIcon,
  Home as HomeIcon,
  Nature as NatureIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import ScrollAnimation from '../components/ScrollAnimation';
import { indiaStatesCities } from '../data/indiaStatesCities';

export default function Compare() {
  const [state1, setState1] = useState('');
  const [city1, setCity1] = useState('');
  const [state2, setState2] = useState('');
  const [city2, setCity2] = useState('');
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  const handleCompare = () => {
    if (!state1 || !city1 || !state2 || !city2) {
      setError('Please select both locations to compare');
      return;
    }

    // Simulate comparison results
    const mockComparison = {
      location1: { state: state1, city: city1, score: 95.5, class: 'Excellent' },
      location2: { state: state2, city: city2, score: 87.2, class: 'Good' },
      factors: {
        sunlight: { loc1: 85, loc2: 78 },
        temperature: { loc1: 28, loc2: 32 },
        humidity: { loc1: 65, loc2: 72 },
        elevation: { loc1: 14, loc2: 920 },
        rainfall: { loc1: 2200, loc2: 1800 }
      }
    };

    setComparison(mockComparison);
    setError('');
  };

  const getClassColor = (className) => {
    switch (className) {
      case 'Excellent': return 'success';
      case 'Good': return 'primary';
      case 'Fair': return 'warning';
      default: return 'default';
    }
  };

  const suggestions = [
    {
      title: "Residential Solar Installation",
      tips: [
        "Consider roof orientation and angle for optimal sun exposure",
        "Check for shading from trees or nearby buildings",
        "Evaluate your current electricity consumption patterns",
        "Research local solar incentives and rebates",
        "Get multiple quotes from certified installers"
      ]
    },
    {
      title: "Commercial Solar Projects",
      tips: [
        "Assess available rooftop or ground space",
        "Calculate energy demand and peak usage times",
        "Consider net metering and energy storage options",
        "Evaluate tax benefits and depreciation advantages",
        "Plan for minimal operational disruption during installation"
      ]
    },
    {
      title: "Environmental Impact",
      tips: [
        "Solar panels reduce carbon footprint significantly",
        "Consider the manufacturing impact of panels",
        "Plan for end-of-life panel recycling",
        "Monitor local wildlife and ecosystem effects",
        "Support sustainable energy transition"
      ]
    }
  ];

  const stateList = Object.keys(indiaStatesCities);
  const cityList1 = state1 ? indiaStatesCities[state1] : [];
  const cityList2 = state2 ? indiaStatesCities[state2] : [];

  return (
    <Box sx={{ p: 3, textAlign: 'center' }}>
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
            Compare Solar Suitability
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
            Compare two locations to find the best solar investment opportunity
          </Typography>
        </Box>
      </ScrollAnimation>

      {/* Location Selection */}
      <ScrollAnimation direction="scale" delay={0.3}>
        <Card sx={{
          mb: 4,
          borderRadius: 3,
          boxShadow: 3
        }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <Grid container spacing={3} justifyContent="center">
              {/* Location 1 */}
              <Grid item xs={12} md={5}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
                  Location 1
                </Typography>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>State 1</InputLabel>
                  <Select
                    value={state1}
                    label="State 1"
                    onChange={(e) => {
                      setState1(e.target.value);
                      setCity1('');
                    }}
                  >
                    {stateList.map(state => (
                      <MenuItem key={state} value={state}>{state}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>City 1</InputLabel>
                  <Select
                    value={city1}
                    label="City 1"
                    onChange={(e) => setCity1(e.target.value)}
                    disabled={!state1}
                  >
                    {cityList1.map(city => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* VS Divider */}
              <Grid item xs={12} md={2} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'primary.main',
                  color: 'white'
                }}>
                  <CompareIcon sx={{ fontSize: 32, mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    VS
                  </Typography>
                </Box>
              </Grid>

              {/* Location 2 */}
              <Grid item xs={12} md={5}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'secondary.main' }}>
                  Location 2
                </Typography>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>State 2</InputLabel>
                  <Select
                    value={state2}
                    label="State 2"
                    onChange={(e) => {
                      setState2(e.target.value);
                      setCity2('');
                    }}
                  >
                    {stateList.map(state => (
                      <MenuItem key={state} value={state}>{state}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>City 2</InputLabel>
                  <Select
                    value={city2}
                    label="City 2"
                    onChange={(e) => setCity2(e.target.value)}
                    disabled={!state2}
                  >
                    {cityList2.map(city => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Compare Button */}
            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleCompare}
                startIcon={<CompareIcon />}
                sx={{
                  bgcolor: '#FFD600',
                  color: '#000',
                  fontWeight: 700,
                  px: 6,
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
                Compare Locations
              </Button>
            </Box>
          </CardContent>
        </Card>
      </ScrollAnimation>

      {/* Error Display */}
      {error && (
        <ScrollAnimation direction="up" delay={0.4}>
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

      {/* Comparison Results */}
      {comparison && (
        <ScrollAnimation direction="scale" delay={0.5}>
          <Card sx={{
            mb: 4,
            borderRadius: 3,
            boxShadow: 3
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
                Comparison Results
              </Typography>

                            <Grid container spacing={4} justifyContent="center" alignItems="center">
                {/* Location 1 Results */}
                <Grid item xs={12} md={6}>
                  <Card sx={{ 
                    p: 4, 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #FFD600, #FFC000)',
                    color: '#000',
                    borderRadius: 3,
                    boxShadow: 3,
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 10, 
                      right: 10, 
                      bgcolor: 'rgba(0,0,0,0.1)', 
                      borderRadius: '50%', 
                      p: 1 
                    }}>
                      <LocationIcon sx={{ fontSize: 24, color: '#000' }} />
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: '#000' }}>
                      {comparison.location1.city}
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 3, color: '#666' }}>
                      {comparison.location1.state}
                    </Typography>
                    <Typography variant="h2" sx={{ fontWeight: 900, mb: 3, color: '#000' }}>
                      {comparison.location1.score}
                    </Typography>
                    <Chip 
                      label={comparison.location1.class} 
                      color={getClassColor(comparison.location1.class)}
                      sx={{ 
                        fontWeight: 700, 
                        fontSize: '1.1rem',
                        px: 3,
                        py: 1,
                        bgcolor: '#000',
                        color: '#FFD600'
                      }}
                    />
                  </Card>
                </Grid>

                {/* Location 2 Results */}
                <Grid item xs={12} md={6}>
                  <Card sx={{ 
                    p: 4, 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #2196F3, #1976D2)',
                    color: '#fff',
                    borderRadius: 3,
                    boxShadow: 3,
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 10, 
                      right: 10, 
                      bgcolor: 'rgba(255,255,255,0.1)', 
                      borderRadius: '50%', 
                      p: 1 
                    }}>
                      <LocationIcon sx={{ fontSize: 24, color: '#fff' }} />
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: '#fff' }}>
                      {comparison.location2.city}
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 3, color: 'rgba(255,255,255,0.8)' }}>
                      {comparison.location2.state}
                    </Typography>
                    <Typography variant="h2" sx={{ fontWeight: 900, mb: 3, color: '#fff' }}>
                      {comparison.location2.score}
                    </Typography>
                    <Chip 
                      label={comparison.location2.class} 
                      color={getClassColor(comparison.location2.class)}
                      sx={{ 
                        fontWeight: 700, 
                        fontSize: '1.1rem',
                        px: 3,
                        py: 1,
                        bgcolor: '#fff',
                        color: '#1976D2'
                      }}
                    />
                  </Card>
                </Grid>
              </Grid>

              {/* Detailed Factors */}
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, textAlign: 'center' }}>
                  Detailed Factor Comparison
                </Typography>
                <Grid container spacing={3}>
                  {Object.entries(comparison.factors).map(([factor, values]) => (
                    <Grid item xs={12} sm={6} md={4} key={factor}>
                      <Card sx={{ 
                        p: 3, 
                        textAlign: 'center',
                        borderRadius: 3,
                        boxShadow: 2,
                        background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
                        border: '1px solid',
                        borderColor: darkMode ? '#444' : '#e0e0e0'
                      }}>
                        <Typography variant="h6" sx={{ 
                          fontWeight: 700, 
                          mb: 2, 
                          textTransform: 'capitalize',
                          color: 'primary.main'
                        }}>
                          {factor}
                        </Typography>
                        <Box sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          mb: 2
                        }}>
                          <Box sx={{ textAlign: 'center', flex: 1 }}>
                            <Typography variant="h5" sx={{ 
                              fontWeight: 900, 
                              color: '#FFD600',
                              mb: 0.5
                            }}>
                              {values.loc1}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              Location 1
                            </Typography>
                          </Box>
                          <Box sx={{ 
                            mx: 2, 
                            px: 2, 
                            py: 1, 
                            bgcolor: 'primary.main', 
                            color: 'white',
                            borderRadius: 2,
                            fontWeight: 700
                          }}>
                            VS
                          </Box>
                          <Box sx={{ textAlign: 'center', flex: 1 }}>
                            <Typography variant="h5" sx={{ 
                              fontWeight: 900, 
                              color: '#2196F3',
                              mb: 0.5
                            }}>
                              {values.loc2}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              Location 2
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ 
                          mt: 2, 
                          p: 2, 
                          bgcolor: values.loc1 > values.loc2 ? 'success.light' : values.loc1 < values.loc2 ? 'warning.light' : 'info.light',
                          borderRadius: 2,
                          color: values.loc1 > values.loc2 ? 'success.dark' : values.loc1 < values.loc2 ? 'warning.dark' : 'info.dark',
                          border: '1px solid',
                          borderColor: values.loc1 > values.loc2 ? 'success.main' : values.loc1 < values.loc2 ? 'warning.main' : 'info.main'
                        }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'center' }}>
                            {values.loc1 > values.loc2 ? 
                              `${comparison.location1.city} has better ${factor}` : 
                              values.loc1 < values.loc2 ? 
                              `${comparison.location2.city} has better ${factor}` : 
                              `Both locations have similar ${factor}`
                            }
                          </Typography>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>

              {/* Summary Section */}
              <Box sx={{ 
                mt: 4, 
                p: 4, 
                background: 'linear-gradient(135deg, #4CAF50, #45a049)', 
                borderRadius: 3, 
                color: 'white',
                boxShadow: 3
              }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, textAlign: 'center' }}>
                  Comparison Summary
                </Typography>
                                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                        <Typography variant="body1" sx={{ fontWeight: 600, mb: 2 }}>
                          <strong>Winner:</strong> {comparison.location1.score > comparison.location2.score ? 
                            `${comparison.location1.city}, ${comparison.location1.state}` : 
                            `${comparison.location2.city}, ${comparison.location2.state}`
                          }
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Score Difference:</strong> {Math.abs(comparison.location1.score - comparison.location2.score).toFixed(1)} points
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                        <Typography variant="body1" sx={{ fontWeight: 600, mb: 2 }}>
                          <strong>Recommendation:</strong> {comparison.location1.score > comparison.location2.score ? 
                            `Choose ${comparison.location1.city} for better solar potential` : 
                            `Choose ${comparison.location2.city} for better solar potential`
                          }
                        </Typography>
                        <Typography variant="body2">
                          <strong>Investment Priority:</strong> {comparison.location1.score > comparison.location2.score ? 
                            'High priority for solar installation' : 
                            'Consider with proper planning'
                          }
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
              </Box>
            </CardContent>
          </Card>
        </ScrollAnimation>
      )}

      {/* Solar Information & Tips */}
      <ScrollAnimation direction="left" delay={0.6}>
        <Card sx={{
          mb: 4,
          borderRadius: 3,
          boxShadow: 2,
          background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #f8f9fa, #e9ecef)'
        }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <LightbulbIcon sx={{ mr: 2, color: '#FFD600', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Solar Installation Tips & Suggestions
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {suggestions.map((section, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Accordion sx={{ bgcolor: 'transparent' }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {index === 0 && <HomeIcon sx={{ mr: 1, color: 'primary.main' }} />}
                        {index === 1 && <BusinessIcon sx={{ mr: 1, color: 'secondary.main' }} />}
                        {index === 2 && <NatureIcon sx={{ mr: 1, color: 'success.main' }} />}
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {section.title}
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List dense>
                        {section.tips.map((tip, tipIndex) => (
                          <ListItem key={tipIndex} sx={{ px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <CheckCircleIcon color="success" sx={{ fontSize: 16 }} />
                            </ListItemIcon>
                            <ListItemText
                              primary={tip}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </ScrollAnimation>

      {/* Useful Links & Resources */}
      <ScrollAnimation direction="right" delay={0.7}>
        <Card sx={{
          mb: 4,
          borderRadius: 3,
          boxShadow: 2
        }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <SchoolIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Useful Resources & Links
              </Typography>
            </Box>

            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12} md={6} sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, textAlign: 'center' }}>
                  Government Resources
                </Typography>
                <List sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <InfoIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          USER GUIDE
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <TrendingUpIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          FAQ
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <TrendingUpIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          API DOCUMENTATION
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <StarIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          BLOG
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                </List>
              </Grid>

              <Grid item xs={12} md={6} sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, textAlign: 'center' }}>
                  Educational Resources
                </Typography>
                <List sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <InfoIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          TIPS FOR BEGINNERS
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <TrendingUpIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          MAINTENANCE TIPS
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <TrendingUpIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          ENERGY EFFICIENCY
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                  <ListItem sx={{ justifyContent: 'center', textAlign: 'center' }}>
                    <ListItemIcon sx={{ justifyContent: 'center' }}>
                      <StarIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="#" target="_blank" color="primary" sx={{ textAlign: 'center' }}>
                          BEST PRACTICES
                        </Link>
                      }
                      sx={{ textAlign: 'center' }}
                    />
                  </ListItem>
                </List>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </ScrollAnimation>

      {/* Quick Actions */}
      <ScrollAnimation direction="up" delay={0.8}>
        <Card sx={{
          borderRadius: 3,
          boxShadow: 2,
          background: 'linear-gradient(135deg, #FFD600, #FFC000)',
          color: '#000'
        }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
              Ready to Take Action?
            </Typography>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Get detailed analysis and start your solar journey today
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/map')}
                sx={{
                  bgcolor: '#000',
                  color: '#FFD600',
                  fontWeight: 700,
                  '&:hover': {
                    bgcolor: '#333'
                  }
                }}
              >
                Start New Analysis
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/chatbot')}
                sx={{
                  borderColor: '#000',
                  color: '#000',
                  fontWeight: 700,
                  '&:hover': {
                    bgcolor: '#000',
                    color: '#FFD600'
                  }
                }}
              >
                Ask SolarBot
              </Button>
            </Box>
          </CardContent>
        </Card>
      </ScrollAnimation>
    </Box>
  );
} 