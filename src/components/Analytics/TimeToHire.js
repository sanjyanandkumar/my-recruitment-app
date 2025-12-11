// src/components/Analytics/TimeToHire.js
import React from 'react';

function TimeToHire({ timeToHire }) {
  if (!timeToHire || timeToHire.hiresCount === 0) {
    return <p>Not enough data for Time to Hire metric.</p>;
  }

  return (
    <div className="metric-card">
      <h3>Average Time to Hire</h3>
      <p className="metric-value">{timeToHire.averageDays.toFixed(1)} days</p>
      <p className="metric-info">Based on {timeToHire.hiresCount} hires.</p>
    </div>
  );
}

export default TimeToHire;
