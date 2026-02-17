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

import {  
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend
);

function getClassFromScore(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Poor';
}

const getActionText = (actionType) => {
  switch (actionType) {
    case 'report_generated': return 'New report generated';
    case 'analytics_viewed': return 'Analytics viewed';
    case 'subsidy_applied': return 'Subsidy applied';
    case 'report_downloaded': return 'Report downloaded';
    default: return actionType.replace('_', ' ');
  }
};

const getActionType = (actionType) => {
  switch (actionType) {
    case 'report_generated': return 'success';
    case 'analytics_viewed': return 'info';
    case 'subsidy_applied': return 'warning';
    case 'report_downloaded': return 'info';
    default: return 'info';
  }
};

const calculateTimeAgo = (createdAt) => {
  const now = new Date();
  const actionDate = new Date(createdAt);
  const diffMs = now - actionDate;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
  if (diffDays < 7) return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  return actionDate.toLocaleDateString();
};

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
    icon: <SecurityIcon />,
    color: '#FF9800',
    tips: [
      "Use energy-efficient appliances to reduce load",
      "Optimize panel tilt for maximum sunlight exposure",
      "Implement battery storage for peak shaving",
      "Use smart inverters for better energy management",
      "Monitor consumption patterns to identify waste",
      "Consider hybrid systems for backup power",
      "Use LED lighting and efficient electronics",
      "Schedule high-energy tasks during peak solar hours"
    ]
  },
  bestPractices: {
    title: "Best Practices",
    icon: <CheckCircleIcon />,
    color: '#9C27B0',
    tips: [
      "Choose high-quality, certified solar components",
      "Work with licensed and insured installers",
      "Get a comprehensive system warranty",
      "Plan for system scalability and future expansion",
      "Conduct regular performance audits",
      "Stay informed about solar technology advancements",
      "Join local solar communities for support",
      "Document everything for insurance and tax purposes"
    ]
  }
};

