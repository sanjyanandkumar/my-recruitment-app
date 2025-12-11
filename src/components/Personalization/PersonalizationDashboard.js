// src/components/Personalization/PersonalizationDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import './PersonalizationDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';
// Mock IDs for demonstration. In a real app, these would come from user context or a route parameter.
const MOCK_CANDIDATE_ID = 1;
const MOCK_JOB_ID = 1;

function PersonalizationDashboard() {
  const [view, setView] = useState('candidate'); // 'candidate' or 'employer'
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendedCandidates, setRecommendedCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRecommendations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (view === 'candidate') {
        const response = await fetch(`${API_BASE_URL}/personalization/candidates/${MOCK_CANDIDATE_ID}/jobs`);
        if (!response.ok) throw new Error('Failed to fetch job recommendations.');
        const data = await response.json();
        setRecommendedJobs(data);
      } else {
        const response = await fetch(`${API_BASE_URL}/personalization/jobs/${MOCK_JOB_ID}/candidates`);
        if (!response.ok) throw new Error('Failed to fetch candidate recommendations.');
        const data = await response.json();
        setRecommendedCandidates(data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load recommendations. Please check the API.');
    } finally {
      setLoading(false);
    }
  }, [view]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const renderCandidateView = () => (
    <div className="recommendation-list">
      <h2>Recommended Jobs for Candidate ID: {MOCK_CANDIDATE_ID}</h2>
      {recommendedJobs.length > 0 ? (
        <ul>
          {recommendedJobs.map((job) => (
            <li key={job.jobId} className="recommendation-item">
              <div className="item-content">
                <h3>{job.jobTitle}</h3>
                <p><strong>Company:</strong> {job.companyName}</p>
                <p><strong>Location:</strong> {job.jobLocation}</p>
              </div>
              <div className="match-score">
                <span className="score-value">
                  {(job.matchScore * 100).toFixed(0)}%
                </span>
                <span className="score-label">Match</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-data">No job recommendations available.</p>
      )}
    </div>
  );

  const renderEmployerView = () => (
    <div className="recommendation-list">
      <h2>Recommended Candidates for Job ID: {MOCK_JOB_ID}</h2>
      {recommendedCandidates.length > 0 ? (
        <ul>
          {recommendedCandidates.map((candidate) => (
            <li key={candidate.candidateId} className="recommendation-item">
              <div className="item-content">
                <h3>{candidate.candidateName}</h3>
                <p><strong>Email:</strong> {candidate.candidateEmail}</p>
              </div>
              <div className="match-score">
                <span className="score-value">
                  {(candidate.matchScore * 100).toFixed(0)}%
                </span>
                <span className="score-label">Match</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-data">No candidate recommendations available.</p>
      )}
    </div>
  );

  return (
    <div className="personalization-dashboard">
      <div className="view-toggle">
        <button
          onClick={() => setView('candidate')}
          className={view === 'candidate' ? 'active' : ''}
        >
          Candidate View
        </button>
        <button
          onClick={() => setView('employer')}
          className={view === 'employer' ? 'active' : ''}
        >
          Employer View
        </button>
      </div>

      {loading && <p className="status-message">Loading recommendations...</p>}
      {error && <p className="status-message error">{error}</p>}
      
      {!loading && !error && (
        view === 'candidate' ? renderCandidateView() : renderEmployerView()
      )}
    </div>
  );
}

export default PersonalizationDashboard;
