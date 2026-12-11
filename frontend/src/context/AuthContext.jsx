/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { loginDonor, signupDonor } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [user, setUser] = useState(() => {
		const raw = localStorage.getItem('wasteless_user');
		return raw ? JSON.parse(raw) : null;
	});
	const [token, setToken] = useState(() => localStorage.getItem('wasteless_token'));
	const [loading, setLoading] = useState(false);

	const isAuthenticated = Boolean(token && user);

	const login = async (payload) => {
		setLoading(true);
		try {
			const response = await loginDonor(payload);
			setUser(response.user);
			setToken(response.token);
			localStorage.setItem('wasteless_user', JSON.stringify(response.user));
			localStorage.setItem('wasteless_token', response.token);
			return response;
		} finally {
			setLoading(false);
		}
	};

	const signup = async (payload) => {
		setLoading(true);
		try {
			const response = await signupDonor(payload);
			return response;
		} finally {
			setLoading(false);
		}
	};

	const logout = () => {
		setUser(null);
		setToken(null);
		localStorage.removeItem('wasteless_user');
		localStorage.removeItem('wasteless_token');
	};

	const updateUser = useCallback((next) => {
		setUser(next);
		localStorage.setItem('wasteless_user', JSON.stringify(next));
	}, []);

	// Pick up changes such as admin verification without logging in again
	useEffect(() => {
		if (token) api.get('/me').then((r) => updateUser(r.data)).catch(() => {});
	}, [token, updateUser]);

	const value = useMemo(
		() => ({
			user,
			token,
			loading,
			isAuthenticated,
			login,
			signup,
			logout,
			updateUser,
		}),
		[user, token, loading, isAuthenticated, updateUser],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error('useAuth must be used within AuthProvider');
	}
	return context;
}
