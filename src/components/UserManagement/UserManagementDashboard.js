// src/components/UserManagement/UserManagementDashboard.js
import React, { useState } from 'react';
import RegistrationForm from './RegistrationForm';
import UserDetails from './UserDetails';
import './UserManagementDashboard.css';

function UserManagementDashboard() {
  const [searchUserId, setSearchUserId] = useState('');
  const [fetchedUserId, setFetchedUserId] = useState(null);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchUserId) {
      setFetchedUserId(searchUserId);
    }
  };

  return (
    <div className="user-management-dashboard">
      <h1>User Management</h1>
      
      <div className="dashboard-grid">
        <div className="grid-item registration-panel">
          <RegistrationForm />
        </div>
        
        <div className="grid-item profile-panel">
          <div className="search-container">
            <h3>Find & Edit Profile</h3>
            <form onSubmit={handleSearchSubmit}>
              <input
                type="number"
                placeholder="Enter User ID"
                value={searchUserId}
                onChange={(e) => setSearchUserId(e.target.value)}
                required
              />
              <button type="submit">Search</button>
            </form>
          </div>
          <UserDetails userId={fetchedUserId} />
        </div>
      </div>
    </div>
  );
}

export default UserManagementDashboard;
