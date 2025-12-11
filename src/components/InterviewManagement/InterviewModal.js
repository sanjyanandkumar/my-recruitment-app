// src/components/InterviewManagement/InterviewModal.js
import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:8080/api';

const InterviewModal = ({ mode, interviewData, onClose, onSuccess, jobPostings, selectedJobId }) => {
  const [formState, setFormState] = useState({
    applicationId: interviewData?.applicationId || '',
    interviewerId: interviewData?.interviewerId || '',
    scheduledAt: interviewData?.scheduledAt || '',
    location: interviewData?.location || '',
  });
  const [candidates, setCandidates] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch candidates for the selected job posting
    const fetchCandidates = async () => {
      if (!selectedJobId) return;
      try {
        const response = await fetch(`${API_BASE_URL}/job-applications?jobPostingId=${selectedJobId}`);
        if (!response.ok) throw new Error('Failed to fetch candidates.');
        const data = await response.json();
        setCandidates(data.filter(app => app.status !== 'REJECTED' && app.status !== 'HIRED'));
      } catch (err) {
        setError(err.message);
      }
    };
    // Fetch available interviewers (assuming they are users with a specific role)
    const fetchInterviewers = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/users?role=INTERVIEWER`);
        if (!response.ok) throw new Error('Failed to fetch interviewers.');
        const data = await response.json();
        setInterviewers(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchCandidates();
    fetchInterviewers();
  }, [selectedJobId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const url = mode === 'edit' 
      ? `${API_BASE_URL}/interviews/${interviewData.id}` 
      : `${API_BASE_URL}/interviews`;
    
    const method = mode === 'edit' ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          // Include Authorization token if needed
        },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'An error occurred.');
      }
      
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{mode === 'schedule' ? 'Schedule New Interview' : 'Edit Interview'}</h2>
          <span className="close-button" onClick={onClose}>&times;</span>
        </div>
        <div className="modal-body">
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="applicationId">Candidate</label>
              <select
                id="applicationId"
                name="applicationId"
                value={formState.applicationId}
                onChange={handleChange}
                disabled={mode === 'edit'}
                required
              >
                <option value="">Select a candidate</option>
                {candidates.map(candidate => (
                  <option key={candidate.id} value={candidate.id}>{candidate.candidateName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="interviewerId">Interviewer</label>
              <select
                id="interviewerId"
                name="interviewerId"
                value={formState.interviewerId}
                onChange={handleChange}
                required
              >
                <option value="">Select an interviewer</option>
                {interviewers.map(interviewer => (
                  <option key={interviewer.id} value={interviewer.id}>{interviewer.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="scheduledAt">Date & Time</label>
              <input
                type="datetime-local"
                id="scheduledAt"
                name="scheduledAt"
                value={formState.scheduledAt}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="location">Location / Meeting Link</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formState.location}
                onChange={handleChange}
                required
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (mode === 'schedule' ? 'Schedule Interview' : 'Save Changes')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterviewModal;
