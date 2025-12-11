// src/components/Analytics/HiringFunnel.js
import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

function HiringFunnel({ funnel }) {
  if (!funnel || funnel.totalApplications === 0) {
    return <p>No hiring funnel data available.</p>;
  }

  const labels = Object.keys(funnel.statusBreakdown);
  const dataPoints = Object.values(funnel.statusBreakdown);
  
  const data = {
    labels: labels,
    datasets: [{
      label: 'Application Status',
      data: dataPoints,
      backgroundColor: [
        'rgba(255, 99, 132, 0.6)',
        'rgba(54, 162, 235, 0.6)',
        'rgba(255, 206, 86, 0.6)',
        'rgba(75, 192, 192, 0.6)',
        'rgba(153, 102, 255, 0.6)',
        'rgba(255, 159, 64, 0.6)',
      ],
      borderColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 159, 64, 1)',
      ],
      borderWidth: 1,
    }],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: true,
        text: 'Hiring Funnel Status Breakdown',
      },
    },
  };

  return <Pie data={data} options={options} />;
}

export default HiringFunnel;
