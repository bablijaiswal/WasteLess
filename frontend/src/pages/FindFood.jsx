import { useEffect, useMemo, useState } from 'react';
import { mockFoodListings } from '../data/mockFood';
import { Cards, Cta } from '../components/Extras';
import FoodCard from '../components/FoodCard';
import { getAvailableDonations } from '../services/donationService';

const sortOptions = [
	{ value: 'newest', label: 'Newest First' },
	{ value: 'expiring', label: 'Expiring Soon' },
	{ value: 'quantity', label: 'Quantity' },
];

function FindFood() {
	const [donations, setDonations] = useState(mockFoodListings);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
		const [search, setSearch] = useState('');
	const [location, setLocation] = useState('all');
	const [category, setCategory] = useState('all');
	const [sortBy, setSortBy] = useState('expiring');

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
			setError('');
			try {
				const data = await getAvailableDonations();
				setDonations([...data, ...mockFoodListings]);
			} catch (fetchError) {
				setError(
					fetchError?.response?.data?.message ||
						'Listings are unavailable. Check that the backend is running.',
				);
											} finally {
				setLoading(false);
			}
		};

		fetchData();
	}, []);

	const locations = useMemo(
		() => ['all', ...new Set(donations.map((item) => item.pickupLocation))],
		[donations],
	);
	const categories = useMemo(
		() => ['all', ...new Set(donations.map((item) => item.category))],
		[donations],
	);

	const filteredDonations = useMemo(() => {
		let result = [...donations];

		if (search.trim()) {
			const lower = search.toLowerCase();
			result = result.filter(
				(item) =>
					item.name.toLowerCase().includes(lower) ||
					item.donorName.toLowerCase().includes(lower),
			);
		}

		if (location !== 'all') {
			result = result.filter((item) => item.pickupLocation === location);
		}

		if (category !== 'all') {
			result = result.filter((item) => item.category === category);
		}

		if (sortBy === 'newest') {
			result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
		}

		if (sortBy === 'expiring') {
			result.sort((a, b) => new Date(a.collectionDeadline || 0) - new Date(b.collectionDeadline || 0));
		}

		if (sortBy === 'quantity') {
			result.sort(
				(a, b) =>
					Number(b.quantityValue || parseInt(b.quantity, 10) || 0) -
					Number(a.quantityValue || parseInt(a.quantity, 10) || 0),
			);
		}

		return result;
	}, [donations, search, location, category, sortBy]);

	const clearFilters = () => {
		setSearch('');
		setLocation('all');
		setCategory('all');
		setSortBy('expiring');
	};

	const pick = (label, value, set, list, all) => (
		<select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
			{list.map((x) => <option key={x} value={x}>{x === 'all' ? all : x}</option>)}
		</select>
	);

	return (
		<div className="container m-page">
			<section className="m-map">
				<h1>Find Food Near You</h1>
				<p>Discover available food donations in your area.</p>
				<form onSubmit={(e) => e.preventDefault()}>
					<input type="search" placeholder="Search for food or donor" value={search} onChange={(e) => setSearch(e.target.value)} />
					{pick('Your location', location, setLocation, locations, 'Your location')}
					<button type="submit" className="m-btn">Search</button>
				</form>
				<i>📍</i><i>📍</i><i>📍</i>
			</section>
			<div className="m-row m-filters">
				{pick('Category', category, setCategory, categories, 'All categories')}
				<select aria-label="Sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
					{sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
				</select>
				<button type="button" className="m-btn ghost" onClick={clearFilters}>Clear</button>
			</div>
			{loading && <p className="state-msg">Loading food listings...</p>}
			{error && <p className="state-msg error">{error}</p>}
			{!loading && !filteredDonations.length && <p className="state-msg">No food matches. Clear the filters to see all.</p>}
			<div className="m-grid">{filteredDonations.map((d) => <FoodCard key={d.id} donation={d} />)}</div>
			<Cards title="Collecting food safely" items={[['✅', 'Request early', 'Listings close at their collection deadline.'], ['🧊', 'Bring containers', 'Carry clean, covered boxes and insulated bags.'], ['🔎', 'Check on pickup', 'Look at and smell the food before accepting it.']]} />
			<Cta />
		</div>
	);
}

export default FindFood;
