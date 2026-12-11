import api from './api';
import { byCategory } from '../data/images';

function mapDonation(donation) {
	if (!donation) return null;
	return {
		id: donation.id || donation._id,
		foodName: donation.foodName || donation.name,
		name: donation.name || donation.foodName,
		description: donation.description,
		category: donation.category,
		quantity: donation.quantity,
		quantityValue: donation.quantityValue,
		unit: donation.unit,
		image: donation.image || byCategory[donation.category],
		preparationDate: donation.preparationDate,
		preparationTime: donation.preparationTime,
		preparationDateTime: donation.preparationDateTime,
		storageConditions: donation.storageConditions || donation.storage,
		storage: donation.storage || donation.storageConditions,
		pickupLocation: donation.pickupLocation,
		collectionDeadline: donation.collectionDeadline,
		donorName: donation.donorName,
		status: donation.status,
		createdAt: donation.createdAt,
		isDemo: donation.isDemo || false,
	};
}

export async function getAvailableDonations() {
	const { data } = await api.get('/donations');
	return (data || []).map(mapDonation);
}

export async function getDonationById(id) {
	const { data } = await api.get(`/donations/${id}`);
	return mapDonation(data);
}

export async function getMyDonations() {
	const { data } = await api.get('/donations/my');
	return (data || []).map(mapDonation);
}

export async function createDonation(payload) {
	const { data } = await api.post('/donations', payload);
	return mapDonation(data);
}

export async function cancelDonation(id) {
	const { data } = await api.delete(`/donations/${id}`);
	return data;
}
