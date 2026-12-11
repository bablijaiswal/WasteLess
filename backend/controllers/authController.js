import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

export const signup = async (req, res) => {
	const {
		fullName,
		email,
		phoneNumber,
		password,
		confirmPassword,
		organizationName,
		location,
		role,
	} = req.body;

	if (!fullName || !email || !phoneNumber || !password || !confirmPassword || !location) {
		res.status(400);
		throw new Error('Please provide all required signup fields.');
	}

	if (password !== confirmPassword) {
		res.status(400);
		throw new Error('Password and confirm password must match.');
	}

	if (password.length < 6) {
		res.status(400);
		throw new Error('Password must be at least 6 characters long.');
	}

	const normalizedEmail = email.toLowerCase().trim();
	const existingUser = await User.findOne({ email: normalizedEmail });
	if (existingUser) {
		res.status(409);
		throw new Error('An account with this email already exists.');
	}

	const salt = await bcrypt.genSalt(10);
	const hashedPassword = await bcrypt.hash(password, salt);

	const user = await User.create({
		fullName: fullName.trim(),
		email: normalizedEmail,
		phoneNumber: phoneNumber.trim(),
		password: hashedPassword,
		organizationName: organizationName?.trim() || '',
		location: location.trim(),
		role: role === 'receiver' ? 'receiver' : 'donor',
	});

	res.status(201).json({
		message: 'Signup successful. Please login to continue.',
		user: {
			id: user._id,
			fullName: user.fullName,
			email: user.email,
			phoneNumber: user.phoneNumber,
			organizationName: user.organizationName,
			location: user.location,
			role: user.role,
			verified: user.verified,
		},
	});
};

export const login = async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password) {
		res.status(400);
		throw new Error('Email and password are required.');
	}

	const normalizedEmail = email.toLowerCase().trim();
	const user = await User.findOne({ email: normalizedEmail });

	if (!user) {
		res.status(401);
		throw new Error('Invalid email or password.');
	}

	const isMatch = await bcrypt.compare(password, user.password);
	if (!isMatch) {
		res.status(401);
		throw new Error('Invalid email or password.');
	}

	const token = generateToken(user._id);

	res.status(200).json({
		token,
		user: {
			id: user._id,
			fullName: user.fullName,
			email: user.email,
			phoneNumber: user.phoneNumber,
			organizationName: user.organizationName,
			location: user.location,
			role: user.role,
			verified: user.verified,
		},
	});
};
