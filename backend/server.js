import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import { protect, allow } from './middleware/authMiddleware.js';
import { me, updateMe, stats, users, verify, myRequests, confirm } from './controllers/extraController.js';
import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import connectDB from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import donationRoutes from './routes/donationRoutes.js';
import requestRoutes from './routes/requestRoutes.js';

// Some ISP DNS servers cannot resolve Atlas mongodb+srv records
if (process.env.MONGO_URI?.startsWith('mongodb+srv')) dns.setServers(['8.8.8.8', '1.1.1.1']);

const app = express();

app.use(
	cors({
		origin: [process.env.CLIENT_URL, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/].filter(Boolean),
		credentials: true,
	}),
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
	res.status(200).json({ message: 'WasteLess backend is running.' });
});

app.use('/api', (req, res, next) =>
	mongoose.connection.readyState === 1 ? next() : res.status(503).json({ message: 'Database is not connected. Check the backend terminal.' }));
app.get('/api/me', protect, me);
app.put('/api/me', protect, updateMe);
app.get('/api/stats', stats);
app.get('/api/admin/users', protect, allow('admin'), users);
app.put('/api/admin/users/:id/verify', protect, allow('admin'), verify);
app.get('/api/mine', protect, allow('receiver'), myRequests);
app.put('/api/mine/:id/confirm', protect, allow('receiver'), confirm);

app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/requests', requestRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
	try {
		await connectDB();
		app.listen(PORT, () => {
			console.log(`Server running on port ${PORT}`);
		});
	} catch (error) {
		console.error(`Server failed to start: ${error.message}`);
		process.exit(1);
	}
};

startServer();
