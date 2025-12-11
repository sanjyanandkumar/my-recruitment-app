// src/components/InterviewManagement/ScheduleInterviewForm.js
import React, { useState, useEffect } from 'react';
import './ScheduleInterviewForm.css';
import { useAuth } from '../../context/AuthContext';

// Mock data for dropdowns
const MOCK_APPLICATIONS = [
  { id: 1, candidateFullName: 'John Doe', jobTitle: 'Software Engineer' },
  { id: 2, candidateFullName: 'Jane Smith', jobTitle: 'Product Manager' },
];

const MOCK_INTERVIEWERS = [
  { id: 17, name: 'Alice Williams' },
  { id: 102, name: 'Bob Johnson' },
];

function ScheduleInterviewForm({ onScheduleSuccess }) {
  const [formData, setFormData] = useState({
    applicationId: '',
    interviewerId: '',
    interviewDate: '',
    interviewType: 'VIDEO_CALL',
    interviewLocation: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const {user, auth} = useAuth();
  const token = localStorage.getItem('token');
	const employerId = user?.employerProfile?.id;
  const [applications, setApplications] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
	
  // 🔹 Load applications & interviewers from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!employerId || !token) return;

        // Fetch applications for employer
        const appsResponse = await fetch(
          `http://localhost:8080/api/employers/${employerId}/applications`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!appsResponse.ok) throw new Error("Failed to load applications");
        const appsData = await appsResponse.json();
        setApplications(appsData);
		console.log("The applications:" + JSON.stringify(appsData));
        // Fetch interviewers (assuming backend endpoint exists)
        const interviewersResponse = await fetch(
          `http://localhost:8080/api/users?role=INTERVIEWER`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!interviewersResponse.ok) throw new Error("Failed to load interviewers");
        const interviewersData = await interviewersResponse.json();
        setInterviewers(interviewersData);
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
        setError(err.message);
      }
    };

    fetchData();
  }, [employerId, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    // In a real app, employerId would be passed from a parent component
    const MOCK_EMPLOYER_ID = 1; 
	console.log("The JSON.stringify(formData) is:" + JSON.stringify(formData));

    try {
      const response = await fetch(`http://localhost:8080/api/employers/${MOCK_EMPLOYER_ID}/interviews`, {
        method: 'POST',
        headers: {'Authorization': `Bearer ${token}`,
		'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to schedule interview');
      }

      const newInterview = await response.json();
      onScheduleSuccess(newInterview);
      setFormData({
        applicationId: '',
        interviewerId: '',
        interviewDate: '',
        interviewType: 'VIDEO_CALL',
        interviewLocation: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="schedule-form-container">
      <h2>Schedule a New Interview</h2>
      {error && <p className="error-message">{error}</p>}
      
      <form onSubmit={handleSubmit}>
        <label>Application:
          <select name="applicationId" value={formData.applicationId} onChange={handleChange} required>
            <option value="">Select Application</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.candidateFullName} - {app.jobTitle}
              </option>
            ))}
          </select>
        </label>
        
        <label>Interviewer:
          <select name="interviewerId" value={formData.interviewerId} onChange={handleChange} required>
            <option value="">Select Interviewer</option>
            {MOCK_INTERVIEWERS.map((interviewer) => (
              <option key={interviewer.id} value={interviewer.id}>
                {interviewer.name}
              </option>
            ))}
          </select>
        </label>
        
        <label>Date & Time:
          <input type="datetime-local" name="interviewDate" value={formData.interviewDate} onChange={handleChange} required />
        </label>
        
        <label>Type:
          <select name="interviewType" value={formData.interviewType} onChange={handleChange} required>
            <option value="VIDEO_CALL">Video Call</option>
            <option value="PHONE">Phone Call</option>
            <option value="IN_PERSON">In Person</option>
          </select>
        </label>
        
        <label>Location / URL:
          <input type="text" name="interviewLocation" value={formData.interviewLocation} onChange={handleChange} placeholder="e.g., Google Meet URL or Address" required />
        </label>
        
        <button type="submit" disabled={loading}>
          {loading ? 'Scheduling...' : 'Schedule Interview'}
        </button>
      </form>
    </div>
  );
}

export default ScheduleInterviewForm;