const Dashboard = () => {
  const [reports, setReports] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedTipCategory, setSelectedTipCategory] = useState(null);
  const navigate = useNavigate();
  const { theme } = useTheme();

  // Add missing handlers to close modals
  const handleCloseReportModal = () => {
    setSelectedReport(null);
  };

  const handleCloseTipsModal = () => {
    setSelectedTipCategory(null);
  };

  useEffect(() => {
    fetchReports();
    fetchRecentActivity();
  }, []);

  // Function to refresh recent activity, can be called after new prediction
  const refreshRecentActivity = () => {
    fetchRecentActivity();
  };

  const fetchReports = async () => {
    try {
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('access_token');
      if (!authToken) {
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:8000/predictions', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const mapped = data.predictions
          .map(r => {
            if (r && r.$$typeof) {
              return null;
            }
            return {
              ...r,
              score: Number(r.suitability_score) || 0,
              class: String(getClassFromScore(r.suitability_score)),
              date: String(r.created_at || ''),
              location: String(r.location || 'Unknown Location'),
              suitability_score: Number(r.suitability_score) || 0,
              id: r.id || Math.random().toString(36).substr(2, 9)
            };
          })
          .filter(Boolean);
        console.log('Mapped reports:', mapped);
        setReports(mapped);
      } else {
        setReports([]);
      }
    } catch (error) {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('access_token');
      if (!authToken) {
        return;
      }

      const response = await fetch('http://localhost:8000/recent-activity', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const mapped = data.actions
          .map(action => {
            if (action && action.$$typeof) {
              return null;
            }
            return {
              id: Number(action.id) || 0,
              action: String(getActionText(action.action_type)),
              location: String(action.location || 'N/A'),
              time: String(calculateTimeAgo(action.created_at)),
              type: String(getActionType(action.action_type)),
              created_at: action.created_at
            };
          })
          .filter(Boolean)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        console.log('Recent Activity Mapped:', mapped);
        setRecentActivity(mapped);
      } else {
        setRecentActivity([]);
      }
    } catch (error) {
      setRecentActivity([]);
    }
  };

  const handleDownloadReport = async (report) => {
    try {
      const token = localStorage.getItem('authToken') || localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8000/reports/${report.id}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `solar-report-${report.location}-${report.id}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        console.error('Failed to download report:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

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
      case 'success': return <CheckCircleIcon sx={{ color: 'success.main' }} />;
      case 'warning': return <WarningIcon sx={{ color: 'warning.main' }} />;
      case 'info': return <InfoIcon sx={{ color: 'info.main' }} />;
      default: return <InfoIcon />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, textAlign: 'center' }}>
      {/* Header Section */}
      <ScrollAnimation direction="up" delay={0.2}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #FFD600, #FF8F00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
              fontSize: { xs: '2.5rem', md: '3.5rem' }
            }}
          >
            Welcome to Your Solar Dashboard
          </Typography>
          <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', lineHeight: 1.6 }}>
            Track your solar journey, monitor performance, and discover optimization opportunities
          </Typography>
          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<BarChartIcon />}
              onClick={() => navigate('/map')}
              sx={{
                bgcolor: '#FFD600',
                color: '#000',
                fontWeight: 600,
                px: 4,
                py: 1.5,
                borderRadius: 2,
                '&:hover': { bgcolor: '#FFC000', transform: 'translateY(-2px)' }
              }}
            >
              Generate Report
            </Button>
            <Button
              variant="contained"
              startIcon={<BarChartIcon />}
              onClick={() => navigate('/analytics')}
              sx={{
                bgcolor: '#FFD600',
                color: '#000',
                fontWeight: 600,
                px: 4,
                py: 1.5,
                borderRadius: 2,
                '&:hover': { bgcolor: '#FFC000', transform: 'translateY(-2px)' }
              }}
            >
              View Analytics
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
                  {reports.length}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Total Reports
                </Typography>
                <Typography variant="caption" sx={{ mt: 1 }}>
                  Generated predictions
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #4CAF50, #45A049)', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {reports.length > 0 ? (reports.reduce((sum, r) => sum + r.suitability_score, 0) / reports.length).toFixed(1) : 0}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Average Score
                </Typography>
                <Typography variant="caption">
                  Suitability rating
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #2196F3, #1976D2)', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {reports.length > 0 ? Math.max(...reports.map(r => r.suitability_score)).toFixed(1) : 'N/A'}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Best Location
                </Typography>
                <Typography variant="caption">
                  Highest score
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
            <Card sx={{ minHeight: 140, maxWidth: 320, width: '100%', borderRadius: 3, boxShadow: 3, background: 'linear-gradient(135deg, #9C27B0, #7B1FA2)', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {reports.filter(r => r.suitability_score >= 80).length}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Excellent Locations
                </Typography>
                <Typography variant="caption">
                  Score ≥ 80
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </ScrollAnimation>


      {/* Main Content Grid */}
      <Grid container spacing={3} justifyContent="center" alignItems="flex-start" sx={{ mt: 2 }}>
        <Grid item xs={12} lg={7} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="up" delay={0.5}>
            <Card sx={{ borderRadius: 3, boxShadow: 3, height: '100%', minHeight: reports.length > 0 ? 420 : 300, maxWidth: 900, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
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

                <TableContainer sx={{ maxHeight: 420, overflowY: 'auto' }}>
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
                                XGBoost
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

        {/* Solar Energy News & Updates */}
        <Grid item xs={12} lg={4} sx={{ display: 'flex' }}>
          <ScrollAnimation direction="right" delay={0.6}>
            <Card sx={{ borderRadius: 3, boxShadow: 3, height: '100%', minHeight: 420, maxWidth: 400, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                  Solar Energy News & Updates
                </Typography>

                <List sx={{ p: 0 }}>
                  {[
                    {
                      id: 1,
                      title: "Solar Energy Breakthrough Achieved in 2025",
                      date: "2025-04-15",
                      description: "Scientists have developed a revolutionary solar cell with 30% higher efficiency than previous models."
                    },
                    {
                      id: 2,
                      title: "2025 Government Solar Incentive Programs Announced",
                      date: "2025-03-30",
                      description: "New financial incentives and rebates for solar installations are now available nationwide."
                    },
                    {
                      id: 3,
                      title: "Record Solar Installations in Early 2025",
                      date: "2025-02-20",
                      description: "The first quarter of 2025 saw a record number of residential and commercial solar installations."
                    },
                    {
                      id: 4,
                      title: "Maintaining Solar Panels: Best Practices for 2025",
                      date: "2025-01-10",
                      description: "Updated guidelines for cleaning and maintaining solar panels to ensure optimal performance."
                    }
                  ].map((news) => (
                    <React.Fragment key={news.id}>
                      <ListItem
                        sx={{
                          px: 2,
                          py: 2,
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          borderRadius: 2,
                          mb: 1,
                          transition: 'background-color 0.3s ease',
                          cursor: 'pointer',
                          '&:hover': {
                            backgroundColor: (theme) => theme.palette.action.hover,
                            boxShadow: 3,
                          }
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}
                        >
                          {news.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ mb: 1, fontStyle: 'italic' }}
                        >
                          {new Date(news.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                          {news.description}
                        </Typography>
                      </ListItem>
                      {news.id !== 4 && <Divider sx={{ mb: 1 }} />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </ScrollAnimation>
        </Grid>
      </Grid>

      {/* Solar Installation Tips & Suggestions */}
      <ScrollAnimation direction="down" delay={0.7}>
        <Box sx={{ mt: 6, mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 4, textAlign: 'center' }}>
            Solar Installation Tips & Suggestions
          </Typography>
          <Grid container spacing={3} justifyContent="center">
            {Object.entries(tipsData).map(([key, data]) => (
              <Grid item xs={12} sm={6} md={3} key={key}>
                <Card
                  sx={{
                    borderRadius: 3,
                    boxShadow: 3,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: `3px solid transparent`,
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: 6,
                      borderColor: data.color
                    }
                  }}
                  onClick={() => setSelectedTipCategory(key)}
                >
                  <CardContent sx={{ p: 3, textAlign: 'center' }}>
                    <Box sx={{
                      color: data.color,
                      mb: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2.5rem'
                    }}>
                      {data.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                      {data.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Essential tips for successful solar adoption
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Report Details Modal */}
        <Dialog open={Boolean(selectedReport)} onClose={handleCloseReportModal} maxWidth="md" fullWidth>
          {selectedReport && (
            <>
              <DialogTitle sx={{ fontWeight: 600, pb: 2 }}>
                Report Details - {selectedReport.location}
              </DialogTitle>
              <DialogContent sx={{ pt: 0 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Location Information</Typography>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                      <Typography><strong>Location:</strong> {selectedReport.location}</Typography>
                      <Typography><strong>Date:</strong> {new Date(selectedReport.created_at).toLocaleDateString()}</Typography>
                      <Typography><strong>Suitability Score:</strong> {selectedReport.suitability_score.toFixed(2)}</Typography>
                      <Typography><strong>Classification:</strong> {selectedReport.suitability_score >= 80 ? 'Excellent' : selectedReport.suitability_score >= 60 ? 'Good' : 'Fair'}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Key Metrics</Typography>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                      <Typography><strong>Algorithm:</strong> Advanced ML Model</Typography>
                      <Typography><strong>Processing Time:</strong> {selectedReport.processing_time || '2.3s'}</Typography>
                      <Typography><strong>Model Accuracy:</strong> 99.6%</Typography>
                      <Typography><strong>Recommendation:</strong> {selectedReport.suitability_score >= 80 ? 'Highly Recommended' : selectedReport.suitability_score >= 60 ? 'Recommended' : 'Consider Alternatives'}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                <Button onClick={handleCloseReportModal} color="primary">
                  Close
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => handleDownloadReport(selectedReport)}
                  startIcon={<DownloadIcon />}
                >
                  Download Report
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

        {/* Tips Modal */}
        <Dialog open={Boolean(selectedTipCategory)} onClose={handleCloseTipsModal} maxWidth="sm" fullWidth>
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
      </ScrollAnimation>
    </Box>
  );
};

export default Dashboard;
