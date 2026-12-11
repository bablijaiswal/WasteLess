import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { img, fallback } from '../data/images';
import FoodCard from '../components/FoodCard';
import { Cards, Faq, Cta } from '../components/Extras';
import { mockFoodListings } from '../data/mockFood';
import { getAvailableDonations } from '../services/donationService';

const stats = [['🍽️', '12.5K+', 'Meals saved'], ['🌿', '8.3T', 'CO₂e avoided'], ['🏢', '500+', 'Active donors'], ['💚', '1.2K+', 'Beneficiaries']];

export default function Home() {
  const [food, setFood] = useState(mockFoodListings.slice(0, 8));
  useEffect(() => {
    getAvailableDonations().then((d) => setFood([...d, ...mockFoodListings].slice(0, 8))).catch(() => {});
  }, []);
  return (
    <div className="container m-page">
      <section className="m-hero">
        <div>
          <span className="m-tag">Save Food. Share Hope.</span>
          <h1>Reduce Food Waste.<br />Feed a Better Tomorrow.</h1>
          <p>Connect surplus food with people who need it, because good food should never go to waste.</p>
          <div className="m-row"><Link className="m-btn lg" to="/donate">Donate Food</Link><Link className="m-btn lg ghost" to="/find-food">Find Food</Link></div>
        </div>
        <img src={img.hero} onError={fallback} alt="Bowl of fresh food" />
      </section>
      <section className="m-stats">
        {stats.map(([icon, n, l]) => <div key={l}><i>{icon}</i><span><b>{n}</b>{l}</span></div>)}
      </section>
      <p className="m-note">Sample figures for demonstration</p>
      <section className="m-split">
        <div>
          <h2>How WasteLess Helps</h2>
          <p>A simple platform to bridge the gap between food donors and those in need.</p>
          <ul className="m-checks"><li>Reduce food wastage</li><li>Support communities</li><li>Build a greener planet</li></ul>
          <Link className="m-btn" to="/how-it-works">Learn More</Link>
        </div>
        <img src={img.box} alt="Food donation boxes" />
      </section>
      <section className="m-block">
        <div className="m-head"><h2>Food available now</h2><Link className="m-btn ghost" to="/find-food">See all food</Link></div>
        <div className="m-grid">{food.map((d) => <FoodCard key={d.id} donation={d} />)}</div>
      </section>
      <Cards title="Who takes part" items={[['🍲', 'Restaurants and bakeries', 'Share unsold meals and bread before closing time.'], ['🎉', 'Event organisers', 'Pass on untouched food after weddings and functions.'], ['🏫', 'Hostels and caterers', 'List extra mess or catering food the same day.'], ['🤝', 'NGOs and shelters', 'Request food and confirm once it reaches you.']]} />
      <Faq />
      <Cta />
    </div>
  );
}
