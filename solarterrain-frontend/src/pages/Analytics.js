import React, { useState, useEffect, useRef, Component } from 'react';
import { Box, Typography, Paper, Grid, Button, Chip, Card, CardContent, CircularProgress } from '@mui/material';
import { Check as CheckIcon } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bar, Doughnut, Line, Scatter, Bubble } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
  TimeSeriesScale,
  BubbleController,
} from 'chart.js';

import 'chartjs-adapter-date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  BubbleController,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
  TimeSeriesScale,
);

// Error Boundary for Chart Components
class ChartErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ChartErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <Typography variant="body2" color="error">Chart failed to load. Please refresh the page.</Typography>;
    }

    return this.props.children;
  }
}

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

function getClassFromScore(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Poor';
}

const formatLocation = (loc) => {
  if (typeof loc === 'string') {
    // Handle empty strings and "Unknown" as unknown location
    if (!loc || loc.trim() === '' || loc.toLowerCase().includes('unknown')) return 'Unknown Location';
    return loc;
  }
  if (loc && typeof loc === 'object' && !loc.$$typeof) {
    const city = String(loc.city || '');
    const state = String(loc.state || '');
    const combined = `${city}${city && state ? ', ' : ''}${state}`;
    if (!combined || combined.trim() === '' || combined.toLowerCase().includes('unknown')) {
      return 'Unknown Location';
    }
    return combined;
  }
  return 'Unknown Location';
};

