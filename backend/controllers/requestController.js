import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import FoodRequest from '../models/FoodRequest.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const mapRequest = (request) => ({
	id: request._id,
	requesterName: request.requesterName,
	requesterPhone: request.requesterPhone,
	requesterEmail: request.requesterEmail,
	requestedQuantity: request.requestedQuantity,
	message: request.message,
	status: request.status,
	donation: request.donation,
	createdAt: request.createdAt,
});

export const createFoodRequest = async (req, res) => {
	const {
		requesterName,
		requesterPhone,
		requesterEmail,
		requestedQuantity,
		message,
		donation: donationId,
	} = req.body;

	if (!req.user.verified) {
		res.status(403);
		throw new Error('Your organisation is awaiting admin verification.');
	}

	if (!requesterName || !requesterPhone || !requestedQuantity || !donationId) {
		res.status(400);
		throw new Error('Requester name, phone, quantity, and donation are required.');
	}

	if (!isValidObjectId(donationId)) {
		res.status(400);
		throw new Error('Invalid donation ID.');
	}

	const quantity = Number(requestedQuantity);
	if (!Number.isFinite(quantity) || quantity <= 0) {
		res.status(400);
		throw new Error('Requested quantity must be a positive number.');
	}

	const donation = await Donation.findById(donationId);
	if (!donation) {
		res.status(404);
		throw new Error('Donation not found.');
	}

	if (donation.collectionDeadline <= new Date() || ['Cancelled', 'Expired', 'Collected'].includes(donation.status)) {
		res.status(400);
		throw new Error('This donation is no longer available for requests.');
	}

	if (quantity > donation.quantity) {
		res.status(400);
		throw new Error('Requested quantity exceeds available donation quantity.');
	}

	const acceptedRequests = await FoodRequest.find({ donation: donation._id, status: { $in: ['Accepted', 'Completed'] } });
	const acceptedTotal = acceptedRequests.reduce((sum, item) => sum + item.requestedQuantity, 0);

	if (acceptedTotal + quantity > donation.quantity) {
		res.status(400);
		throw new Error('Requested quantity exceeds remaining available quantity.');
	}

	const request = await FoodRequest.create({
		requesterName: requesterName.trim(),
		requesterPhone: requesterPhone.trim(),
		requesterEmail: requesterEmail?.trim() || '',
		requestedQuantity: quantity,
		message: message?.trim() || '',
		donation: donation._id,
		requester: req.user._id,
		status: 'Pending',
	});

	res.status(201).json(mapRequest(request));
};

export const getRequestsForDonation = async (req, res) => {
	const { donationId } = req.params;

	if (!isValidObjectId(donationId)) {
		res.status(400);
		throw new Error('Invalid donation ID.');
	}

	const donation = await Donation.findById(donationId);
	if (!donation) {
		res.status(404);
		throw new Error('Donation not found.');
	}

	if (String(donation.donor) !== String(req.user._id)) {
		res.status(403);
		throw new Error('You can only view requests for your own donations.');
	}

	const requests = await FoodRequest.find({ donation: donationId }).sort({ createdAt: -1 });
	res.status(200).json(requests.map(mapRequest));
};

export const updateRequestStatus = async (req, res) => {
	const { id } = req.params;
	const { status } = req.body;

	if (!isValidObjectId(id)) {
		res.status(400);
		throw new Error('Invalid request ID.');
	}

	if (!['Accepted', 'Rejected'].includes(status)) {
		res.status(400);
		throw new Error('Status must be Accepted or Rejected.');
	}

	const request = await FoodRequest.findById(id);
	if (!request) {
		res.status(404);
		throw new Error('Food request not found.');
	}

	const donation = await Donation.findById(request.donation);
	if (!donation) {
		res.status(404);
		throw new Error('Donation not found for this request.');
	}

	if (String(donation.donor) !== String(req.user._id)) {
		res.status(403);
		throw new Error('You can only manage requests for your own donations.');
	}

	if (donation.collectionDeadline <= new Date() || ['Cancelled', 'Expired', 'Collected'].includes(donation.status)) {
		res.status(400);
		throw new Error('Cannot update requests for unavailable donation.');
	}

	if (status === 'Accepted') {
		const acceptedRequests = await FoodRequest.find({
			donation: donation._id,
			status: { $in: ['Accepted', 'Completed'] },
			_id: { $ne: request._id },
		});
		const acceptedTotal = acceptedRequests.reduce((sum, item) => sum + item.requestedQuantity, 0);
		if (acceptedTotal + request.requestedQuantity > donation.quantity) {
			res.status(400);
			throw new Error('Accepting this request exceeds available donation quantity.');
		}
	}

	request.status = status;
	await request.save();

	const acceptedTotalNow = (
		await FoodRequest.find({ donation: donation._id, status: { $in: ['Accepted', 'Completed'] } })
	).reduce((sum, item) => sum + item.requestedQuantity, 0);

	if (acceptedTotalNow >= donation.quantity) {
		donation.status = 'Pending Pickup';
		await donation.save();
	}

	res.status(200).json(mapRequest(request));
};
