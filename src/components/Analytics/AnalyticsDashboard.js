// src/components/Analytics/AnalyticsDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import ApplicationTrends from './ApplicationTrends';
import JobPerformance from './JobPerformance';
import HiringFunnel from './HiringFunnel';
import TimeToHire from './TimeToHire';
import './AnalyticsDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';
// Hardcode employer ID for this example. In a real app, this would come from the auth context.
const MOCK_EMPLOYER_ID = 1;

function AnalyticsDashboard() {
  const [trends, setTrends] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [funnel, setFunnel] = useState(null);
  const [timeToHire, setTimeToHire] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // You can add state for date pickers here for a more interactive page
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2025-12-31');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const trendsResponse = await fetch(`${API_BASE_URL}/reports/employers/${MOCK_EMPLOYER_ID}/applications/trends?startDate=${startDate}&endDate=${endDate}`);
      const performanceResponse = await fetch(`${API_BASE_URL}/reports/employers/${MOCK_EMPLOYER_ID}/jobs/performance`);
      const funnelResponse = await fetch(`${API_BASE_URL}/reports/employers/${MOCK_EMPLOYER_ID}/hiring-funnel`);
      const timeToHireResponse = await fetch(`${API_BASE_URL}/reports/employers/${MOCK_EMPLOYER_ID}/time-to-hire`);

      if (!trendsResponse.ok || !performanceResponse.ok || !funnelResponse.ok || !timeToHireResponse.ok) {
        throw new Error('Failed to fetch one or more reports.');
      }
      
      const trendsData = await trendsResponse.json();
      const performanceData = await performanceResponse.json();
      const funnelData = await funnelResponse.json();
      const timeToHireData = await timeToHireResponse.json();

      setTrends(trendsData);
      setPerformance(performanceData);
      setFunnel(funnelData);
      setTimeToHire(timeToHireData);

    } catch (err) {
      console.error(err);
      setError('Could not load analytics data. Please check the API.');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <div className="loading-message">Loading analytics data...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="analytics-dashboard">
      <h1>Recruitment Analytics Dashboard</h1>
      
      <div className="dashboard-grid">
        <div className="grid-item full-width">
          <ApplicationTrends trends={trends} />
        </div>
        
        <div className="grid-item">
          <TimeToHire timeToHire={timeToHire} />
        </div>

        <div className="grid-item">
          <JobPerformance performance={performance} />
        </div>

        <div className="grid-item chart-item">
          <HiringFunnel funnel={funnel} />
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;
