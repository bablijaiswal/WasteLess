import mongoose from 'mongoose';

const foodRequestSchema = new mongoose.Schema(
	{
		requesterName: {
			type: String,
			required: true,
			trim: true,
		},
		requesterPhone: {
			type: String,
			required: true,
			trim: true,
		},
		requesterEmail: {
			type: String,
			trim: true,
			lowercase: true,
			default: '',
		},
		requestedQuantity: {
			type: Number,
			required: true,
			min: 1,
		},
		message: {
			type: String,
			trim: true,
			default: '',
		},
		requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
		donation: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Donation',
			required: true,
		},
		status: {
			type: String,
			enum: ['Pending', 'Accepted', 'Rejected', 'Completed'],
			default: 'Pending',
		},
	},
	{
		timestamps: true,
	},
);

foodRequestSchema.index({ donation: 1, createdAt: -1 });

const FoodRequest = mongoose.model('FoodRequest', foodRequestSchema);

export default FoodRequest;
