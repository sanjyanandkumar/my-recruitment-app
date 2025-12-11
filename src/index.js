// src/index.js

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './index.css'; // Import global CSS styles
import App from './App'; // Import the main App component

// Get the root DOM element from index.html where the app will be mounted
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the main App component into the root
// <React.StrictMode> is a development-only feature that helps with
// finding potential problems in your code.
root.render(
  <React.StrictMode>
    <BrowserRouter>
		<AuthProvider>
			<App />
		</AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
