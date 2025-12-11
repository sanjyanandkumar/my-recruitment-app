import React, { useState, useEffect, useCallback } from 'react';
import ApplicationForm from '../../components/ApplicationForm/ApplicationForm';
import JobList from '../../components/JobList/JobList';  
import { useAuth } from '../../context/AuthContext';
import './CandidateApplicationPage.css';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:8080/api';
const MOCK_CANDIDATE_ID = 2; // Hardcoded candidate ID for demonstration

function CandidateApplicationPage() {
  const [applications, setApplications] = useState([]);
    const { user, token, loading: authLoading, auth } = useAuth();
	const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [jobToApplyId, setJobToApplyId] = useState(null);
  const navigate = useNavigate();

  const fetchApplicationHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/candidates/${MOCK_CANDIDATE_ID}/applications`, {
		  method: 'GET',
		  headers: {
			'Authorization': `Bearer ${token}`,
			'Content-Type': 'application/json'
		  }
		});
      if (!response.ok) {
        throw new Error(`Failed to fetch application history! Status: ${response.status}`);
      }
      const data = await response.json();
      setApplications(Array.isArray(data) ? data : []);
	  console.log("The applications are:" + JSON.stringify(data));
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Could not retrieve application history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
	  console.log("Entered useEffect");
    fetchApplicationHistory();
  }, [fetchApplicationHistory]);

	useEffect(() => {
	  async function fetchJobs() {
		try {
		  const res = await fetch(`${API_BASE_URL}/jobs/search`, {
			  method: 'POST',
			  headers: {
				'Authorization': `Bearer ${token}`,
				'Content-Type': 'application/json'
			  },
				body: JSON.stringify({})
			});
		  if (!res.ok) throw new Error("Failed to load jobs");
		  const data = await res.json();
		  setJobs(data);
		} catch (err) {
		  console.error("Job fetch error:", err);
		  setError(err.message);
		}
	  }
	  fetchJobs();
	}, []);

  const handleApply = async (applicationData) => {
	  console.log("Entered handleApply:  " + jobToApplyId);
    setLoading(true);
    setError(null);
    try {
		const payload = {
			applicationData,
			candidateId: MOCK_CANDIDATE_ID,
			jobPostingId: jobToApplyId
		};
      const response = await fetch(`${API_BASE_URL}/candidates/${MOCK_CANDIDATE_ID}/applications`, {
        method: 'POST',
			  headers: {
				'Authorization': `Bearer ${token}`,
				'Content-Type': 'application/json'
			  },
        body: JSON.stringify(payload),
      
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error('You have already applied for this job.');
        }
        throw new Error(`Failed to submit application. Status: ${response.status}`);
      }
      
      // On success, refresh the history and hide the form
      await fetchApplicationHistory();
      setIsFormVisible(false);
      setJobToApplyId(null);
    } catch (err) {
      console.error("Application submission error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm("Are you sure you want to withdraw this application?")) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/candidates/${MOCK_CANDIDATE_ID}/applications/${applicationId}`, {
        method: 'DELETE',
			  headers: {
				'Authorization': `Bearer ${token}`,
				'Content-Type': 'application/json'
			  }
      });

      if (!response.ok) {
        throw new Error(`Failed to withdraw application. Status: ${response.status}`);
      }
      
      // Update state to reflect the withdrawal
      setApplications(applications.map(app => 
        app.id === applicationId ? { ...app, status: 'WITHDRAWN' } : app
      ));
    } catch (err) {
      console.error("Withdrawal error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Example of a button that would initiate the application process
  const startApplicationProcess = (jobId) => {
	  console.log("Apply button clicked for job:", jobId);
    setJobToApplyId(jobId);
    setIsFormVisible(true);
  };

console.log("The Jobs is:", jobs);

  // ✅ Redirect back on cancel
  const handleCancel = () => {
    setIsFormVisible(false);
    setJobToApplyId(null);
    navigate('/jobs');  // go back to search page
  };

  return (
    <div className="candidate-application-page">
      <h1>Your Application History</h1>
	  {/* Back to Job Search link */}
		<Link to="/job-search" className="back-to-jobs">
		  ← Back to Job Search
		</Link>

		<JobList jobs={jobs} onApply={startApplicationProcess} />
      {isFormVisible && (
        <ApplicationForm 
          jobId={jobToApplyId}
          onApply={handleApply}
          onCancel={handleCancel}
        />
      )}

      {loading && <p className="status-message loading">Loading applications...</p>}
      {error && <p className="status-message error">{error}</p>}
      
      {!isFormVisible && !loading && !error && (
        applications.length > 0 ? (
          <div className="application-list">
            {applications.map((app) => (
              <div key={app.id} className="application-card">
                <div className="application-details">
                  <h3 className="job-title">{app.jobTitle}</h3>
                  <p className="application-date">Applied on: {new Date(app.applicationDate).toLocaleDateString()}</p>
                  <span className={`application-status status-${app.status.toLowerCase()}`}>{app.status}</span>
                </div>
                <div className="application-actions">
                  {app.status === 'APPLIED' || app.status === 'REVIEWED' ? (
                    <button onClick={() => handleWithdraw(app.id)} className="withdraw-button">Withdraw</button>
                  ) : (
                    <span className="no-action-label">No action available</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-applications-message">You have not submitted any applications yet.</p>
        )
      )}
    </div>
  );
}

export default CandidateApplicationPage;
