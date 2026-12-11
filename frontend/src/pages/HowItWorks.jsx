import { img, fallback } from '../data/images';
import { Cards, Faq, Cta } from '../components/Extras';

const roles = [
  ['🌱', 'For Donors', 'donor', ['Register as a donor', 'Post available food', 'Receive requests', 'Hand over the food']],
  ['👥', 'For Receivers', 'receiver', ['Register and get verified', 'Request a donation', 'Coordinate pickup', 'Confirm receipt']],
  ['🤝', 'For Volunteers (coming soon)', 'volunteer', ['View collection tasks', 'Pick up the food', 'Deliver to receiver', 'Mark as complete']],
];

export default function HowItWorks() {
  return (
    <div className="container m-page">
      <section className="m-hero short">
        <div><span className="m-tag">Simple Steps. Big Impact.</span><h1>How WasteLess Works</h1><p>From surplus to service in just a few steps.</p></div>
        <img src={img.fruit} onError={fallback} alt="Fresh fruit" />
      </section>
      <section className="m-roles">
        {roles.map(([icon, title, key, steps]) => (
          <article key={key}>
            <i>{icon}</i><h3>{title}</h3>
            <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <img src={img[key]} onError={fallback} alt="" />
          </article>
        ))}
      </section>
      <section className="m-safety" id="safety">
        <h3>Food safety guidelines</h3>
        <ul className="m-checks"><li>Use clean containers and keep food covered.</li><li>Mention allergens and preparation time.</li><li>Keep hot food hot and cold food cold until handover.</li><li>Never donate food past its safe time.</li></ul>
      </section>
      <Cards title="From listing to delivery" items={[['📝', '1. Listed', 'A donor posts food with quantity and deadline.'], ['📨', '2. Requested', 'A verified organisation asks for a quantity.'], ['👍', '3. Accepted', 'The donor approves and pickup is arranged.'], ['📦', '4. Confirmed', 'The receiver confirms the food arrived.']]} />
      <Faq />
      <Cta />
    </div>
  );
}
