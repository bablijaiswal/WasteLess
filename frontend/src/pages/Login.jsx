import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
	const { login, loading } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const redirectTo = location.state?.from || '/';

	const [formData, setFormData] = useState({
		email: '',
		password: '',
	});
	const [error, setError] = useState('');

	const handleChange = (event) => {
		const { name, value } = event.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError('');

		try {
			await login(formData);
			navigate(redirectTo, { replace: true });
		} catch (submitError) {
			setError(submitError.message || 'Login failed. Please try again.');
		}
	};

	return (
		<section className="section container auth-wrap">
			<form className="auth-card" onSubmit={handleSubmit}>
				<h1>Welcome Back</h1>
				<p>Log in to donate or request food.</p>

				<label>
					Email
					<input
						type="email"
						name="email"
						value={formData.email}
						onChange={handleChange}
						required
						placeholder="you@example.com"
					/>
				</label>

				<label>
					Password
					<input
						type="password"
						name="password"
						value={formData.password}
						onChange={handleChange}
						required
						placeholder="Enter password"
					/>
				</label>

				{error ? <p className="form-error">{error}</p> : null}

				<button type="submit" className="btn btn-primary" disabled={loading}>
					{loading ? 'Logging in...' : 'Login'}
				</button>

				<p className="auth-note">
					New donor? <Link to="/signup">Create account</Link>
				</p>
			</form>
		</section>
	);
}

export default Login;
