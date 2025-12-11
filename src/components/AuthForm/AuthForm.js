// src/components/AuthForm/AuthForm.js
import React, { useState } from 'react';
import './AuthForm.css';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
const initialRegisterState = {
  email: '',
  password: '',
  role: 'CANDIDATE',
  firstName: '',
  lastName: '',
  companyName: '',
};

const AuthForm = ({ onAuthSuccess }) => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
  const [isLoginView, setIsLoginView] = useState(true);
  const [formData, setFormData] = useState(initialRegisterState);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const apiData = { ...formData };
    // Remove unnecessary fields based on role
    if (apiData.role === 'CANDIDATE') {
      delete apiData.companyName;
    } else {
      delete apiData.firstName;
      delete apiData.lastName;
    }

    try {
		console.log("The url is:" + API_BASE_URL + '/auth/register');
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to register');
      }

		// Correctly await the JSON promise to get the JavaScript object
		const responseObject = await response.json();
		
		// Now, access the 'message' property from the object
		const successMessage = responseObject.message; 
		
		console.log(successMessage);
	    navigate('/login'); 
 } catch (err) {
	  console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
	// A quick check to make sure the environment variable is loaded
	if (!API_BASE_URL) {
		setError('API_BASE_URL is not defined. Check your .env file.');
		return;
	}

    try {
	console.log('Sending JSON:', loginData); // <-- Add this
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Invalid credentials');
      }

		console.log("Extracting token");
		// Get the token from the response body
		const data = await response.json();
		const { token, userId, email, firstName, lastName, userType, profileId } = data;
		// Now you have the dynamic userId
		console.log("The response data is:", data);
		console.log("The dynamic userId is:", userId);
      const userDataResponse = await fetch(`${API_BASE_URL}/users/${userId}/profile`, {
		  headers: {
			'Authorization': `Bearer ${token}`
		  }
		});

        if (!userDataResponse.ok) {
            // Do not try to parse JSON. Just handle the error.
            console.error(`Failed to fetch profile: ${userDataResponse.statusText}`);
            throw new Error('Profile not found for this user.');
        }
      const userData = await userDataResponse.json();
	  console.log("The userdata:" + userData.email + ", password:" + loginData.password);
		// Store the token in localStorage
		localStorage.setItem('token', userData.token); 
		// Call the success handler if it exists
		if (onAuthSuccess) {
			onAuthSuccess(loginData.email, loginData.password);  // ✅ Pass only strings
		}
		// Navigate to the dashboard or home page
		navigate('/candidates'); 
    } catch (err) {
	  console.log("Caught error" + err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-container">
      <h2>{isLoginView ? 'Login' : 'Register'}</h2>
      {error && <p className="error-message">{error}</p>}
      
      <form onSubmit={isLoginView ? handleLoginSubmit : handleRegisterSubmit}>
        <label>Email:
          <input type="email" name="email" value={isLoginView ? loginData.email : formData.email} onChange={isLoginView ? handleLoginChange : handleRegisterChange} required />
        </label>
        <label>Password:
          <input type="password" name="password" value={isLoginView ? loginData.password : formData.password} onChange={isLoginView ? handleLoginChange : handleRegisterChange} required />
        </label>

        {!isLoginView && (
          <>
            <label>I am a:
              <select name="role" value={formData.role} onChange={handleRegisterChange}>
                <option value="CANDIDATE">Candidate</option>
                <option value="EMPLOYER">Employer</option>
                <option value="INTERVIEWER">Interviewer</option>
              </select>
            </label>

            {(formData.role === 'CANDIDATE' || formData.role === 'INTERVIEWER') && (
              <>
                <label>First Name:
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleRegisterChange} required />
                </label>
                <label>Last Name:
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleRegisterChange} required />
                </label>
              </>
            )}

            {formData.role === 'EMPLOYER' && (
              <label>Company Name:
                <input type="text" name="companyName" value={formData.companyName} onChange={handleRegisterChange} required />
              </label>
            )}
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : (isLoginView ? 'Login' : 'Register')}
        </button>
      </form>

      <button className="toggle-view-button" onClick={() => setIsLoginView(!isLoginView)}>
        {isLoginView ? 'Need an account? Register' : 'Already have an account? Login'}
      </button>
    </div>
  );
}

export default AuthForm;
