// src/pages/JobSearchPage/JobSearchPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import JobSearchForm from '../../components/JobSearchForm/JobSearchForm';
import JobList from '../../components/JobList/JobList';
import './JobSearchPage.css';

const API_BASE_URL = 'http://localhost:8080/api/jobs/search'; // Your Spring Boot API endpoint

function JobSearchPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentSearchParams, setCurrentSearchParams] = useState({}); // To store the last search params
  const [jobToApplyId, setJobToApplyId] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const navigate = useNavigate();

  // useCallback to memoize the fetchJobs function, preventing unnecessary re-renders
  const fetchJobs = useCallback(async (searchParams = {}) => {
    setLoading(true);
    setError(null); // Clear previous errors
	const token = localStorage.getItem('token');
	console.log("The searchParams is:" + JSON.stringify(searchParams));
	
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(searchParams),
      });

      if (!response.ok) {
        // Handle HTTP errors
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
	  console.log("The response data is:" + JSON.stringify(data));
      setJobs(data);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setError("Failed to load jobs. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  const handleApplyClick = (jobId) => {
    console.log("Apply button clicked for job:", jobId);
    // navigate to CandidateApplicationPage with jobId
    navigate(`/applications?jobId=${jobId}`);
  };

  // Initial fetch when the component mounts
  useEffect(() => {
    fetchJobs({}); // Fetch all open jobs initially
  }, [fetchJobs]); // Depend on fetchJobs, which is memoized by useCallback

  const handleSearch = (searchParams) => {
    setCurrentSearchParams(searchParams); // Update state with new search parameters
    fetchJobs(searchParams); // Trigger a new search
  };

  // Example of a button that would initiate the application process
  const startApplicationProcess = (jobId) => {
	  console.log("Apply button clicked for job:", jobId);
    setJobToApplyId(jobId);
    setIsFormVisible(true);
  };

  return (
    <div className="job-search-page">
      <h2>Find Your Dream Job</h2>
      <JobSearchForm onSearch={handleSearch} />

      {loading && <p className="loading-message">Loading jobs...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        jobs.length > 0 ? (
          <JobList jobs={jobs} onApply={handleApplyClick}/>
        ) : (
          <p className="no-results-message">No jobs found matching your criteria.</p>
        )
      )}
    </div>
  );
}

export default JobSearchPage;
