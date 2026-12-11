import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import FoodRequest from '../models/FoodRequest.js';

const allowedStatuses = ['Available', 'Pending Pickup', 'Collected', 'Cancelled'];

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const parseQuantityAndUnit = (rawQuantity, rawUnit) => {
	if (typeof rawQuantity === 'number') {
		return { quantity: rawQuantity, unit: rawUnit || 'packets' };
	}

	const quantityString = String(rawQuantity || '').trim();
	const match = quantityString.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
	if (!match) {
		return { quantity: NaN, unit: rawUnit || 'packets' };
	}

	return {
		quantity: Number(match[1]),
		unit: rawUnit || (match[2] ? match[2].trim() : 'packets'),
	};
};

const mapDonationForClient = (donation) => ({
	id: donation._id,
	foodName: donation.foodName,
	name: donation.foodName,
	description: donation.description,
	category: donation.category,
	quantity: `${donation.quantity} ${donation.unit}`,
	quantityValue: donation.quantity,
	unit: donation.unit,
	image: donation.image,
	preparationDate: donation.preparationDate,
	preparationTime: donation.preparationTime,
	preparationDateTime: `${donation.preparationDate} ${donation.preparationTime}`,
	storageConditions: donation.storageConditions,
	storage: donation.storageConditions,
	pickupLocation: donation.pickupLocation,
	collectionDeadline: donation.collectionDeadline,
	donor: donation.donor?._id,
	donorName: donation.donor?.organizationName || donation.donor?.fullName || 'Donor',
	status: donation.status,
	createdAt: donation.createdAt,
});

const markExpiredIfNeeded = async (donation) => {
	if (new Date(donation.collectionDeadline) < new Date() && donation.status === 'Available') {
		donation.status = 'Expired';
		await donation.save();
	}
};

export const createDonation = async (req, res) => {
	const {
		foodName,
		description,
		category,
		quantity,
		unit,
		image,
		preparationDate,
		preparationTime,
		preparationDateTime,
		storageConditions,
		pickupLocation,
		collectionDeadline,
	} = req.body;

	if (
		!foodName ||
		!description ||
		!category ||
		quantity === undefined ||
		!storageConditions ||
		!pickupLocation ||
		!collectionDeadline
	) {
		res.status(400);
		throw new Error('Missing required donation fields.');
	}

	const parsed = parseQuantityAndUnit(quantity, unit);
	if (!Number.isFinite(parsed.quantity) || parsed.quantity <= 0) {
		res.status(400);
		throw new Error('Quantity must be a positive number.');
	}

	const deadlineDate = new Date(collectionDeadline);
	if (Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
		res.status(400);
		throw new Error('Collection deadline must be a valid future date and time.');
	}

	let prepDate = preparationDate || '';
	let prepTime = preparationTime || '';

	if (preparationDateTime) {
		prepDate = String(preparationDateTime).slice(0, 10);
		prepTime = String(preparationDateTime).slice(11, 16);
	}

	if (!prepDate || !prepTime) {
		res.status(400);
		throw new Error('Preparation date and time are required.');
	}

	const donation = await Donation.create({
		foodName: foodName.trim(),
		description: description.trim(),
		category: category.trim(),
		quantity: parsed.quantity,
		unit: parsed.unit,
		image: image?.trim() || '',
		preparationDate: prepDate,
		preparationTime: prepTime,
		storageConditions: storageConditions.trim(),
		pickupLocation: pickupLocation.trim(),
		collectionDeadline: deadlineDate,
		donor: req.user._id,
		status: 'Available',
	});

	const populated = await donation.populate('donor', 'fullName organizationName');

	res.status(201).json(mapDonationForClient(populated));
};

export const getAvailableDonations = async (req, res) => {
	await Donation.updateMany(
		{
			status: 'Available',
			collectionDeadline: { $lt: new Date() },
		},
		{
			$set: { status: 'Expired' },
		},
	);

	const donations = await Donation.find({
		status: { $in: ['Available', 'Pending Pickup'] },
		collectionDeadline: { $gt: new Date() },
	})
		.sort({ collectionDeadline: 1 })
		.populate('donor', 'fullName organizationName');

	res.status(200).json(donations.map(mapDonationForClient));
};

export const getDonationById = async (req, res) => {
	const { id } = req.params;
	if (!isValidObjectId(id)) {
		res.status(400);
		throw new Error('Invalid donation ID.');
	}

	const donation = await Donation.findById(id).populate('donor', 'fullName organizationName');
	if (!donation) {
		res.status(404);
		throw new Error('Donation not found.');
	}

	await markExpiredIfNeeded(donation);

	if (['Cancelled', 'Expired'].includes(donation.status)) {
		res.status(404);
		throw new Error('Donation is not available.');
	}

	res.status(200).json(mapDonationForClient(donation));
};

export const getMyDonations = async (req, res) => {
	const donations = await Donation.find({ donor: req.user._id })
		.sort({ createdAt: -1 })
		.populate('donor', 'fullName organizationName');

	for (const donation of donations) {
		await markExpiredIfNeeded(donation);
	}

	res.status(200).json(donations.map(mapDonationForClient));
};

export const updateDonation = async (req, res) => {
	const { id } = req.params;
	if (!isValidObjectId(id)) {
		res.status(400);
		throw new Error('Invalid donation ID.');
	}

	const donation = await Donation.findById(id);
	if (!donation) {
		res.status(404);
		throw new Error('Donation not found.');
	}

	if (String(donation.donor) !== String(req.user._id)) {
		res.status(403);
		throw new Error('You can only update your own donation.');
	}

	if (req.body.status && !allowedStatuses.includes(req.body.status)) {
		res.status(400);
		throw new Error('Invalid status update.');
	}

	if (req.body.quantity !== undefined || req.body.unit !== undefined) {
		const parsed = parseQuantityAndUnit(req.body.quantity ?? donation.quantity, req.body.unit ?? donation.unit);
		if (!Number.isFinite(parsed.quantity) || parsed.quantity <= 0) {
			res.status(400);
			throw new Error('Quantity must be a positive number.');
		}
		donation.quantity = parsed.quantity;
		donation.unit = parsed.unit;
	}

	if (req.body.collectionDeadline) {
		const deadlineDate = new Date(req.body.collectionDeadline);
		if (Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
			res.status(400);
			throw new Error('Collection deadline must be a valid future date and time.');
		}
		donation.collectionDeadline = deadlineDate;
	}

	const updatableFields = [
		'foodName',
		'description',
		'category',
		'image',
		'preparationDate',
		'preparationTime',
		'storageConditions',
		'pickupLocation',
		'status',
	];

	updatableFields.forEach((field) => {
		if (req.body[field] !== undefined) {
			donation[field] = req.body[field];
		}
	});

	const saved = await donation.save();
	const populated = await saved.populate('donor', 'fullName organizationName');

	res.status(200).json(mapDonationForClient(populated));
};

export const deleteDonation = async (req, res) => {
	const { id } = req.params;
	if (!isValidObjectId(id)) {
		res.status(400);
		throw new Error('Invalid donation ID.');
	}

	const donation = await Donation.findById(id);
	if (!donation) {
		res.status(404);
		throw new Error('Donation not found.');
	}

	if (String(donation.donor) !== String(req.user._id)) {
		res.status(403);
		throw new Error('You can only cancel your own donation.');
	}

	donation.status = 'Cancelled';
	await donation.save();

	await FoodRequest.updateMany(
		{
			donation: donation._id,
			status: 'Pending',
		},
		{
			$set: { status: 'Rejected' },
		},
	);

	res.status(200).json({ message: 'Donation cancelled successfully.' });
};
