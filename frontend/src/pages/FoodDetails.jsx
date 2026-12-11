import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { fallbackFoodImage, findMockFoodById } from '../data/mockFood';
import { getDonationById } from '../services/donationService';
import { useAuth } from '../context/AuthContext';
import { createFoodRequest } from '../services/requestService';

function FoodDetails() {
	const { id } = useParams();
	const location = useLocation();
	const { user, isAuthenticated } = useAuth();
	const [food, setFood] = useState(null);
	const [loading, setLoading] = useState(true);
	const [requesting, setRequesting] = useState(false);
	const [requestError, setRequestError] = useState('');
	const [requestSuccess, setRequestSuccess] = useState('');
	const [requestForm, setRequestForm] = useState({
		requesterName: user?.fullName || '',
		requesterPhone: user?.phoneNumber || '',
		requesterEmail: user?.email || '',
		requestedQuantity: '',
		message: '',
	});

	useEffect(() => {
		const loadItem = async () => {
			setLoading(true);
			const fromState = location.state?.donation;
			if (fromState?.id === id) {
				setFood(fromState);
				setLoading(false);
				return;
			}

			const demoListing = findMockFoodById(id);
			if (demoListing) {
				setFood(demoListing);
				setLoading(false);
				return;
			}

			try {
				const result = await getDonationById(id);
				setFood(result);
			} catch {
				setFood(null);
			}
			setLoading(false);
		};

		loadItem();
	}, [id, location.state]);

	if (loading) {
		return (
			<section className="section container">
				<p className="state-msg">Loading details...</p>
			</section>
		);
	}

	if (!food) {
		return (
			<section className="section container">
				<p className="state-msg error">Food listing not found.</p>
			</section>
		);
	}

	const deadlineLabel = food.collectionDeadline
		? new Date(food.collectionDeadline).toLocaleString()
		: 'Not specified';

	const handleRequestChange = (event) => {
		const { name, value } = event.target;
		setRequestForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleRequestSubmit = async (event) => {
		event.preventDefault();
		if (food?.isDemo) {
			setRequestError('Demo listings are for preview only.');
			return;
		}
		setRequestError('');
		setRequestSuccess('');
		setRequesting(true);

		try {
			await createFoodRequest({
				...requestForm,
				requestedQuantity: Number(requestForm.requestedQuantity),
				donation: food.id,
			});
			setRequestSuccess('Request submitted successfully. Donor will review it soon.');
			setRequestForm({
				requesterName: '',
				requesterPhone: '',
				requesterEmail: '',
				requestedQuantity: '',
				message: '',
			});
		} catch (error) {
			setRequestError(error?.response?.data?.message || 'Unable to submit request right now.');
		} finally {
			setRequesting(false);
		}
	};

	const blocked = food.isDemo ? 'This is a sample listing, so it cannot be requested. Choose a real donation to send a request.'
		: !isAuthenticated ? 'Log in with a receiving organisation account to request this food.'
		: user.role !== 'receiver' ? 'Only receiving organisations can request food.'
		: !user.verified ? 'Your organisation is awaiting admin verification.' : '';
	const info = [['Quantity', food.quantity], ['Category', food.category], ['Donor', food.donorName], ['Pickup location', food.pickupLocation], ['Collect by', deadlineLabel], ['Availability', food.status || 'Available'], ['Prepared', food.preparationDateTime], ['Storage', food.storage]];

	return (
		<div className="container m-page">
			<Link to="/find-food" className="m-back">Back to all food</Link>
			<div className="m-detail">
				<div>
					<img src={food.image || fallbackFoodImage} alt={food.name} />
					<div className="m-box">
						<h2>Food safety</h2>
						<p>Use clean containers, keep the food at a safe temperature and collect it before the deadline.</p>
					</div>
				</div>
				<div>
					<div className="m-box">
						<h1>{food.name}</h1>
						<p>{food.description}</p>
						<dl>{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || 'Not specified'}</dd></div>)}</dl>
					</div>
					<form className="m-box m-form" onSubmit={handleRequestSubmit}>
						<h2>Request this food</h2>
						{blocked && <p className="m-alert">{blocked} {!isAuthenticated && !food.isDemo && <Link to="/login" state={{ from: location.pathname }}>Log in</Link>}</p>}
						<div className="m-fields">
							<label>Your name<input name="requesterName" value={requestForm.requesterName} onChange={handleRequestChange} required /></label>
							<label>Phone number<input name="requesterPhone" value={requestForm.requesterPhone} onChange={handleRequestChange} type="tel" required /></label>
							<label>Email (optional)<input name="requesterEmail" value={requestForm.requesterEmail} onChange={handleRequestChange} type="email" /></label>
							<label>Quantity needed<input name="requestedQuantity" value={requestForm.requestedQuantity} onChange={handleRequestChange} type="number" min="1" max={food.quantityValue} required /></label>
						</div>
						<label>Message (optional)<textarea name="message" rows="3" value={requestForm.message} onChange={handleRequestChange} placeholder="Any note for pickup coordination" /></label>
						{requestError && <p className="form-error">{requestError}</p>}
						{requestSuccess && <p className="form-success">{requestSuccess} <Link to="/account">See my requests</Link></p>}
						<button type="submit" className="m-btn" disabled={requesting || Boolean(blocked)}>{requesting ? 'Submitting...' : 'Submit request'}</button>
					</form>
				</div>
			</div>
		</div>
	);
}

export default FoodDetails;
