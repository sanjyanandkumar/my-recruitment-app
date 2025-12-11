import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    // The `user` state now depends on the `authToken`
    const [user, setUser] = useState(null);
    // Initialize authToken from localStorage
    const [authToken, setAuthToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    // This effect now runs whenever the authToken state changes
    useEffect(() => {
        const fetchUserData = async () => {
            if (authToken) {
                try {
                    const response = await fetch('http://localhost:8080/api/auth/me', {
                        headers: { 'Authorization': `Bearer ${authToken}` }
                    });
                    if (response.ok) {
                        const userData = await response.json();
                        setUser(userData);
                        console.log("User data fetched successfully.");
                    } else {
                        // Token might be invalid, so we clear it
                        console.log("Token validation failed. Clearing token.");
                        setAuthToken(null);
                        localStorage.removeItem('token');
                        setUser(null);
                    }
                } catch (error) {
                    console.error('Failed to fetch user data', error);
                    setAuthToken(null);
                    localStorage.removeItem('token');
                    setUser(null);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        };

        fetchUserData();
    }, [authToken]); // <-- CRITICAL: The effect now depends on `authToken`

    const login = async (emailInput, passwordInput) => {
        setLoading(true);
        try {
			const email = typeof emailInput === 'string' ? emailInput : emailInput?.email;
			const password = typeof passwordInput === 'string' ? passwordInput : passwordInput?.password;
			console.log("🚀 Login request:", { email, password });
			const requestBody = JSON.stringify({ email, password });
			console.log("The request body is value:" + requestBody);
            const response = await fetch('http://localhost:8080/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('token', data.token); // Store the new token
				console.log("Saved token to localStorage************************");
                setAuthToken(data.token); // Update the token state, which triggers the useEffect
                return true;
            } else {
				console.log("The response not saving *************");
                setLoading(false);
                return false;
            }
        } catch (error) {
            console.error('Login failed:', error);
            setLoading(false);
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setAuthToken(null); // This will clear the token and trigger the useEffect
        setUser(null);
    };

    const auth = { user, token: authToken, login, logout, loading, setUser };
    return (
        <AuthContext.Provider value={auth}>
            {children}
        </AuthContext.Provider>
    );
};