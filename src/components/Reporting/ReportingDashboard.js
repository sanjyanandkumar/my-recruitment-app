// src/components/Reporting/ReportingDashboard.js
import React, { useState, useEffect } from 'react';
import './ReportingDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';

const ACTION_TYPES = [
    'USER_LOGIN', 'USER_LOGOUT', 'USER_CREATED', 'USER_UPDATED', 'USER_DELETED',
    'JOB_CREATED', 'JOB_UPDATED', 'JOB_DELETED',
    'APPLICATION_CREATED', 'APPLICATION_UPDATED', 'APPLICATION_DELETED',
    'INTERVIEW_SCHEDULED', 'INTERVIEW_UPDATED', 'INTERVIEW_CANCELED',
    'CONFIG_UPDATED'
];

const ENTITY_TYPES = [
    'USER', 'JOB_POSTING', 'APPLICATION', 'CANDIDATE', 'EMPLOYER', 'INTERVIEW', 'SYSTEM_CONFIGURATION'
];

function ReportingDashboard() {
  // State for Audit Logs
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditFilters, setAuditFilters] = useState({
      userId: '', actionType: '', entityType: '',
  });
  const [pagination, setPagination] = useState({ page: 0, size: 10, totalPages: 0 });

  // State for Summary Report
  const [summaryReport, setSummaryReport] = useState([]);
  const [summaryFilters, setSummaryFilters] = useState({
      startDate: '2025-01-01T00:00:00', // Example default date
      endDate: new Date().toISOString().slice(0, 19),
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch detailed audit logs
  const fetchAuditLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const { userId, actionType, entityType } = auditFilters;
      const { page, size } = pagination;
      const query = new URLSearchParams({ page, size });
      if (userId) query.append('userId', userId);
      if (actionType) query.append('actionType', actionType);
      if (entityType) query.append('entityType', entityType);

      const response = await fetch(`${API_BASE_URL}/audit?${query.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch audit logs.');
      
      const data = await response.json();
      setAuditLogs(data.content);
      setPagination(prev => ({ ...prev, totalPages: data.totalPages }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch summary report
  const fetchSummaryReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const { startDate, endDate } = summaryFilters;
      if (!startDate || !endDate) return;

      const query = new URLSearchParams({ startDate, endDate });
      const response = await fetch(`${API_BASE_URL}/reports/activity-summary?${query.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch summary report.');
      
      const data = await response.json();
      setSummaryReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [auditFilters, pagination.page]);

  useEffect(() => {
    fetchSummaryReport();
  }, [summaryFilters]);

  const handleAuditFilterChange = (e) => {
    const { name, value } = e.target;
    setAuditFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleAuditFilterSubmit = (e) => {
      e.preventDefault();
      setPagination(prev => ({ ...prev, page: 0 })); // Reset to first page
      fetchAuditLogs();
  };

  const handleSummaryFilterChange = (e) => {
    const { name, value } = e.target;
    setSummaryFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSummaryFilterSubmit = (e) => {
    e.preventDefault();
    fetchSummaryReport();
  };

  const renderAuditTable = () => (
    <div className="audit-logs-section">
      <h3>Detailed Audit Logs</h3>
      <form className="audit-filter-form" onSubmit={handleAuditFilterSubmit}>
        <input 
            type="number" 
            name="userId" 
            placeholder="User ID" 
            value={auditFilters.userId} 
            onChange={handleAuditFilterChange}
        />
        <select name="actionType" value={auditFilters.actionType} onChange={handleAuditFilterChange}>
          <option value="">All Actions</option>
          {ACTION_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
        <select name="entityType" value={auditFilters.entityType} onChange={handleAuditFilterChange}>
          <option value="">All Entities</option>
          {ENTITY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
        <button type="submit">Filter</button>
      </form>
      
      <div className="table-responsive">
          <table className="audit-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Timestamp</th>
                <th>User ID</th>
                <th>Action Type</th>
                <th>Entity Type</th>
                <th>Entity ID</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.length > 0 ? auditLogs.map(log => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                  <td>{log.userId}</td>
                  <td>{log.actionType}</td>
                  <td>{log.entityType}</td>
                  <td>{log.entityId || 'N/A'}</td>
                  <td className="log-details">{log.details || 'N/A'}</td>
                </tr>
              )) : <tr><td colSpan="7" className="no-data">No logs found.</td></tr>}
            </tbody>
          </table>
      </div>
      
      <div className="pagination-controls">
        <button onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))} disabled={pagination.page === 0}>Previous</button>
        <span>Page {pagination.page + 1} of {pagination.totalPages}</span>
        <button onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))} disabled={pagination.page + 1 >= pagination.totalPages}>Next</button>
      </div>
    </div>
  );

  return (
    <div className="reporting-dashboard">
      <h1>Reporting & Audit Trails</h1>
      <p className="security-note">
        **Note:** This dashboard is for administrative use only and should be securely protected.
      </p>

      {error && <p className="status-message error">{error}</p>}
      {loading && <p className="status-message">Loading data...</p>}

      <div className="summary-section">
        <h2>Activity Summary Report</h2>
        <form className="summary-filter-form" onSubmit={handleSummaryFilterSubmit}>
          <label>
            Start Date:
            <input 
              type="datetime-local" 
              name="startDate" 
              value={summaryFilters.startDate}
              onChange={handleSummaryFilterChange}
            />
          </label>
          <label>
            End Date:
            <input 
              type="datetime-local" 
              name="endDate" 
              value={summaryFilters.endDate}
              onChange={handleSummaryFilterChange}
            />
          </label>
          <button type="submit">Generate Report</button>
        </form>

        <div className="summary-report-cards">
            {summaryReport.length > 0 ? summaryReport.map(item => (
                <div key={item.actionType} className="summary-card">
                    <h4>{item.actionType.replace(/_/g, ' ')}</h4>
                    <p className="summary-count">{item.count}</p>
                </div>
            )) : <p className="no-data">No summary data available for this period.</p>}
        </div>
      </div>

      <hr />

      {!loading && renderAuditTable()}
    </div>
  );
}

export default ReportingDashboard;
