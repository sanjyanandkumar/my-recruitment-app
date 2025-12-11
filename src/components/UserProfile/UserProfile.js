// src/components/UserProfile/UserProfile.js
import React, { useState, useEffect } from 'react';
import './UserProfile.css';

function UserProfile({ user, onLogout, onProfileUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Reset form data if user prop changes
    setFormData(user);
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
	const token = localStorage.getItem('token');
	// Step 2: Make sure a token exists
	if (!token) {
		console.error('No token found in localStorage.');
		return;
	}
    try {
      const endpoint = user.userType === 'CANDIDATE' ? 'candidate' : 'employer';
      const response = await fetch(`http://localhost:8080/api/users/${user.id}/profile/${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile.');
      }
      
      const updatedUser = await response.json();
      onProfileUpdate(updatedUser); // Update parent state with new data
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderProfileFields = () => {
    if (user.userType === 'CANDIDATE') {
      return (
        <>
          <label>First Name:
            <input type="text" name="firstName" value={formData.firstName || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Last Name:
            <input type="text" name="lastName" value={formData.lastName || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Phone Number:
            <input type="text" name="phoneNumber" value={formData.phoneNumber || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>LinkedIn Profile:
            <input type="text" name="linkedinProfileUrl" value={formData.linkedinProfileUrl || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Resume URL:
            <input type="text" name="resumeUrl" value={formData.resumeUrl || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Summary:
            <textarea name="summary" value={formData.summary || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Desired Salary Range:
            <div className="salary-inputs">
              <input type="number" name="desiredSalaryMin" value={formData.desiredSalaryMin || ''} onChange={handleChange} readOnly={!isEditing} placeholder="Min" />
              <span>-</span>
              <input type="number" name="desiredSalaryMax" value={formData.desiredSalaryMax || ''} onChange={handleChange} readOnly={!isEditing} placeholder="Max" />
            </div>
          </label>
        </>
      );
    } else if (user.userType === 'EMPLOYER') {
      return (
        <>
          <label>First Name:
            <input type="text" name="firstName" value={formData.firstName || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Last Name:
            <input type="text" name="lastName" value={formData.lastName || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Phone Number:
            <input type="text" name="phoneNumber" value={formData.phoneNumber || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Company Name:
            <input type="text" name="companyName" value={formData.companyName || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Company Website:
            <input type="text" name="companyWebsite" value={formData.companyWebsite || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Company Description:
            <textarea name="companyDescription" value={formData.companyDescription || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
        </>
      );
    } else if (user.userType === 'INTERVIEWER') {
      return (
        <>
          <label>Company Name:
            <input type="text" name="companyName" value={formData.companyName || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Company Website:
            <input type="text" name="companyWebsite" value={formData.companyWebsite || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
          <label>Company Description:
            <textarea name="companyDescription" value={formData.companyDescription || ''} onChange={handleChange} readOnly={!isEditing} />
          </label>
        </>
      );
    }
    return null;
  };

  return (
    <div className="user-profile-container">
      <h2>Your Profile ({user.userType})</h2>
      {error && <p className="error-message">{error}</p>}
      
      <form className="profile-form">
        <label>Email:
          <input type="email" value={user.email} readOnly />
        </label>
        {renderProfileFields()}
      </form>
      
      <div className="profile-actions">
        {isEditing ? (
          <>
            <button onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
            <button className="cancel-button" onClick={() => setIsEditing(false)}>Cancel</button>
          </>
        ) : (
          <button onClick={() => setIsEditing(true)}>Edit Profile</button>
        )}
        <button className="logout-button" onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}

export default UserProfile;
