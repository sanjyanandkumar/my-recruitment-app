// src/components/Analytics/JobPerformance.js
import React from 'react';

function JobPerformance({ performance }) {
  if (!performance || performance.length === 0) {
    return <p>No job performance data available.</p>;
  }

  return (
    <div className="job-performance-table">
      <h3>Job Performance by Applications</h3>
      <table>
        <thead>
          <tr>
            <th>Job Title</th>
            <th>Applications</th>
          </tr>
        </thead>
        <tbody>
          {performance.map((job) => (
            <tr key={job.jobPostingId}>
              <td>{job.jobTitle}</td>
              <td>{job.applicationCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default JobPerformance;
