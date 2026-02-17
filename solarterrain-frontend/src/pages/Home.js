import React from 'react';
import { Box, Typography, Button, Container, Grid, Card, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ScrollAnimation from '../components/ScrollAnimation';

export default function Home() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Hero Section */}
      <ScrollAnimation direction="up" delay={0.2}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography 
            variant="h2" 
            sx={{ 
              fontWeight: 700,
              mb: 3,
              background: 'linear-gradient(45deg, #FFD600, #2196F3)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: { xs: '2.5rem', md: '4rem' }
            }}
          >
            Welcome to SolarTerrain
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              color: 'text.secondary',
              mb: 4,
              maxWidth: 800,
              mx: 'auto'
            }}
          >
            Discover the perfect location for your solar energy investment with our advanced AI-powered analysis
          </Typography>
          <Button 
            variant="contained" 
            size="large"
            onClick={() => navigate('/map')}
            sx={{
              bgcolor: '#FFD600',
              color: '#000',
              fontWeight: 700,
              fontSize: '1.2rem',
              px: 4,
              py: 2,
              borderRadius: 3,
              boxShadow: '0 8px 24px rgba(255, 214, 0, 0.3)',
              '&:hover': {
                bgcolor: '#FFC000',
                boxShadow: '0 12px 32px rgba(255, 214, 0, 0.4)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            Start Exploring Map
          </Button>
        </Box>
      </ScrollAnimation>

      {/* Features Grid */}
      <Grid container spacing={4} sx={{ mb: 8 }} justifyContent="center" alignItems="stretch" maxWidth="1200px" mx="auto">
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="left" delay={0.3}>
            <Card sx={{ height: '100%', minHeight: 240, maxWidth: 420, width: '100%', borderRadius: 3, boxShadow: 3, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transition: 'transform 0.3s ease', '&:hover': { transform: 'translateY(-8px)' } }}>
              <CardContent sx={{ p: 4, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ mb: 2 }}>🗺️</Typography>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  Interactive Solar Map
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Explore India's solar potential with our interactive map. 
                  Click on any location to get detailed solar suitability analysis.
                </Typography>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>

        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="up" delay={0.4}>
            <Card sx={{ height: '100%', minHeight: 240, maxWidth: 420, width: '100%', borderRadius: 3, boxShadow: 3, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transition: 'transform 0.3s ease', '&:hover': { transform: 'translateY(-8px)' } }}>
              <CardContent sx={{ p: 4, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ mb: 2 }}>🤖</Typography>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  AI-Powered Analysis
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Get accurate predictions using our advanced machine learning models. 
                  Compare multiple locations and make informed decisions.
                </Typography>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>

        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="right" delay={0.5}>
            <Card sx={{ height: '100%', minHeight: 240, maxWidth: 420, width: '100%', borderRadius: 3, boxShadow: 3, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transition: 'transform 0.3s ease', '&:hover': { transform: 'translateY(-8px)' } }}>
              <CardContent sx={{ p: 4, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ mb: 2 }}>📊</Typography>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  Detailed Reports
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Generate comprehensive reports with energy predictions, 
                  cost analysis, and environmental impact assessments.
                </Typography>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>
      </Grid>

      {/* Solar Benefits Section */}
      <ScrollAnimation direction="scale" delay={0.6}>
        <Card sx={{ 
          mb: 8,
          borderRadius: 3,
          boxShadow: 3,
          background: 'linear-gradient(135deg, #FFD600, #FFC000)'
        }}>
          <CardContent sx={{ p: 6, textAlign: 'center', color: '#000' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
              Why Choose Solar Energy?
            </Typography>
            <Grid container spacing={3} justifyContent="center" alignItems="center" maxWidth="900px" mx="auto">
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  💰 Save Money
                </Typography>
                <Typography variant="body2">
                  Reduce electricity bills by 70-90%
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  🌱 Go Green
                </Typography>
                <Typography variant="body2">
                  Reduce your carbon footprint
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  🏠 Increase Value
                </Typography>
                <Typography variant="body2">
                  Boost property value by 3-4%
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  ⚡ Reliable
                </Typography>
                <Typography variant="body2">
                  25+ year lifespan with warranty
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </ScrollAnimation>

      {/* Call to Action */}
      <ScrollAnimation direction="up" delay={0.7}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
            Ready to Start Your Solar Journey?
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Join thousands of users who have already discovered their perfect solar location
          </Typography>
          <Button 
            variant="outlined" 
            size="large"
            onClick={() => navigate('/map')}
            sx={{
              borderColor: '#FFD600',
              color: '#FFD600',
              fontWeight: 600,
              fontSize: '1.1rem',
              px: 4,
              py: 2,
              borderRadius: 3,
              '&:hover': {
                borderColor: '#FFC000',
                bgcolor: '#FFD600',
                color: '#000'
              }
            }}
          >
            Explore Solar Map Now
          </Button>
        </Box>
      </ScrollAnimation>
    </Container>
  );
} 