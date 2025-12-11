import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css'; // Assuming you have a CSS file for styling

const Header = () => {
  // Use useContext to get the user and logout function from the AuthContext
  const { user, logout } =  useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // Call the logout function from context
    navigate('/login'); // Redirect to the login page after logging out
  };

  return (
    <header className="header">
      <nav className="nav-menu">
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/jobs">Jobs</Link></li>
			{user?.userType === 'CANDIDATE' && (
			<>
			  {user && <li><Link to="/candidates">Candidates</Link></li>}
			  {user && <li><Link to="/applications">My Applications</Link></li>}
			</>
			)}
			{user?.userType === 'EMPLOYER' && (
			<>
			  {user && <li><Link to="/candidates">Candidates</Link></li>}
			  {user && <li><Link to="/post-job">Post a Job</Link></li>}
			  {user && <li><Link to="/employer-dashboard">Employer Dashboard</Link></li>}
			  {user && <li><Link to="/interviews">Interviews</Link></li>}
			</>
			)}
			<li><Link to="/profile">Profile</Link></li>
        </ul>
      </nav>
      <div className="auth-status">
        {user ? (
          <>
            <span className="welcome-message">Welcome, {user.firstName}!</span>
            <button onClick={handleLogout} className="logout-button">Log Out</button>
          </>
        ) : (
          <Link to="/login" className="login-link">Log In</Link>
        )}
      </div>
    </header>
  );
};

export default Header;