// src/components/UserManagement/ProfileForms.js
import React, { useState } from 'react';

const API_BASE_URL = 'http://localhost:8080/api';

function CandidateProfileForm({ userId, initialData, onUpdate }) {
  const [formData, setFormData] = useState(initialData || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/candidate-profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error('Failed to update candidate profile.');
      const updatedProfile = await response.json();
      onUpdate(updatedProfile);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h4>Update Candidate Profile</h4>
      {error && <p className="error-message">{error}</p>}
      <label>
        First Name:
        <input type="text" name="firstName" value={formData.firstName || ''} onChange={handleChange} />
      </label>
      <label>
        Last Name:
        <input type="text" name="lastName" value={formData.lastName || ''} onChange={handleChange} />
      </label>
      <button type="submit" disabled={loading}>{loading ? 'Updating...' : 'Update Profile'}</button>
    </form>
  );
}

function EmployerProfileForm({ userId, initialData, onUpdate }) {
  const [formData, setFormData] = useState(initialData || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/employer-profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error('Failed to update employer profile.');
      const updatedProfile = await response.json();
      onUpdate(updatedProfile);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h4>Update Employer Profile</h4>
      {error && <p className="error-message">{error}</p>}
      <label>
        Company Name:
        <input type="text" name="companyName" value={formData.companyName || ''} onChange={handleChange} />
      </label>
      <label>
        Company Website:
        <input type="text" name="companyWebsite" value={formData.companyWebsite || ''} onChange={handleChange} />
      </label>
      <label>
        Contact Name:
        <input type="text" name="contactName" value={formData.contactName || ''} onChange={handleChange} />
      </label>
      <button type="submit" disabled={loading}>{loading ? 'Updating...' : 'Update Profile'}</button>
    </form>
  );
}

export { CandidateProfileForm, EmployerProfileForm };
