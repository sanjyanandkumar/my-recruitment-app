// src/pages/EmployerDashboard/EmployerDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import JobForm from '../../components/JobForm/JobForm';
import './EmployerDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api/employers';
const MOCK_EMPLOYER_ID = 1; // Hardcoded employer ID for demonstration

function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const token = localStorage.getItem('token');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/${MOCK_EMPLOYER_ID}/jobs`, {
		  method: 'GET',
		headers: {
          'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`
			},
	  });
      if (!response.ok) {
        throw new Error(`Failed to fetch jobs! Status: ${response.status}`);
      }
      const data = await response.json();
      setJobs(data);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Could not retrieve job postings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSaveJob = async (jobData) => {
    setLoading(true);
    setError(null);
    try {
      const isNewJob = !jobData.id;
      const url = isNewJob ? `${API_BASE_URL}/${MOCK_EMPLOYER_ID}/jobs` : `${API_BASE_URL}/${MOCK_EMPLOYER_ID}/jobs/${jobData.id}`;
      const method = isNewJob ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method: method,
		headers: {
          'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`
			},
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${isNewJob ? 'create' : 'update'} job.`);
      }

      // After successful save, refresh the list
      await fetchJobs();
      setIsFormVisible(false); // Hide form
      setEditingJob(null); // Clear editing state
    } catch (err) {
      console.error("Save error:", err);
      setError(`Failed to ${jobData.id ? 'update' : 'create'} job.`);
    } finally {
      setLoading(false);
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setIsFormVisible(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job posting?")) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/${MOCK_EMPLOYER_ID}/jobs/${jobId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete job.');
      }

      // Remove the job from state without a full refetch for better UX
      setJobs(jobs.filter(job => job.id !== jobId));
    } catch (err) {
      console.error("Delete error:", err);
      setError("Failed to delete job.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setEditingJob(null);
    setIsFormVisible(true);
  };

  const handleCancelForm = () => {
    setIsFormVisible(false);
    setEditingJob(null);
  };

  return (
    <div className="employer-dashboard">
      <div className="dashboard-header">
        <h1>Employer Dashboard</h1>
        <button className="create-job-button" onClick={handleCreateNew}>
          + Post New Job
        </button>
      </div>

      {isFormVisible && (
        <JobForm
          jobToEdit={editingJob}
          onSave={handleSaveJob}
          onCancel={handleCancelForm}
        />
      )}

      {loading && <p className="status-message loading">Loading job postings...</p>}
      {error && <p className="status-message error">{error}</p>}
      
      {!isFormVisible && !loading && !error && (
        jobs.length > 0 ? (
          <div className="job-listings">
            {jobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="job-details">
                  <h3 className="job-title">Title: {job.jobTitle}</h3>
                  <span className={`job-status status-$Status: {job.status}`}>{job.status}</span>
                  <p className="job-meta">Location: {job.location} | Job type: {job.jobType}</p>
                  <p className="job-desc">Description: {job.description.substring(0, 150)}</p>
                </div>
                <div className="job-actions">
                  <button className="edit-button" onClick={() => handleEditJob(job)}>Edit</button>
                  <button className="delete-button" onClick={() => handleDeleteJob(job.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-jobs-message">You have not posted any jobs yet. Get started now!</p>
        )
      )}
    </div>
  );
}

export default EmployerDashboard;
