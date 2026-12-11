import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const allow = (...roles) => (req, res, next) => {
	if (roles.includes(req.user.role)) return next();
	res.status(403);
	next(new Error(`This action needs a ${roles.join(' or ')} account.`));
};

export const protect = async (req, res, next) => {
	try {
		const authHeader = req.headers.authorization || '';
		if (!authHeader.startsWith('Bearer ')) {
			res.status(401);
			throw new Error('Please log in to continue.');
		}

		const token = authHeader.split(' ')[1];
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		const user = await User.findById(decoded.id).select('-password');

		if (!user) {
			res.status(401);
			throw new Error('Invalid token. User not found.');
		}

		req.user = user;
		next();
	} catch (error) {
		if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
			res.status(401);
			return next(new Error('Token is invalid or expired.'));
		}
		next(error);
	}
};
