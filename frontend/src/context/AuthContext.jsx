import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for existing token on mount
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error("Failed to parse user from localStorage", error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            console.log("AuthContext: Attempting login...");
            const response = await authAPI.login({ email, password });
            console.log("AuthContext: Login response:", response.data);

            const { token, user } = response.data; // Adjust based on actual backend response structure

            if (!token) {
                console.error("AuthContext: No token received!");
                throw new Error("No token received from server");
            }

            localStorage.setItem('token', token);
            // If user is not returned, we might need to fetch it or decode token
            // For now, let's save what we have or a placeholder
            const userData = user || { email };
            localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);
            console.log("AuthContext: User set, returning success");
            return { success: true, user: userData };
        } catch (error) {
            console.error("Login failed", error);
            return {
                success: false,
                message: error.response?.data?.message || "Login failed"
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await authAPI.register(userData);
            // Depending on backend, might auto-login or require login
            // For now, assume it returns user/token or just success
            if (response.data.token) {
                const { token, user } = response.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                setUser(user);
            }
            return { success: true };
        } catch (error) {
            console.error("Registration failed", error);
            return {
                success: false,
                message: error.response?.data?.message || "Registration failed"
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
