// src/components/Analytics/ApplicationTrends.js
import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function ApplicationTrends({ trends }) {
  if (!trends || trends.length === 0) {
    return <p>No application trend data available.</p>;
  }

  const data = {
    labels: trends.map(t => t.date),
    datasets: [{
      label: 'Applications Received',
      data: trends.map(t => t.applicationCount),
      backgroundColor: 'rgba(54, 162, 235, 0.5)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1,
    }],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Application Trends Over Time',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Applications',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
    }
  };

  return <Bar data={data} options={options} />;
}

export default ApplicationTrends;
