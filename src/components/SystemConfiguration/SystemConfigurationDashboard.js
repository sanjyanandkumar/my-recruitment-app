// src/components/SystemConfiguration/SystemConfigurationDashboard.js
import React, { useState, useEffect } from 'react';
import './SystemConfigurationDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';
// Map the backend enum to an array for the dropdown
const CONFIG_KEYS = [
  "MAX_APPLICATIONS_PER_JOB",
  "AUTO_CLOSE_JOBS_AFTER_DAYS",
  "EMAIL_NOTIFICATIONS_ENABLED",
  "SMS_NOTIFICATIONS_ENABLED",
  "THIRD_PARTY_INTEGRATIONS_ENABLED"
];

function SystemConfigurationDashboard() {
  const [configurations, setConfigurations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  
  const [newConfig, setNewConfig] = useState({
      configKey: '',
      configValue: ''
  });

  const fetchConfigurations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/config`);
      if (!response.ok) throw new Error('Failed to fetch configurations.');
      const data = await response.json();
      setConfigurations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigurations();
  }, []);

  const handleEditClick = (config) => {
    setEditingId(config.configKey);
    setEditValue(config.configValue);
  };

  const handleSaveClick = async (configKey) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/config/${configKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ configKey, configValue: editValue }),
      });
      if (!response.ok) throw new Error('Failed to save configuration.');
      
      await fetchConfigurations();
      setEditingId(null);
      setEditValue('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError(null);
      try {
          const response = await fetch(`${API_BASE_URL}/config/${newConfig.configKey}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newConfig),
          });
          if (!response.ok) throw new Error('Failed to add new configuration.');
          
          await fetchConfigurations();
          setNewConfig({ configKey: '', configValue: '' });
      } catch (err) {
          setError(err.message);
      } finally {
          setLoading(false);
      }
  };

  const handleDeleteClick = async (configKey) => {
    if (!window.confirm(`Are you sure you want to delete the configuration for "${configKey}"?`)) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/config/${configKey}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete configuration.');
      
      await fetchConfigurations();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="system-config-dashboard">
      <h1>System Configuration</h1>
      <p className="security-note">
        **Note:** This page should be restricted to administrative users only in a production environment.
      </p>

      {loading && <p className="status-message">Loading configurations...</p>}
      {error && <p className="status-message error">{error}</p>}
      
      <div className="add-config-container">
          <h2>Add New Configuration</h2>
          <form onSubmit={handleAddSubmit}>
              <select 
                name="configKey" 
                value={newConfig.configKey} 
                onChange={(e) => setNewConfig({...newConfig, configKey: e.target.value})}
                required
              >
                  <option value="">Select a key</option>
                  {CONFIG_KEYS.map(key => (
                      <option key={key} value={key}>{key}</option>
                  ))}
              </select>
              <input
                type="text"
                placeholder="Enter value"
                value={newConfig.configValue}
                onChange={(e) => setNewConfig({...newConfig, configValue: e.target.value})}
                required
              />
              <button type="submit" disabled={loading}>Add Setting</button>
          </form>
      </div>
      
      <hr />
      
      <h2>Existing Configurations</h2>
      <table className="config-table">
        <thead>
          <tr>
            <th>Configuration Key</th>
            <th>Configuration Value</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {configurations.length > 0 ? (
            configurations.map((config) => (
              <tr key={config.configKey}>
                <td>{config.configKey}</td>
                <td>
                  {editingId === config.configKey ? (
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                    />
                  ) : (
                    <span>{config.configValue}</span>
                  )}
                </td>
                <td className="actions-cell">
                  {editingId === config.configKey ? (
                    <>
                      <button onClick={() => handleSaveClick(config.configKey)} className="save-btn">Save</button>
                      <button onClick={() => setEditingId(null)} className="cancel-btn">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEditClick(config)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDeleteClick(config.configKey)} className="delete-btn">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" className="no-data">No configurations found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default SystemConfigurationDashboard;
