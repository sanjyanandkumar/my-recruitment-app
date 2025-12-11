// src/components/CandidateDashboard.js
import React, { useState, useEffect, useContext } from 'react';
import { useAuth } from '../../context/AuthContext';
import './CandidateDashboard.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

const CandidateDashboard = () => {
    const { user, token, loading: authLoading } = useAuth();
  const [candidate, setCandidate] = useState(null);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const auth = useAuth();
  
  useEffect(() => {
    const fetchDashboardData = async () => {
		// Wait for auth context to finish loading
		if (authLoading) {
			return;
		}
  console.log("authLoading:", authLoading);
  console.log("user:", user);
      if (!user || !token) {
        setError('User or Authentication token not found. Please log in.');
        setLoading(false);
        return;
      }
		const userId = user.id;
	  console.log("The user id is:" + userId);

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
		let candidateId = -1;
		if (user && user.candidateProfile && user.candidateProfile.id) {
		  candidateId = user.candidateProfile.id;
		  console.log("Candidate ID:", candidateId);
		} else {
		  console.log("Candidate profile or ID not available");
		}
      try {
        setLoading(true);

		if (candidateId) {
			// Fetch candidate profile
			console.log("The userId is:" + userId);
			const candidateUrl = `${API_BASE_URL}/candidates/${userId}`;
			console.log('Fetching candidate data from URL:', candidateUrl); // <-- ADD THIS LINE
			const candidateResponse = await fetch(`${API_BASE_URL}/candidates/${userId}`, { headers });
			let candidateData = await candidateResponse.json();
			console.log("The candidateData:" + JSON.stringify(candidateData, null, 2));
			if (!candidateResponse.ok) throw new Error(candidateData.message || 'Failed to fetch candidate data.');

			// Fetch job applications for the candidate
			const applicationsResponse = await fetch(`${API_BASE_URL}/job-applications?candidateId=${userId}`, { headers });
			const applicationsData = await applicationsResponse.json();
			console.log("The job application:" + JSON.stringify(applicationsData, null, 2));
			if (!applicationsResponse.ok) throw new Error(applicationsData.message || 'Failed to fetch applications.');
			setApplications(applicationsData);
			console.log("User details:" + applicationsData[0].candidate.email);
			candidateData = applicationsData[0].candidate;
			setCandidate(candidateData);
			console.log("applicationsData.id:" + applicationsData[0].id);
			
			// Fetch interviews for the candidate
			const interviewsResponse = await fetch(`${API_BASE_URL}/interviews?jobApplicationId=${applicationsData[0].id}`, { headers });
			console.log("Entered 2:" + interviewsResponse);
			const interviewsData = await interviewsResponse.json();
			console.log("The interviewsData:" + JSON.stringify(interviewsData, null, 2));
			if (!interviewsResponse.ok) throw new Error(interviewsData.message || 'Failed to fetch interviews.');
			setInterviews(interviewsData);
		}
		else{
			console.log("The candidateId is not loaded and is:" + candidateId);
			setError("Unable to load");
		}
		
	  } catch (err) {
		setError(err.message);
		console.error('API Fetch Error:', err);
	  } finally {
		setLoading(false);
	  }
	console.log("Entered 3");
    };
    
    fetchDashboardData();
  }, [token, user, authLoading]);

	const handleConfirmInterview = async (interviewId) => {
	  try {
		const response = await fetch(`${API_BASE_URL}/interviews/${interviewId}/confirm`, {
		  method: 'PUT',
		  headers: {
			'Authorization': `Bearer ${token}`,
			'Content-Type': 'application/json'
		  }
		});

		if (!response.ok) {
		  const errorData = await response.json();
		  throw new Error(errorData.message || 'Failed to confirm interview.');
		}

		const updatedInterview = await response.json();

		// Update state
		setInterviews(prev =>
		  prev.map(interview =>
			interview.id === interviewId ? updatedInterview : interview
		  )
		);

		alert('Interview confirmed successfully!');
	  } catch (err) {
		console.error("Confirm Interview Error:", err);
		alert("Failed to confirm interview. Please try again.");
	  }
	};

  if (loading) {
    return <div className="loading-message">Loading dashboard...</div>;
  }
  
  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  // The rest of the component's JSX remains the same
  return (
    <div className="candidate-dashboard">
      <header className="dashboard-header">
        <h1>Welcome, {candidate ? `${candidate.firstName} ${candidate.lastName}` : "Candidate"}!</h1>
        <p>{candidate?.headline}</p>
      </header>
      
      <section className="profile-section">
        <h2>My Profile</h2>
		{candidate ? (
        <div className="profile-details">
          <p><strong>Email:</strong> {candidate.email}</p>
          <p><strong>Phone:</strong> {candidate.phoneNumber}</p>
          <p>
            <strong>Resume:</strong> 
            <a href={candidate.resumeUrl} target="_blank" rel="noopener noreferrer">View Resume</a>
          </p>
          <button onClick={() => alert('Resume upload functionality coming soon!')}>Upload New Resume</button>
        </div>
	  ) : (
		<p>Loading candidate profile...</p>
	  )}
      </section>
      
      <section className="applications-section">
        <h2>My Job Applications</h2>
        <div className="application-list">
          {applications.length > 0 ? (
            applications.map(app => (
              <div key={app.id} className="application-card">
                <h3>{app.jobTitle}</h3>
                <p><strong>Company:</strong> {app.jobPosting.employer.companyName}</p>
                <p><strong>Status:</strong> <span className={`status-${app.status.replace(/\s/g, '').toLowerCase()}`}>{app.status}</span></p>
                <p><strong>Applied:</strong> {new Date(app.appliedAt).toLocaleDateString()}</p>
              </div>
            ))
          ) : (
            <p>You have not applied for any jobs yet.</p>
          )}
        </div>
      </section>
      
      <section className="interviews-section">
        <h2>Upcoming Interviews</h2>
        <div className="interview-list">
          {interviews.length > 0 ? (
            interviews.map(interview => (
              <div key={interview.id} className="interview-card">
                <h3><strong>Job Title: </strong>{interview.jobTitle}</h3>
                <p><strong>Interviewer:</strong> {interview.interviewer}</p>
                <p><strong>Date:</strong> {new Date(interview.interviewDate).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {new Date(interview.interviewDate).toLocaleTimeString()}</p>
                <p><strong>Location:</strong> {interview.interviewLocation}</p>
				  {interview.status === "CONFIRMED" ? (
					<span className="confirmed-label">✅ Confirmed</span>
				  ) : (
					<button onClick={() => handleConfirmInterview(interview.id)}>
					  Confirm Interview
					</button>
				  )}
              </div>
            ))
          ) : (
            <p>You have no upcoming interviews.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default CandidateDashboard;
