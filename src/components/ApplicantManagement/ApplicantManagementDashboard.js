// src/components/ApplicantManagement/ApplicantManagementDashboard.js
import React, { useState, useEffect } from 'react';
import './ApplicantManagementDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';

const APPLICATION_STATUSES = ['PENDING', 'REVIEWING', 'INTERVIEW_SCHEDULED', 'HIRED', 'REJECTED'];

function ApplicantManagementDashboard() {
  const [jobPostings, setJobPostings] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to fetch job postings for the current employer
  const fetchJobPostings = async () => {
    // In a real app, you would get the employer's ID from an auth context
    const employerId = 1; // Example: hardcoded employer ID for demonstration
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/job-postings/employer/${employerId}`);
      if (!response.ok) throw new Error('Failed to fetch job postings.');
      const data = await response.json();
      setJobPostings(data);
      if (data.length > 0) {
        setSelectedJobId(data[0].id); // Select the first job by default
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch applications for a specific job posting
  const fetchApplications = async () => {
    if (!selectedJobId) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/job-applications?jobPostingId=${selectedJobId}`);
      if (!response.ok) throw new Error('Failed to fetch applications.');
      const data = await response.json();
      setApplications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch job postings on component mount
  useEffect(() => {
    fetchJobPostings();
  }, []);

  // Fetch applications whenever the selected job changes
  useEffect(() => {
    fetchApplications();
  }, [selectedJobId]);

  const handleJobChange = (e) => {
    setSelectedJobId(e.target.value);
  };
  
  const handleViewDetails = (application) => {
    setSelectedApplication(application);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedApplication(null);
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/job-applications/${applicationId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update application status.');
      
      // Refresh the applications list and the selected application
      fetchApplications();
      if (selectedApplication && selectedApplication.id === applicationId) {
        setSelectedApplication(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const renderApplicationCards = () => {
    if (loading) {
      return <div className="status-message">Loading applications...</div>;
    }
    if (error) {
      return <div className="status-message error">{error}</div>;
    }
    if (applications.length === 0) {
      return <div className="status-message">No applications found for this job posting.</div>;
    }
    
    return applications.map(app => (
      <div key={app.id} className="application-card">
        <div className="card-header">
          <h3>{app.candidateName}</h3>
          <span className={`status-badge status-${app.status.toLowerCase()}`}>{app.status}</span>
        </div>
        <div className="card-body">
          <p>Applied: {new Date(app.appliedAt).toLocaleDateString()}</p>
        </div>
        <div className="card-actions">
          <button onClick={() => handleViewDetails(app)}>View Details</button>
        </div>
      </div>
    ));
  };

  const renderDetailsModal = () => {
    if (!selectedApplication) return null;
    
    const app = selectedApplication;

    return (
      <div className={`modal ${isModalOpen ? 'show' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h2>{app.candidateName}</h2>
            <span className="close-button" onClick={handleCloseModal}>&times;</span>
          </div>
          <div className="modal-body">
            <p><strong>Email:</strong> {app.candidateEmail}</p>
            <p><strong>Application Status:</strong> <span className={`status-badge status-${app.status.toLowerCase()}`}>{app.status}</span></p>
            <p><strong>Applied On:</strong> {new Date(app.appliedAt).toLocaleString()}</p>
            
            <div className="links">
              {app.resumeUrl && <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer">Download Resume</a>}
              {app.coverLetterUrl && <a href={app.coverLetterUrl} target="_blank" rel="noopener noreferrer">Download Cover Letter</a>}
            </div>

            <div className="status-update-section">
              <h4>Update Status</h4>
              <select 
                value={app.status} 
                onChange={(e) => handleStatusChange(app.id, e.target.value)}
              >
                {APPLICATION_STATUSES.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            
            {/* TODO: Add a section for pre-screening answers */}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="applicant-management-dashboard">
      <h1>Applicant Management</h1>

      <div className="job-selector-container">
        <label htmlFor="job-select">Select a Job Posting:</label>
        <select id="job-select" value={selectedJobId} onChange={handleJobChange}>
          {jobPostings.length > 0 ? (
            jobPostings.map(job => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))
          ) : (
            <option value="">No jobs available</option>
          )}
        </select>
      </div>

      <div className="application-list">
        {renderApplicationCards()}
      </div>

      {renderDetailsModal()}
    </div>
  );
}

export default ApplicantManagementDashboard;
