// src/components/UserManagement/UserDetails.js
import React, { useState, useEffect } from 'react';
import { CandidateProfileForm, EmployerProfileForm } from './ProfileForms';

const API_BASE_URL = 'http://localhost:8080/api';

function UserDetails({ userId }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      setError(null);
      try {
        const userRes = await fetch(`${API_BASE_URL}/users/${userId}`);
        if (!userRes.ok) throw new Error('User not found.');
        const userData = await userRes.json();
        setUser(userData);

        let profileRes;
        if (userData.role === 'CANDIDATE') {
          profileRes = await fetch(`${API_BASE_URL}/users/${userId}/candidate-profile`);
        } else if (userData.role === 'EMPLOYER') {
          profileRes = await fetch(`${API_BASE_URL}/users/${userId}/employer-profile`);
        }

        if (profileRes && profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData);
        } else {
          setProfile(null);
        }
      } catch (err) {
        setError(err.message);
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserData();
    } else {
      setUser(null);
      setProfile(null);
    }
  }, [userId]);

  const handleProfileUpdate = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  if (!userId) return null;
  if (loading) return <p className="status-message">Loading user details...</p>;
  if (error) return <p className="status-message error">{error}</p>;
  if (!user) return null;

  return (
    <div className="user-profile-details">
      <h3>User Details</h3>
      <p><strong>ID:</strong> {user.id}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>

      {user.role === 'CANDIDATE' ? (
        <CandidateProfileForm userId={user.id} initialData={profile} onUpdate={handleProfileUpdate} />
      ) : (
        <EmployerProfileForm userId={user.id} initialData={profile} onUpdate={handleProfileUpdate} />
      )}
    </div>
  );
}

export default UserDetails;
