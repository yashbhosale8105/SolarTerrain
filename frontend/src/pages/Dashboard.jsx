import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Card, CardContent, Grid, Chip, IconButton, Tooltip, Divider, CircularProgress, Dialog,
  DialogTitle, DialogContent, DialogActions, List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import {
  BarChart as BarChartIcon, Schedule as ScheduleIcon, LocationOn as LocationIcon,
  CheckCircle as CheckCircleIcon, Warning as WarningIcon, Info as InfoIcon,
  Download as DownloadIcon, Visibility as VisibilityIcon, Build as BuildIcon, Security as SecurityIcon, Close as CloseIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import ScrollAnimation from '../components/ScrollAnimation';

const recentActivity = [
  { id: 1, action: 'New report generated', location: 'Mumbai, Maharashtra', time: '2 hours ago', type: 'success' },
  { id: 2, action: 'Report downloaded', location: 'Pune, Maharashtra', time: '3 hours ago', type: 'info' },
  { id: 3, action: 'Location compared', location: 'Bangalore vs Chennai', time: '5 hours ago', type: 'warning' },
  { id: 4, action: 'Analytics viewed', location: 'Dashboard', time: '1 day ago', type: 'info' }
];

const tipsData = {
  beginners: {
    title: "Tips for Beginners",
    icon: <InfoIcon />,
    color: '#2196F3',
    tips: [
      "Start with a small system to understand solar basics",
      "Research your local solar incentives and rebates",
      "Get multiple quotes from certified installers",
      "Consider your roof's orientation and angle",
      "Check for shading from trees or nearby buildings",
      "Evaluate your current electricity consumption",
      "Understand net metering policies in your area",
      "Plan for future energy needs and expansion"
    ]
  },
  maintenance: {
    title: "Maintenance Tips",
    icon: <BuildIcon />,
    color: '#4CAF50',
    tips: [
      "Clean panels every 3-6 months for optimal performance",
      "Monitor system performance regularly",
      "Check for loose connections and wiring",
      "Inspect mounting hardware annually",
      "Keep vegetation trimmed around panels",
      "Monitor inverter performance and error codes",
      "Schedule professional inspections every 2-3 years",
      "Keep detailed maintenance records"
    ]
  },
  efficiency: {
    title: "Energy Efficiency",
    icon: <BuildIcon />,
    color: '#FF9800',
    tips: [
      "Optimize panel tilt for maximum sun exposure",
      "Use energy-efficient appliances to maximize solar benefits",
      "Consider battery storage for energy independence",
      "Implement smart home energy management",
      "Monitor and adjust energy usage patterns",
      "Use timers for high-consumption appliances",
      "Consider heat pump water heaters",
      "Install energy-efficient lighting throughout"
    ]
  },
  bestPractices: {
    title: "Best Practices",
    icon: <SecurityIcon />,
    color: '#FFD600',
    tips: [
      "Always hire licensed and insured installers",
      "Get comprehensive warranties on equipment",
      "Ensure proper grounding and electrical safety",
      "Follow local building codes and permits",
      "Document all installations and modifications",
      "Have a backup power plan for emergencies",
      "Regularly review and update insurance coverage",
      "Stay informed about solar technology advances"
    ]
  }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode } = useTheme();
  const [, setSelectedReport] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipsModalOpen, setTipsModalOpen] = useState(false);
  const [selectedTipCategory, setSelectedTipCategory] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch predictions for the logged-in user
  useEffect(() => {
    const fetchPredictions = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        // Redirect to login if not authenticated
        navigate('/login');
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:8000/predictions', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          console.log("Fetched Predictions Data:", data); // Log the fetched data
          setReports(data.predictions || []);
        } else {
          if (response.status === 401) {
            setError("Authentication failed. Please log in again.");
            localStorage.removeItem('authToken');
            navigate('/login');
          } else {
            setError("Failed to fetch predictions. Please try again later.");
          }
          setReports([]);
        }
      } catch (error) {
        console.error("Error fetching predictions:", error); // Added error log
        setError("Network error. Please check your connection and try again.");
        setReports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, [navigate, refreshTrigger, location]);

  // Listen for updateReportHistory event to refresh predictions
  useEffect(() => {
    const handleUpdateReportHistory = () => {
      console.log("updateReportHistory event received, refreshing predictions...");
      setRefreshTrigger(prev => prev + 1);
    };

    window.addEventListener('updateReportHistory', handleUpdateReportHistory);

    return () => {
      window.removeEventListener('updateReportHistory', handleUpdateReportHistory);
    };
  }, []);

  // Dashboard stats
  const totalReports = reports.length;
  const averageScore = reports.length > 0
    ? Math.round(reports.reduce((sum, report) => sum + (report.suitability_score || 0), 0) / reports.length)
    : 0;
  const excellentCount = reports.filter(report => report.suitability_score >= 80).length;
  const goodCount = reports.filter(report => report.suitability_score >= 60 && report.suitability_score < 80).length;
  const fairCount = reports.filter(report => report.suitability_score < 60).length;
  const bestLocation = reports.length > 0
    ? reports.reduce((best, current) => (current.suitability_score > best.suitability_score ? current : best))
    : null;

  const getClassColor = (className) => {
    switch (className) {
      case 'Excellent': return 'success';
      case 'Good': return 'primary';
      case 'Fair': return 'warning';
      default: return 'default';
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircleIcon color="success" />;
      case 'warning': return <WarningIcon color="warning" />;
      case 'info': return <InfoIcon color="info" />;
      default: return <InfoIcon />;
    }
  };

  const handleDownloadReport = (report) => {
    const content = `
Solar Suitability Report
=======================

Date: ${report.created_at}
Location: ${report.location}
Score: ${report.suitability_score}
Class: ${report.suitability_score >= 80 ? 'Excellent' : report.suitability_score >= 60 ? 'Good' : 'Fair'}

Generated by SolarTerrain
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar_report_${report.created_at.split(' ')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Tips modal handlers
  const handleOpenTipsModal = (category) => {
    setSelectedTipCategory(category);
    setTipsModalOpen(true);
  };

  const handleCloseTipsModal = () => {
    setTipsModalOpen(false);
    setSelectedTipCategory(null);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, textAlign: 'center' }}>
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
            Solar Dashboard
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              mb: 3
            }}
          >
            Monitor your solar suitability reports and energy trends
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/analytics')}
              startIcon={<BarChartIcon />}
              sx={{
                bgcolor: '#FFD600',
                color: '#000',
                fontWeight: 700,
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
              VIEW ANALYTICS & CHARTS
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => setRefreshTrigger(prev => prev + 1)}
              startIcon={<RefreshIcon />}
              sx={{
                borderColor: '#2196F3',
                color: '#2196F3',
                fontWeight: 600,
                px: 3,
                py: 2,
                borderRadius: 3,
                '&:hover': {
                  borderColor: '#1976D2',
                  bgcolor: '#2196F3',
                  color: '#fff'
                }
              }}
            >
              REFRESH DATA
            </Button>
          </Box>
        </Box>
      </ScrollAnimation>

      {/* Key Metrics Section */}
      <ScrollAnimation direction="scale" delay={0.3}>
        <Grid container spacing={3} sx={{ mb: 3 }} justifyContent="center" alignItems="stretch">
          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #FFD600, #FFC000)', color: '#000', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {totalReports}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Total Reports Generated
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #4CAF50, #45a049)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {averageScore}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Average Suitability Score
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #FF9800, #F57C00)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  {bestLocation ? bestLocation.location : 'No reports yet'}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Best Performing Location
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #2196F3, #1976D2)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {excellentCount}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Excellent Locations
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </ScrollAnimation>

      {/* Quick Stats */}
      <ScrollAnimation direction="left" delay={0.4}>
        <Card sx={{
          mb: 4,
          borderRadius: 3,
          boxShadow: 2,
          background: 'linear-gradient(135deg, #f5f5f5, #e0e0e0)'
        }}>
          <CardContent sx={{ p: 3, color: 'text.primary' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Quick Stats
            </Typography>
            <Grid container spacing={2} justifyContent="center">
              <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="body1">
                    Excellent Locations: <strong>{excellentCount}</strong>
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <InfoIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="body1">
                    Good Locations: <strong>{goodCount}</strong>
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <WarningIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="body1">
                    Fair Locations: <strong>{fairCount}</strong>
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </ScrollAnimation>

      {/* Main Content Grid */}
      <Grid container spacing={3} justifyContent="center" alignItems="flex-start" sx={{ mt: 2 }}>
        <Grid item xs={12} lg={7} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="up" delay={0.5}>
            <Card sx={{ borderRadius: 3, boxShadow: 3, height: '100%', minHeight: reports.length > 0 ? 420 : 300, maxWidth: 600, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    Report History
                  </Typography>
                  <Tooltip title="Download all reports">
                    <IconButton
                      color="primary"
                      onClick={() => {
                        reports.forEach(report => handleDownloadReport(report));
                      }}
                    >
                      <DownloadIcon />
                    </IconButton>
                  </Tooltip>
                </Box>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Score</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Class</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>🤖 Algorithm</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reports.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} align="center">
                            <Box sx={{ p: 3, textAlign: 'center' }}>
                              <ScheduleIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                                No reports yet
                              </Typography>
                              <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
                                Get started by generating your first solar suitability report. Track your locations and monitor trends over time.
                              </Typography>
                              <Button
                                variant="contained"
                                onClick={() => navigate('/prediction')}
                                startIcon={<BarChartIcon />}
                                sx={{
                                  bgcolor: '#FFD600',
                                  color: '#000',
                                  fontWeight: 600,
                                  px: 3,
                                  '&:hover': { bgcolor: '#FFC000' }
                                }}
                              >
                                Generate First Report
                              </Button>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ) : (
                        reports.map((report) => (
                          <TableRow key={report.id} hover>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <ScheduleIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                                {new Date(report.created_at).toLocaleString()}
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <LocationIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                                {report.location}
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {report.suitability_score.toFixed(2)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={report.suitability_score >= 80 ? 'Excellent' : report.suitability_score >= 60 ? 'Good' : 'Fair'}
                                color={getClassColor(report.suitability_score >= 80 ? 'Excellent' : report.suitability_score >= 60 ? 'Good' : 'Fair')}
                                size="small"
                                sx={{ fontWeight: 600 }}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>
                                Advanced ML
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Tooltip title="View details">
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => setSelectedReport(report)}
                                  >
                                    <VisibilityIcon />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Download report">
                                  <IconButton
                                    size="small"
                                    color="secondary"
                                    onClick={() => handleDownloadReport(report)}
                                  >
                                    <DownloadIcon />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} lg={4} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="right" delay={0.6}>
            <Card sx={{ borderRadius: 3, boxShadow: 3, height: '100%', minHeight: reports.length > 0 ? 420 : 350, maxWidth: 400, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                  Recent Activity
                </Typography>

                <List sx={{ p: 0 }}>
                  {recentActivity.map((activity, index) => (
                    <React.Fragment key={activity.id}>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          {getActivityIcon(activity.type)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {activity.action}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                {activity.location}
                              </Typography>
                              <Typography variant="caption" display="block" color="text.secondary">
                                {activity.time}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentActivity.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>
      </Grid>

      {/* Solar Installation Tips & Suggestions */}
      <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        <Paper sx={{ borderRadius: 3, boxShadow: 3, p: 3, width: '100%', maxWidth: 1200, mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
            Solar Installation Tips & Suggestions
          </Typography>
          <Grid container spacing={2} justifyContent="center">
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<InfoIcon />}
                onClick={() => handleOpenTipsModal('beginners')}
                sx={{
                  borderColor: '#2196F3',
                  color: '#2196F3',
                  '&:hover': {
                    borderColor: '#1976D2',
                    bgcolor: '#2196F3',
                    color: '#fff'
                  }
                }}
              >
                Tips for Beginners
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<BuildIcon />}
                onClick={() => handleOpenTipsModal('maintenance')}
                sx={{
                  borderColor: '#4CAF50',
                  color: '#4CAF50',
                  '&:hover': {
                    borderColor: '#45a049',
                    bgcolor: '#4CAF50',
                    color: '#fff'
                  }
                }}
              >
                Maintenance Tips
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<BuildIcon />}
                onClick={() => handleOpenTipsModal('efficiency')}
                sx={{
                  borderColor: '#FF9800',
                  color: '#FF9800',
                  '&:hover': {
                    borderColor: '#F57C00',
                    bgcolor: '#FF9800',
                    color: '#fff'
                  }
                }}
              >
                Energy Efficiency
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<SecurityIcon />}
                onClick={() => handleOpenTipsModal('bestPractices')}
                sx={{
                  borderColor: '#FFD600',
                  color: '#FFD600',
                  '&:hover': {
                    borderColor: '#FFC000',
                    bgcolor: '#FFD600',
                    color: '#000'
                  }
                }}
              >
                Best Practices
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      {/* Tips Modal */}
      <Dialog
        open={tipsModalOpen}
        onClose={handleCloseTipsModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1e1e1e)' : 'linear-gradient(135deg, #f8f9fa, #e9ecef)'
          }
        }}
      >
        {selectedTipCategory && (
          <>
            <DialogTitle sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `2px solid ${tipsData[selectedTipCategory].color}`,
              pb: 2
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{
                  color: tipsData[selectedTipCategory].color,
                  mr: 2,
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {tipsData[selectedTipCategory].icon}
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {tipsData[selectedTipCategory].title}
                </Typography>
              </Box>
              <IconButton onClick={handleCloseTipsModal} sx={{ color: 'text.secondary' }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <List>
                {tipsData[selectedTipCategory].tips.map((tip, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 1 }}>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: tipsData[selectedTipCategory].color,
                        mt: 1
                      }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {tip}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 0 }}>
              <Button
                onClick={handleCloseTipsModal}
                variant="contained"
                sx={{
                  bgcolor: tipsData[selectedTipCategory].color,
                  '&:hover': {
                    bgcolor: tipsData[selectedTipCategory].color,
                    opacity: 0.8
                  }
                }}
              >
                Got it!
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
