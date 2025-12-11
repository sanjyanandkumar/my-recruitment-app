// src/components/InterviewManagement/InterviewManagementDashboard.js
import React, { useState, useEffect } from 'react';
import './InterviewManagementDashboard.css';
import InterviewModal from './InterviewModal';

const API_BASE_URL = 'http://localhost:8080/api';

function InterviewManagementDashboard() {
  const [jobPostings, setJobPostings] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [interviews, setInterviews] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('schedule'); // 'schedule' or 'edit'
  const [interviewToEdit, setInterviewToEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Example: hardcoded employer ID for demonstration
  const employerId = 1;

  const fetchJobPostings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/job-postings/employer/${employerId}`);
      if (!response.ok) throw new Error('Failed to fetch job postings.');
      const data = await response.json();
      setJobPostings(data);
      if (data.length > 0) {
        setSelectedJobId(data[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchInterviews = async () => {
    if (!selectedJobId) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/interviews?jobPostingId=${selectedJobId}`);
      if (!response.ok) throw new Error('Failed to fetch interviews.');
      const data = await response.json();
      setInterviews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobPostings();
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [selectedJobId]);

  const handleJobChange = (e) => {
    setSelectedJobId(e.target.value);
  };
  
  const openScheduleModal = () => {
    setModalMode('schedule');
    setInterviewToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (interview) => {
    setModalMode('edit');
    setInterviewToEdit(interview);
    setIsModalOpen(true);
  };
  
  const handleModalClose = () => {
    setIsModalOpen(false);
    setInterviewToEdit(null);
  };
  
  const handleDeleteInterview = async (interviewId) => {
    if (!window.confirm("Are you sure you want to cancel this interview?")) return;
    try {
      await fetch(`${API_BASE_URL}/interviews/${interviewId}`, { method: 'DELETE' });
      fetchInterviews(); // Refresh the list
    } catch (err) {
      setError('Failed to cancel interview.');
    }
  };

  const renderInterviewCards = () => {
    if (loading) return <div className="status-message">Loading interviews...</div>;
    if (error) return <div className="status-message error">{error}</div>;
    if (interviews.length === 0) return <div className="status-message">No interviews scheduled for this job posting.</div>;
    
    return interviews.map(interview => (
      <div key={interview.id} className="interview-card">
        <div className="card-header">
          <h3>{interview.candidateName}</h3>
          <span className={`status-badge status-${interview.status.toLowerCase()}`}>{interview.status}</span>
        </div>
        <div className="card-body">
          <p><strong>Interviewer:</strong> {interview.interviewerName}</p>
          <p><strong>Scheduled:</strong> {new Date(interview.scheduledAt).toLocaleString()}</p>
          <p><strong>Location:</strong> {interview.location}</p>
        </div>
        <div className="card-actions">
          <button onClick={() => openEditModal(interview)}>Edit</button>
          <button className="delete-btn" onClick={() => handleDeleteInterview(interview.id)}>Cancel</button>
        </div>
      </div>
    ));
  };

  return (
    <div className="interview-management-dashboard">
      <h1>Interview Management</h1>

      <div className="header-actions">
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
        <button onClick={openScheduleModal}>Schedule New Interview</button>
      </div>

      <div className="interview-list">
        {renderInterviewCards()}
      </div>

      {isModalOpen && (
        <InterviewModal
          mode={modalMode}
          interviewData={interviewToEdit}
          onClose={handleModalClose}
          onSuccess={fetchInterviews}
          jobPostings={jobPostings}
          selectedJobId={selectedJobId}
        />
      )}
    </div>
  );
}

export default InterviewManagementDashboard;
