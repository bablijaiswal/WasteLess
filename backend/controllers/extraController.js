import Donation from '../models/Donation.js';
import FoodRequest from '../models/FoodRequest.js';
import User from '../models/User.js';

export const stats = async (req, res) => {
	const done = await FoodRequest.find({ status: 'Completed' }).populate('donation', 'unit');
	const byUnit = {};
	done.forEach((r) => { const u = r.donation?.unit || 'units'; byUnit[u] = (byUnit[u] || 0) + r.requestedQuantity; });
	res.json({
		listings: await Donation.countDocuments(),
		deliveries: done.length,
		organisations: await User.countDocuments({ role: 'receiver', verified: true }),
		redistributed: Object.entries(byUnit).map(([u, n]) => `${n} ${u}`).join(', ') || '0',
	});
};
const publicUser = (u) => ({ id: u._id, fullName: u.fullName, email: u.email, phoneNumber: u.phoneNumber, organizationName: u.organizationName, location: u.location, role: u.role, verified: u.verified, createdAt: u.createdAt });
export const me = (req, res) => res.json(publicUser(req.user));
export const updateMe = async (req, res) => {
	const changes = {};
	for (const key of ['fullName', 'phoneNumber', 'organizationName', 'location']) {
		if (req.body?.[key] === undefined) continue;
		changes[key] = String(req.body[key]).trim();
		if (!changes[key] && key !== 'organizationName') return res.status(400).json({ message: 'Name, phone and location cannot be empty.' });
	}
	res.json(publicUser(await User.findByIdAndUpdate(req.user._id, changes, { new: true })));
};
export const users = async (req, res) => res.json(await User.find({ role: 'receiver' }).select('-password'));
export const verify = async (req, res) => {
	await User.findByIdAndUpdate(req.params.id, { verified: true });
	res.json({ ok: true });
};
export const myRequests = async (req, res) =>
	res.json(await FoodRequest.find({ requester: req.user._id }).sort({ createdAt: -1 }).populate('donation', 'foodName unit pickupLocation'));
export const confirm = async (req, res) => {
	const r = await FoodRequest.findOneAndUpdate({ _id: req.params.id, requester: req.user._id, status: 'Accepted' }, { status: 'Completed' }, { new: true });
	if (!r) return res.status(400).json({ message: 'Only your accepted requests can be confirmed.' });
	const donation = await Donation.findById(r.donation);
	const done = await FoodRequest.find({ donation: r.donation, status: 'Completed' });
	if (donation && done.reduce((a, x) => a + x.requestedQuantity, 0) >= donation.quantity) {
		donation.status = 'Collected';
		await donation.save();
	}
	res.json({ ok: true });
};
