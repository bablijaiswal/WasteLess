import { Link } from 'react-router-dom';

export function Cards({ title, items }) {
  return (
    <section className="m-block">
      <h2>{title}</h2>
      <div className="m-tiles">{items.map(([icon, h, p]) => <article key={h}><i>{icon}</i><h3>{h}</h3><p>{p}</p></article>)}</div>
    </section>
  );
}

const faqs = [
  ['Is WasteLess free to use?', 'Yes. Posting and requesting food costs nothing.'],
  ['Who can request food?', 'NGOs, shelters, community kitchens and other organisations that an admin has verified.'],
  ['Do I need an account to browse?', 'No. You only need to log in to donate or request food.'],
  ['Who collects the food?', 'The receiving organisation arranges pickup before the collection deadline, then confirms receipt.'],
];

export function Faq() {
  return (
    <section className="m-block">
      <h2>Common questions</h2>
      {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
  );
}

export function Cta() {
  return (
    <section className="m-cta">
      <div><h2>Have surplus food today?</h2><p>Post it in a few minutes so a nearby organisation can collect it.</p></div>
      <div className="m-row"><Link className="m-btn light" to="/donate">Donate Food</Link><Link className="m-btn" to="/find-food">Find Food</Link></div>
    </section>
  );
}
