import { Link } from 'react-router-dom';
import { fallback, img } from '../data/images';

export default function FoodCard({ donation: d }) {
  const by = d.collectionDeadline ? new Date(d.collectionDeadline).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Not specified';
  return (
    <article className="m-card">
      <div className="m-photo">
        <img src={d.image || img.box} onError={fallback} alt={d.name} />
        {d.isDemo && <span>Sample, {d.km} km</span>}
      </div>
      <h3>{d.name}</h3>
      <small>{d.quantity}, {d.category}</small>
      <p>📍 {d.donorName}, {d.pickupLocation}<br />🕒 By {by}</p>
      <Link className="m-btn" to={`/food/${d.id}`} state={{ donation: d }}>Request Food</Link>
    </article>
  );
}