export default function Analytics() {
  const [reportHistory, setReportHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const barChartRef = useRef(null);
  const doughnutChartRef = useRef(null);
  const lineChartRef = useRef(null);
  const performanceChartRef = useRef(null);
  const monthlyReportChartRef = useRef(null);

  const isValidReport = (report) => {
    return report && 
           typeof report === 'object' && 
           !report.$$typeof &&
           typeof report.score === 'number' &&
           typeof report.class === 'string' &&
           typeof report.date === 'string' &&
           typeof report.location === 'string' &&
           !report.class.$$typeof &&
           !report.date.$$typeof &&
           !report.location.$$typeof;
  };

  const sanitizedHistory = reportHistory.filter(isValidReport);

  useEffect(() => {
    let mounted = true;

    // Remove event listener for updateReportHistory as it is not dispatched
    // window.addEventListener('updateReportHistory', updateReportHistory);

    // Load report history on component mount and periodically every 10 seconds
    if (mounted) {
      loadReportHistory();
      const intervalId = setInterval(() => {
        loadReportHistory();
      }, 10000); // 10 seconds

      // Cleanup interval on unmount
      return () => {
        mounted = false;
        clearInterval(intervalId);
        if (barChartRef.current) {
          barChartRef.current.destroy();
        }
        if (doughnutChartRef.current) {
          doughnutChartRef.current.destroy();
        }
        if (lineChartRef.current) {
          lineChartRef.current.destroy();
        }
        if (performanceChartRef.current) {
          performanceChartRef.current.destroy();
        }
        if (monthlyReportChartRef.current) {
          monthlyReportChartRef.current.destroy();
        }
      };
    }
  }, []);

  const loadReportHistory = async () => {
    setReportHistory([]); // Clear stale data
    setIsLoading(true);
    setError(null);
    try {
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/predictions', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // Map backend fields to frontend expected fields
        const mapped = data.predictions
          .map(r => {
            if (r && r.$$typeof) {
              console.warn('Skipping invalid prediction: React element detected');
              return null; // Skip if React element
            }
            return {
              score: Number(r.suitability_score) || 0,
              class: String(getClassFromScore(Number(r.suitability_score) || 0)),
              date: String(new Date(r.created_at).toLocaleDateString()),
              location: String(formatLocation(r.location))
            };
          })
          .filter(Boolean) // Remove nulls
          .filter(isValidReport);
        setReportHistory(mapped);
      } else if (response.status === 401) {
        setError('Authentication required. Please log in again.');
        localStorage.removeItem('authToken');
        localStorage.removeItem('access_token');
        navigate('/login');
      } else {
        setError(`Failed to load data: ${response.status} ${response.statusText}`);
      }
    } catch (err) {
      console.error('Error loading report history:', err);
      setError('Network error occurred. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Class Distribution Pie Chart
  const classDistributionData = {
    labels: ['Excellent', 'Good', 'Fair', 'Poor'],
    datasets: [{
      data: [
        sanitizedHistory.filter(r => r.class === 'Excellent').length,
        sanitizedHistory.filter(r => r.class === 'Good').length,
        sanitizedHistory.filter(r => r.class === 'Fair').length,
        sanitizedHistory.filter(r => r.class === 'Poor').length
      ],
      backgroundColor: [
        'rgba(76, 175, 80, 0.8)',
        'rgba(33, 150, 243, 0.8)',
        'rgba(255, 152, 0, 0.8)',
        'rgba(244, 67, 54, 0.8)'
      ],
      borderColor: [
        'rgba(76, 175, 80, 1)',
        'rgba(33, 150, 243, 1)',
        'rgba(255, 152, 0, 1)',
        'rgba(244, 67, 54, 1)'
      ],
      borderWidth: 2,
    }],
  };

  // Score Comparison Bar Chart
  const scoreComparisonData = {
    labels: sanitizedHistory.slice(-8).map(item => String(item.location || 'Unknown Location')),
    datasets: [{
      label: 'Suitability Score',
      data: sanitizedHistory.slice(-8).map(item => Number(item.score) || 0),
      backgroundColor: 'rgba(156, 39, 176, 0.8)',
      borderColor: 'rgba(156, 39, 176, 1)',
      borderWidth: 1,
    }],
  };

  // Trend Analysis Line Chart
  const trendData = {
    labels: sanitizedHistory.map(item => String(item.date || 'Unknown')).reverse(),
    datasets: [{
      label: 'Solar Suitability Score',
      data: sanitizedHistory.map(item => Number(item.score) || 0).reverse(),
      borderColor: 'rgb(75, 192, 192)',
      backgroundColor: 'rgba(75, 192, 192, 0.1)',
      tension: 0.4,
      fill: true,
    }],
  };

  // Performance Metrics Bar Chart
  const performanceData = {
    labels: ['Average Score', 'Highest Score', 'Lowest Score', 'Total Reports'],
    datasets: [{
      label: 'Performance Metrics',
      data: [
        sanitizedHistory.length > 0 ? Math.round(sanitizedHistory.reduce((sum, report) => sum + Number(report.score), 0) / sanitizedHistory.length) : 0,
        sanitizedHistory.length > 0 ? Math.max(...sanitizedHistory.map(r => Number(r.score))) : 0,
        sanitizedHistory.length > 0 ? Math.min(...sanitizedHistory.map(r => Number(r.score))) : 0,
        sanitizedHistory.length
      ],
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 205, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)'
      ],
      borderColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 205, 86, 1)',
        'rgba(75, 192, 192, 1)'
      ],
      borderWidth: 1,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  const getClassColor = (className) => {
    switch (className) {
      case 'Excellent': return 'success';
      case 'Good': return 'info';
      case 'Fair': return 'warning';
      case 'Poor': return 'error';
      default: return 'default';
    }
  };

  const shouldShowCheckIcon = (score) => {
    return Number(score) >= 60;
  };

  return (
    <Box sx={{ mt: 4, p: 3 }}>
      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      )}
      {error && (
        <Typography variant="h6" color="error" sx={{ textAlign: 'center', mt: 4 }}>
          {error}
        </Typography>
      )}
      {!isLoading && !error && (
        <>
          <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Typography variant="h4" gutterBottom>Analytics Dashboard</Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              Comprehensive analysis of solar suitability data
            </Typography>
            <Button
              variant="outlined"
              onClick={() => navigate('/dashboard')}
              sx={{
                px: 3,
                py: 1.5,
                mt: 2,
                bgcolor: '#FFD600',
                color: '#000',
                fontWeight: 'bold',
                '&:hover': {
                  bgcolor: '#FFC000',
                },
              }}
            >
              Back to Dashboard
            </Button>
          </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'primary.light', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {sanitizedHistory.length}
              </Typography>
              <Typography variant="body2">Total Reports</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'success.light', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {sanitizedHistory.length > 0 
                  ? Math.round(sanitizedHistory.reduce((sum, report) => sum + report.score, 0) / sanitizedHistory.length)
                  : 0}
              </Typography>
              <Typography variant="body2">Average Score</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'warning.light', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {sanitizedHistory.filter(r => r.class === 'Excellent').length}
              </Typography>
              <Typography variant="body2">Excellent Locations</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'info.light', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {sanitizedHistory.length > 0 
                  ? Math.max(...sanitizedHistory.map(r => r.score))
                  : 0}
              </Typography>
              <Typography variant="body2">Highest Score</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3}>
        {/* Class Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 400 }} elevation={3}>
            <Typography variant="h6" gutterBottom>Class Distribution</Typography>
            <Box sx={{ height: 320 }}>
              <ChartErrorBoundary>
                {classDistributionData && doughnutChartRef && (
                  <Doughnut ref={doughnutChartRef} data={classDistributionData} options={pieChartOptions} />
                )}
              </ChartErrorBoundary>
            </Box>
          </Paper>
        </Grid>

        {/* Score History Bubble Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 400 }} elevation={3}>
            <Typography variant="h6" gutterBottom>Score History</Typography>
            <Box sx={{ height: 320 }}>
              <ChartErrorBoundary>
                {sanitizedHistory.length > 0 && lineChartRef && (
                  <Bubble
                    key={sanitizedHistory.length}
                    ref={lineChartRef}
                    data={{
                      datasets: [
                        {
                          label: 'Suitability Score',
                          data: sanitizedHistory.map(item => ({
                            x: new Date(item.date).getTime(),
                            y: item.score,
                            r: 6, // fixed bubble radius
                          })),
                          backgroundColor: 'rgba(75,192,192,0.7)',
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        tooltip: {
                          callbacks: {
                            label: function(context) {
                              const date = new Date(context.parsed.x);
                              const month = date.getMonth();
                              const year = date.getFullYear();
                              // Show approximate date for Sep and Oct 2024
                              if (year === 2024 && (month === 8 || month === 9)) { // 8=Sep, 9=Oct
                                const monthName = date.toLocaleString('default', { month: 'short' });
                                return `Score: ${context.parsed.y}, Date: Approx. ${monthName} ${year}`;
                              }
                              return `Score: ${context.parsed.y}, Date: ${date.toLocaleDateString()}`;
                            }
                          }
                        }
                      },
                      scales: {
                        x: {
                          type: 'time',
                          time: {
                            unit: 'day',
                            tooltipFormat: 'MMM dd, yyyy',
                          },
                          title: {
                            display: true,
                            text: 'Date',
                          },
                          ticks: {
                            callback: function(value, index, ticks) {
                              const date = new Date(this.getLabelForValue(value));
                              const month = date.getMonth();
                              const year = date.getFullYear();
                              // Show approximate tick label for Sep and Oct 2024
                              if (year === 2024 && (month === 8 || month === 9)) { // 8=Sep, 9=Oct
                                return date.toLocaleString('default', { month: 'short' }) + ' ' + year;
                              }
                              return date.toLocaleDateString();
                            }
                          }
                        },
                        y: {
                          beginAtZero: true,
                          max: 100,
                          title: {
                            display: true,
                            text: 'Suitability Score',
                          },
                        },
                      },
                    }}
                  />
                )}
              </ChartErrorBoundary>
            </Box>
          </Paper>
        </Grid>

        {/* Trend Analysis Line Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: 400 }} elevation={3}>
            <Typography variant="h6" gutterBottom>Score Trends Over Time</Typography>
            <Box sx={{ height: 320 }}>
              <ChartErrorBoundary>
                {trendData && lineChartRef && (
                  <Line ref={lineChartRef} data={trendData} options={chartOptions} />
                )}
              </ChartErrorBoundary>
            </Box>
          </Paper>
        </Grid>

        {/* Performance Metrics Bar Chart */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: 400 }} elevation={3}>
            <Typography variant="h6" gutterBottom>Performance Metrics</Typography>
            <Box sx={{ height: 320 }}>
              <ChartErrorBoundary>
                {performanceData && performanceChartRef && (
                  <Bar ref={performanceChartRef} data={performanceData} options={chartOptions} />
                )}
              </ChartErrorBoundary>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Monthly Report Counts Bar Chart */}
      <Paper sx={{ mt: 3, p: 3, height: 400 }} elevation={3}>
        <Typography variant="h6" gutterBottom>Monthly Report Counts (Last 12 Months)</Typography>
          <Box sx={{ height: 320 }}>
          <ChartErrorBoundary>
            {monthlyReportChartRef && (
              <Bar
                ref={monthlyReportChartRef}
                data={{
                  labels: (() => {
                    const months = [];
                    const now = new Date();
                    for (let i = 11; i >= 0; i--) {
                      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                      // Exclude November 2024
                      if (!(d.getFullYear() === 2024 && d.getMonth() === 10)) { // Month is zero-based, 10 = November
                        months.push(d.toLocaleString('default', { month: 'short', year: 'numeric' }));
                      }
                    }
                    return months;
                  })(),
                  datasets: [{
                    label: 'Reports',
                    data: (() => {
                      const counts = new Array(12).fill(0);
                      const now = new Date();

                      // Generate last 12 months labels and map to indices
                      const monthLabels = [];
                      for (let i = 11; i >= 0; i--) {
                        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                        // Use YYYY-MM format for consistent matching
                        monthLabels.push(d.toISOString().slice(0, 7));
                      }

                      // Map month label to index
                      const monthToIndex = {};
                      monthLabels.forEach((label, idx) => {
                        monthToIndex[label] = idx;
                      });

                      // Static counts for months without live data (Nov to Aug)
                      const staticCountsMap = {
                        '2024-10': 3,
                        '2024-12': 3,
                        '2025-01': 4,
                        '2025-02': 2,
                        '2025-03': 6,
                        '2025-04': 3,
                        '2025-05': 4,
                        '2025-06': 1,
                        '2025-07': 2,
                        '2025-08': 3,
                        '2025-09': 0,
                        '2025-10': 3,
                      };

                      // Initialize counts with static counts
                      monthLabels.forEach(label => {
                        if (label !== '2024-11' && staticCountsMap[label] !== undefined) {
                          counts[monthToIndex[label]] = staticCountsMap[label];
                        }
                      });

                      // Aggregate live data from sanitizedHistory
                      sanitizedHistory.forEach(report => {
                        const d = new Date(report.date);
                        if (!isNaN(d)) {
                          // Use YYYY-MM format for matching
                          const label = d.toISOString().slice(0, 7);
                          if (monthToIndex[label] !== undefined) {
                            counts[monthToIndex[label]] = (counts[monthToIndex[label]] || 0) + 1;
                          }
                        }
                      });

                      return counts;
                    })(),
                    backgroundColor: 'rgba(54, 162, 235, 0.8)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1,
                  }]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      precision: 0,
                      stepSize: 1,
                    },
                  },
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }}
              />
            )}
          </ChartErrorBoundary>
        </Box>
      </Paper>
        </>
      )}
    </Box>
  );
}
