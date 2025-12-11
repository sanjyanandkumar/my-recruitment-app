// src/App.js
import React, { useContext } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header/Header';
import AuthForm from './components/AuthForm/AuthForm';
import UserProfile from './components/UserProfile/UserProfile';
import JobSearchPage from './components/JobSearchPage/JobSearchPage'; // Import the new page
import EmployerDashboard from './components/EmployerDashboard/EmployerDashboard'; // Import the new dashboard page
import CandidateApplicationPage from './components/CandidateApplicationPage/CandidateApplicationPage';
import MessagingDashboard from './components/MessagingDashboard/MessagingDashboard';
import ApplicantManagementDashboard from './components/ApplicantManagement/ApplicantManagementDashboard';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import InterviewManagementDashboard from './components/InterviewManagement/InterviewManagementDashboard';
import PersonalizationDashboard from './components/Personalization/PersonalizationDashboard';
import UserManagementDashboard from './components/UserManagement/UserManagementDashboard';
import SystemConfigurationDashboard from './components/SystemConfiguration/SystemConfigurationDashboard';
import ReportingDashboard from './components/Reporting/ReportingDashboard';
import CandidateDashboard from './components/CandidateDashboard/CandidateDashboard';

function App() {
  // Access the global state and functions from the AuthContext
  const { user, login, logout, setUser } = useAuth();

  return (	
    <div className="App">
        <Header /> 
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={user ? <Navigate to="/" /> : <AuthForm onAuthSuccess={login} />} />
            <Route path="/register" element={user ? <Navigate to="/" /> : <AuthForm isLogin={false} />} />
            <Route path="/jobs" element={<JobSearchPage />} />
            <Route path="/" element={<JobSearchPage />} />
			<Route path="/candidates" element={<CandidateDashboard />} />
			<Route path="/applications" element={<CandidateApplicationPage />} />
            {/* Protected Routes - only accessible when logged in */}
            <Route path="/profile" element={user ? <UserProfile user={user} onLogout={logout} onProfileUpdate={setUser}/> : <Navigate to="/login" />} />
            <Route path="/employer-dashboard" element={user ? <EmployerDashboard /> : <Navigate to="/login" />} />
            <Route path="/interviews" element={user ? <InterviewManagementDashboard /> : <Navigate to="/login" />} />
            <Route path="/analytics" element={user ? <AnalyticsDashboard /> : <Navigate to="/login" />} />
            {/* Add more routes for all your components */}
            
            {/* Fallback route for 404 Not Found */}
            <Route path="*" element={<h1>404: Page Not Found</h1>} />
          </Routes>
        </main>
	</div>
  );
}

export default App;
