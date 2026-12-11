import { useEffect, useState } from 'react';
import { createDonation, getMyDonations } from '../services/donationService';
import { getRequestsForDonation, updateFoodRequestStatus } from '../services/requestService';

const initialForm = {
	foodName: '',
	description: '',
	category: 'Cooked Food',
	quantity: '',
	preparationDateTime: '',
	storageConditions: '',
	pickupLocation: '',
	collectionDeadline: '',
};

function DonateFood() {
	const [formData, setFormData] = useState(initialForm);
	const [image, setImage] = useState('');
	const [myDonations, setMyDonations] = useState([]);
	const [loadingList, setLoadingList] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');
	const [activeDonationId, setActiveDonationId] = useState('');
	const [requestsByDonation, setRequestsByDonation] = useState({});
	const [requestLoadingByDonation, setRequestLoadingByDonation] = useState({});

	useEffect(() => {
		const loadMyDonations = async () => {
			setLoadingList(true);
			setError('');
			try {
				const data = await getMyDonations();
				setMyDonations(data || []);
			} catch (loadError) {
				setError(loadError?.response?.data?.message || 'Unable to load your donations.');
			}
			setLoadingList(false);
		};

		loadMyDonations();
	}, []);

	const handleChange = (event) => {
		const { name, value } = event.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setSubmitting(true);
		setMessage('');
		setError('');

		try {
			const payload = {
				foodName: formData.foodName,
				description: formData.description,
				category: formData.category,
				quantity: formData.quantity,
				preparationDateTime: formData.preparationDateTime,
				storageConditions: formData.storageConditions,
				pickupLocation: formData.pickupLocation,
				collectionDeadline: new Date(formData.collectionDeadline).toISOString(),
				image,
			};

			const created = await createDonation(payload);
			setMyDonations((prev) => [created, ...prev]);
			setFormData(initialForm);
			setImage('');
			setMessage('Donation submitted successfully.');
		} catch (submitError) {
			setError(submitError?.response?.data?.message || 'Unable to submit donation.');
		} finally {
			setSubmitting(false);
		}
	};

	const loadRequests = async (donationId) => {
		setRequestLoadingByDonation((prev) => ({ ...prev, [donationId]: true }));
		setError('');

		try {
			const requests = await getRequestsForDonation(donationId);
			setRequestsByDonation((prev) => ({ ...prev, [donationId]: requests || [] }));
			setActiveDonationId(donationId);
		} catch (requestError) {
			setError(requestError?.response?.data?.message || 'Unable to fetch requests.');
		} finally {
			setRequestLoadingByDonation((prev) => ({ ...prev, [donationId]: false }));
		}
	};

	const handleRequestStatus = async (requestId, status) => {
		if (!activeDonationId) return;
		setError('');
		try {
			await updateFoodRequestStatus(requestId, status);
			await loadRequests(activeDonationId);
			const freshDonations = await getMyDonations();
			setMyDonations(freshDonations || []);
		} catch (requestError) {
			setError(requestError?.response?.data?.message || 'Unable to update request status.');
		}
	};

	return (
		<div className="page">
			<section className="section container list-head">
				<h1>Donate Food</h1>
				<p>Add a new donation and track all your posted food items in one place.</p>
			</section>

			<section className="section container dashboard-grid">
				<form className="panel donation-form" onSubmit={handleSubmit}>
					<h2>Add New Food Donation</h2>

					<label>
						Food Name
						<input name="foodName" value={formData.foodName} onChange={handleChange} required />
					</label>

					<label>
						Description
						<textarea name="description" value={formData.description} onChange={handleChange} rows="3" required />
					</label>

					<div className="form-grid">
						<label>
							Food Category
							<select name="category" value={formData.category} onChange={handleChange}>
								<option>Cooked Food</option>
								<option>Fruits</option>
								<option>Vegetables</option>
								<option>Bakery</option>
								<option>Dairy</option>
								<option>Snacks</option>
							</select>
						</label>

						<label>
							Quantity
							<input name="quantity" value={formData.quantity} onChange={handleChange} required />
						</label>

						<label>
							Preparation Date & Time
							<input
								type="datetime-local"
								name="preparationDateTime"
								value={formData.preparationDateTime}
								onChange={handleChange}
								required
							/>
						</label>

						<label>
							Collection Deadline
							<input
								type="datetime-local"
								name="collectionDeadline"
								value={formData.collectionDeadline}
								onChange={handleChange}
								required
							/>
						</label>
					</div>

					<label>
						Storage Conditions
						<input
							name="storageConditions"
							value={formData.storageConditions}
							onChange={handleChange}
							required
							placeholder="e.g. Refrigerated below 5°C"
						/>
					</label>

					<label>
						Pickup Location
						<input
							name="pickupLocation"
							value={formData.pickupLocation}
							onChange={handleChange}
							required
							placeholder="Area, city"
						/>
					</label>

					<label>
						Food Image Upload
						<input
							type="file"
							accept="image/*"
							onChange={(event) => {
								const file = event.target.files?.[0];
								if (!file) return setImage('');
								if (file.size > 1024 * 1024) return setError('Choose an image under 1 MB.');
								const reader = new FileReader();
								reader.onload = () => setImage(reader.result);
								reader.readAsDataURL(file);
							}}
						/>
					</label>
					{image ? <p className="upload-note">Image attached</p> : null}

					{message ? <p className="form-success">{message}</p> : null}
					{error ? <p className="form-error">{error}</p> : null}

					<button type="submit" className="btn btn-primary" disabled={submitting}>
						{submitting ? 'Submitting...' : 'Submit Donation'}
					</button>
				</form>

				<section className="panel">
					<h2>My Posted Donations</h2>
					{loadingList ? <p className="state-msg">Loading your donations...</p> : null}
					{error ? <p className="state-msg error">{error}</p> : null}
					{!loadingList && myDonations.length === 0 ? (
						<p className="state-msg">No donations posted yet.</p>
					) : null}

					<div className="my-donations-list">
						{myDonations.map((item) => (
							<article key={item.id} className="my-donation-item request-card-wrap">
								<div>
									<h3>{item.foodName || item.name}</h3>
									<p>
										{item.quantity} • {item.category}
									</p>
									<small>Deadline: {new Date(item.collectionDeadline).toLocaleString()}</small>
									<div className="request-actions-inline">
										<button
											type="button"
											className="btn btn-outline btn-small"
											onClick={() => loadRequests(item.id)}
											disabled={requestLoadingByDonation[item.id]}
										>
											{requestLoadingByDonation[item.id] ? 'Loading...' : 'View Requests'}
										</button>
									</div>

									{activeDonationId === item.id ? (
										<div className="requests-box">
											<h4>Incoming Requests</h4>
											{(requestsByDonation[item.id] || []).length === 0 ? (
												<p className="state-msg">No requests yet for this donation.</p>
											) : (
												<div className="requests-list">
													{(requestsByDonation[item.id] || []).map((request) => (
														<article key={request.id} className="request-item">
															<p>
																<strong>{request.requesterName}</strong> requested{' '}
																{request.requestedQuantity} {item.unit || 'units'}
															</p>
															<small>
																{request.requesterPhone}
																{request.requesterEmail ? ` • ${request.requesterEmail}` : ''}
															</small>
															{request.message ? <small>Note: {request.message}</small> : null}
															<div className="request-item-actions">
																<span
																	className={`status-pill status-${request.status.toLowerCase()}`}
																>
																	{request.status}
																</span>
																{request.status === 'Pending' ? (
																	<>
																		<button
																			type="button"
																			className="btn btn-primary btn-small"
																			onClick={() => handleRequestStatus(request.id, 'Accepted')}
																		>
																			Accept
																		</button>
																		<button
																			type="button"
																			className="btn btn-outline btn-small"
																			onClick={() => handleRequestStatus(request.id, 'Rejected')}
																		>
																			Reject
																		</button>
																	</>
																) : null}
															</div>
														</article>
													))}
												</div>
											)}
										</div>
									) : null}
								</div>
								<span className={`status-pill status-${item.status.toLowerCase().replace(/\s+/g, '-')}`}>
									{item.status}
								</span>
							</article>
						))}
					</div>
				</section>
			</section>
		</div>
	);
}

export default DonateFood;
