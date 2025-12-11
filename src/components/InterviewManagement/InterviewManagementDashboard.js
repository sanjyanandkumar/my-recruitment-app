// src/components/InterviewManagement/InterviewManagementDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import InterviewDetails from './InterviewDetails';
import ScheduleInterviewForm from './ScheduleInterviewForm';
import { useAuth } from '../../context/AuthContext';
import './InterviewManagementDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';
const MOCK_EMPLOYER_ID = 1; // Hardcoded employer ID

function InterviewManagementDashboard() {
    const { user, loading: authLoading, auth } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);

  const token = localStorage.getItem('token');

  const fetchInterviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/interviews/employers/${MOCK_EMPLOYER_ID}`, {
        method: 'GET',
		  headers: {
			'Authorization': `Bearer ${token}`,
			'Content-Type': 'application/json'
		  }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch interviews.');
      }
      const data = await response.json();
      setInterviews(data);
    } catch (err) {
      console.error(err);
      setError('Could not load interviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const handleCancelInterview = async (interviewId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/employers/${MOCK_EMPLOYER_ID}/interviews/${interviewId}`, {
        method: 'DELETE',
		  headers: {
			'Authorization': `Bearer ${token}`,
			'Content-Type': 'application/json'
		  }
      });

      if (!response.ok) {
        throw new Error('Failed to cancel interview.');
      }

      // Update the interview list
      fetchInterviews();
      setSelectedInterview(null);
    } catch (err) {
      console.error(err);
      setError('Could not cancel interview.');
    }
  };

  const handleScheduleSuccess = (newInterview) => {
    fetchInterviews();
    setSelectedInterview(newInterview);
    setShowScheduleForm(false);
  };
  
  const renderPanel = () => {
      if (showScheduleForm) {
          return <ScheduleInterviewForm onScheduleSuccess={handleScheduleSuccess} />;
      }
      return <InterviewDetails interview={selectedInterview} onCancelInterview={handleCancelInterview} />;
  }

  return (
    <div className="interview-dashboard">
      <div className="interviews-list-panel">
        <div className="list-header">
          <h2>All Interviews</h2>
          <button onClick={() => setShowScheduleForm(true)} className="new-interview-button">
            Schedule New
          </button>
        </div>
        
        {loading && <p className="status-message">Loading interviews...</p>}
        {error && <p className="status-message error">{error}</p>}
        
        {!loading && interviews.length > 0 ? (
          <ul className="interviews-list">
            {interviews.map((interview) => (
              <li
                key={interview.id}
                className={`interview-item ${selectedInterview?.id === interview.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedInterview(interview);
                  setShowScheduleForm(false);
                }}
              >
                <p><strong>{interview.candidateFullName}</strong></p>
                <p className="job-title">{interview.jobTitle}</p>
                <p className="interview-date">{new Date(interview.interviewDate).toLocaleDateString()}</p>
              </li>
            ))}
          </ul>
        ) : (
          !loading && <p className="no-interviews">No interviews scheduled yet.</p>
        )}
      </div>

      <div className="details-panel">
        {renderPanel()}
      </div>
    </div>
  );
}

export default InterviewManagementDashboard;
