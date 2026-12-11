import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
	{
		fullName: {
			type: String,
			required: true,
			trim: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		phoneNumber: {
			type: String,
			required: true,
			trim: true,
		},
		password: {
			type: String,
			required: true,
		},
		organizationName: {
			type: String,
			trim: true,
			default: '',
		},
		location: {
			type: String,
			required: true,
			trim: true,
		},
		role: {
			type: String,
			default: 'donor',
			enum: ['donor', 'receiver', 'admin'],
		},
		verified: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	},
);

const User = mongoose.model('User', userSchema);

export default User;
