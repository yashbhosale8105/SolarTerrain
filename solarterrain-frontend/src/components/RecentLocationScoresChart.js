import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const RecentLocationScoresChart = ({ scores }) => {
  // Limit to last 7-8 scores
  const limitedScores = scores.slice(-8);

  const data = {
    labels: limitedScores.map(score => score.location || 'Unknown'),
    datasets: [
      {
        label: 'Suitability Score',
        data: limitedScores.map(score => score.value || 0),
        backgroundColor: 'rgba(128, 0, 128, 0.7)', // purple color
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Recent Location Scores',
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default RecentLocationScoresChart;
