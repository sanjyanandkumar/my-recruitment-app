// src/components/InterviewManagement/InterviewDetails.js
import React from 'react';
import './InterviewDetails.css';

function InterviewDetails({ interview, onCancelInterview }) {
  if (!interview) {
    return <div className="interview-details-placeholder">Select an interview to view details.</div>;
  }

  const handleCancelClick = () => {
    if (window.confirm('Are you sure you want to cancel this interview?')) {
      onCancelInterview(interview.id);
    }
  };

  const statusClass = interview.status.toLowerCase();

  return (
    <div className="interview-details-container">
      <div className="details-header">
        <h2>Interview Details</h2>
        <span className={`status-badge ${statusClass}`}>{interview.status}</span>
      </div>
      
      <div className="details-grid">
        <p><strong>Candidate:</strong> {interview.candidateFullName}</p>
        <p><strong>Job Title:</strong> {interview.jobTitle}</p>
        <p><strong>Interviewer:</strong> {interview.interviewerName || 'N/A'}</p>
        <p><strong>Date:</strong> {new Date(interview.interviewDate).toLocaleString()}</p>
        <p><strong>Type:</strong> {interview.interviewType}</p>
        <p><strong>Location:</strong> {interview.interviewLocation}</p>
      </div>

      {interview.status === 'SCHEDULED' && (
        <button onClick={handleCancelClick} className="cancel-button">
          Cancel Interview
        </button>
      )}
    </div>
  );
}

export default InterviewDetails;
