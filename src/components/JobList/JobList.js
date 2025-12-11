// src/components/JobList/JobList.js
import React from 'react';
import './JobList.css'; // Import regular CSS

function JobList({ jobs, onApply }) {
  return (
    <div className="job-list-container">
      {jobs.length > 0 ? (
        jobs.map(job => (
          <div key={job.id} className="job-card">
            <h1 className="job-title">Job Title: {job.jobTitle}</h1>
            <p className="job-company">Employer: {job.employerName}</p>
            <p className="job-location">Job Location: {job.location}</p>
            <p className="job-type">Job Type: {job.jobType}</p>
            <p className="job-description">Job description: {job.description}</p>
            <button className="apply-button" onClick={() => {
				console.log("JobList apply clicked:" + job.id);
				onApply && onApply(job.id);
			}}>Apply Now</button>
          </div>
        ))
      ) : (
        <p>No jobs available at the moment.</p>
      )}
    </div>
  );
}

export default JobList;
