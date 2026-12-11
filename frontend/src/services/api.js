import axios from 'axios';

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
	timeout: 10000,
});

api.interceptors.request.use((config) => {
	const token = localStorage.getItem('wasteless_token');
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

// An expired or invalid token logs the user out
api.interceptors.response.use(undefined, (error) => {
	if (error.response?.status === 401 && !error.config.url.startsWith('/auth') && localStorage.getItem('wasteless_token')) {
		localStorage.removeItem('wasteless_token');
		localStorage.removeItem('wasteless_user');
		window.location.assign('/login');
	}
	return Promise.reject(error);
});

export default api;
