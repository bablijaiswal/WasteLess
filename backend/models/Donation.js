import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
	{
		foodName: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		category: {
			type: String,
			required: true,
			trim: true,
		},
		quantity: {
			type: Number,
			required: true,
			min: 1,
		},
		unit: {
			type: String,
			required: true,
			trim: true,
			default: 'packets',
		},
		image: {
			type: String,
			trim: true,
			default: '',
		},
		preparationDate: {
			type: String,
			required: true,
			trim: true,
		},
		preparationTime: {
			type: String,
			required: true,
			trim: true,
		},
		storageConditions: {
			type: String,
			required: true,
			trim: true,
		},
		pickupLocation: {
			type: String,
			required: true,
			trim: true,
		},
		collectionDeadline: {
			type: Date,
			required: true,
		},
		donor: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		status: {
			type: String,
			enum: ['Available', 'Pending Pickup', 'Collected', 'Cancelled', 'Expired'],
			default: 'Available',
		},
	},
	{
		timestamps: true,
	},
);

donationSchema.index({ donor: 1, createdAt: -1 });
donationSchema.index({ status: 1, collectionDeadline: 1 });

const Donation = mongoose.model('Donation', donationSchema);

export default Donation;
