import api from './api';

export async function createFoodRequest(payload) {
  const { data } = await api.post('/requests', payload);
  return data;
}

export async function getRequestsForDonation(donationId) {
  const { data } = await api.get(`/requests/donation/${donationId}`);
  return data;
}

export async function updateFoodRequestStatus(requestId, status) {
  const { data } = await api.put(`/requests/${requestId}/status`, { status });
  return data;
}
