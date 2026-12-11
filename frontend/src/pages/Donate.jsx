import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { img, fallback } from '../data/images';
import { Cards, Faq, Cta } from '../components/Extras';

const steps = [['👨‍🍳', 'Add food details'], ['✅', 'Get requests from NGOs'], ['🚚', 'Arrange collection'], ['💚', 'Make a difference']];

export default function Donate() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const to = '/dashboard/donate-food';
  return (
    <div className="container m-page">
      <section className="m-hero">
        <div>
          <span className="m-tag">Be a Food Donor</span>
          <h1>Share Your Surplus Food</h1>
          <p>Turn extra food into someone’s meal.</p>
          <button type="button" className="m-btn lg" onClick={() => (isAuthenticated ? navigate(to) : navigate('/login', { state: { from: to } }))}>Post a Donation</button>
        </div>
        <img src={img.donate} onError={fallback} alt="Fresh produce" />
      </section>
      <section className="m-split donate">
        <div>
          <h2>How It Works?</h2>
          <ol className="m-flow">{steps.map(([i, t]) => <li key={t}><i>{i}</i>{t}</li>)}</ol>
        </div>
        <aside className="m-safety">
          <i>🛡️</i><h3>Food Safety First</h3>
          <ul className="m-checks"><li>Ensure food is safe</li><li>Provide accurate details</li><li>Follow collection timeline</li></ul>
          <Link to="/how-it-works">Learn more about safety</Link>
        </aside>
      </section>
      <Cards title="What you can donate" items={[['🍛', 'Cooked meals', 'Freshly prepared, covered and labelled with the time.'], ['🥖', 'Bakery goods', 'Bread, buns and pastries that are still fresh.'], ['🍎', 'Fruit and vegetables', 'Clean produce with no spoilage.'], ['📦', 'Packaged food', 'Sealed items within their expiry date.']]} />
      <Cards title="Before you post" items={[['🌡️', 'Check temperature', 'Keep hot food hot and cold food chilled.'], ['🏷️', 'Label it', 'Note preparation time and common allergens.'], ['📍', 'Give a clear address', 'Add a landmark and a contact person.'], ['⏰', 'Set a real deadline', 'Choose a time the food will still be safe.']]} />
      <Faq />
      <Cta />
    </div>
  );
}
