import api from './api';

function mapAuthError(error) {
	if (error?.response?.data?.message) {
		return error.response.data.message;
	}
	if (error?.code === 'ECONNABORTED') {
		return 'Request timed out. Please try again.';
	}
	return 'Unable to reach server. Please check backend connection and try again.';
}

export async function signupDonor(payload) {
	try {
		const { data } = await api.post('/auth/signup', payload);
		return data;
	} catch (error) {
		throw new Error(mapAuthError(error), { cause: error });
	}
}

export async function loginDonor(payload) {
	try {
		const { data } = await api.post('/auth/login', payload);
		return data;
	} catch (error) {
		throw new Error(mapAuthError(error), { cause: error });
	}
}
