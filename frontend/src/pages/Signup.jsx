import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Signup() {
	const navigate = useNavigate();
	const { signup, loading } = useAuth();

	const [formData, setFormData] = useState({
		fullName: '',
		email: '',
		phoneNumber: '',
		password: '',
		confirmPassword: '',
		organizationName: '',
		location: '',
		role: 'donor',
	});
	const [error, setError] = useState('');

	const handleChange = (event) => {
		const { name, value } = event.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError('');

		if (formData.password !== formData.confirmPassword) {
			setError('Passwords do not match.');
			return;
		}

		try {
			await signup(formData);
			navigate('/login');
		} catch (submitError) {
			setError(submitError.message || 'Signup failed. Please try again.');
		}
	};

	return (
		<section className="section container auth-wrap">
			<form className="auth-card" onSubmit={handleSubmit}>
				<h1>Create your account</h1>
				<p>Join WasteLess as a food donor or a receiving organisation.</p>

				<label>
 I want to
 <select name="role" value={formData.role} onChange={handleChange}>
 <option value="donor">Donate food</option>
 <option value="receiver">Receive food (NGO, shelter, community kitchen)</option>
 </select>
 </label>
 <div className="form-grid">
					<label>
						Full Name
						<input
							type="text"
							name="fullName"
							value={formData.fullName}
							onChange={handleChange}
							required
						/>
					</label>

					<label>
						Email
						<input
							type="email"
							name="email"
							value={formData.email}
							onChange={handleChange}
							required
						/>
					</label>

					<label>
						Phone Number
						<input
							type="tel"
							name="phoneNumber"
							value={formData.phoneNumber}
							onChange={handleChange}
							required
						/>
					</label>

					<label>
						Organization / Restaurant Name (optional)
						<input
							type="text"
							name="organizationName"
							value={formData.organizationName}
							onChange={handleChange}
						/>
					</label>

					<label>
						Location
						<input
							type="text"
							name="location"
							value={formData.location}
							onChange={handleChange}
							required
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
						/>
					</label>

					<label>
						Confirm Password
						<input
							type="password"
							name="confirmPassword"
							value={formData.confirmPassword}
							onChange={handleChange}
							required
						/>
					</label>
				</div>

				{error ? <p className="form-error">{error}</p> : null}

				<button type="submit" className="btn btn-primary" disabled={loading}>
					{loading ? 'Creating Account...' : 'Sign Up'}
				</button>

				<p className="auth-note">
					Already have an account? <Link to="/login">Login</Link>
				</p>
			</form>
		</section>
	);
}

export default Signup;
