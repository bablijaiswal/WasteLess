import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getMyDonations } from '../services/donationService';
import { useAuth } from '../context/AuthContext';
import './Account.css';

const fields = [['fullName', 'Full name'], ['phoneNumber', 'Phone number'], ['organizationName', 'Organisation'], ['location', 'Location']];
const roleNames = { donor: 'Food donor', receiver: 'Receiving organisation', admin: 'Administrator' };
const errorText = (e) => e.response?.data?.message || 'Cannot reach the server. Check that the backend is running.';

function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const data = form || user;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api.put('/me', data);
      updateUser(r.data);
      setForm(null);
      setNote('Changes saved.');
    } catch (err) {
      setNote(errorText(err));
    }
    setSaving(false);
  };

  return (
    <form className="ac-card" onSubmit={save}>
      <h2>Personal details</h2>
      <p>These are used to coordinate food pickups.</p>
      <div className="ac-fields">
        <label className="wide">Email<input value={user.email} readOnly /></label>
        {fields.map(([key, label]) => (
          <label key={key}>{label}
            <input value={data[key] || ''} required={key !== 'organizationName'} placeholder={key === 'organizationName' ? 'Optional' : ''} onChange={(e) => { setForm({ ...data, [key]: e.target.value }); setNote(''); }} />
          </label>
        ))}
      </div>
      <div className="ac-actions">
        <span role="status">{note}</span>
        {form && <button type="button" className="m-btn ghost" onClick={() => setForm(null)}>Discard</button>}
        <button type="submit" className="m-btn" disabled={!form || saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      </div>
    </form>
  );
}

export default function Account() {
  const { user } = useAuth();
  const { role } = user;
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const load = role === 'donor' ? getMyDonations() : api.get(role === 'admin' ? '/admin/users' : '/mine').then((r) => r.data);
    load.then(setItems).catch((e) => setError(errorText(e)));
  }, [role, version]);

  const act = (url) => api.put(url).then(() => setVersion((v) => v + 1)).catch((e) => setError(errorText(e)));
  const list = items || [];
  const count = (test) => (items ? list.filter(test).length : '–');
  const is = (status) => (x) => x.status === status;

  const view = {
    donor: { title: 'My donations', empty: 'You have not posted any food yet.', stats: [['Total posted', count(() => true)], ['Available', count(is('Available'))], ['Awaiting pickup', count(is('Pending Pickup'))], ['Collected', count(is('Collected'))]] },
    receiver: { title: 'My food requests', empty: 'You have not requested any food yet.', stats: [['Total requests', count(() => true)], ['Pending', count(is('Pending'))], ['To collect', count(is('Accepted'))], ['Received', count(is('Completed'))]] },
    admin: { title: 'Organisations', empty: 'No organisations have signed up yet.', stats: [['Registered', count(() => true)], ['Awaiting review', count((x) => !x.verified)], ['Verified', count((x) => x.verified)]] },
  }[role];

  const row = (x) => {
    if (role === 'admin') return [x.organizationName || x.fullName, `${x.email}, ${x.phoneNumber}, ${x.location}`, x.verified ? 'Verified' : 'Awaiting review',
      !x.verified && <button type="button" className="m-btn" onClick={() => act(`/admin/users/${x._id}/verify`)}>Verify</button>];
    if (role === 'receiver') return [x.donation?.foodName || 'Removed listing', `${x.requestedQuantity} ${x.donation?.unit || ''}, ${x.donation?.pickupLocation || ''}`, x.status,
      x.status === 'Accepted' && <button type="button" className="m-btn" onClick={() => act(`/mine/${x._id}/confirm`)}>Confirm received</button>];
    return [x.name, `${x.quantity}, ${x.pickupLocation}. Collect by ${new Date(x.collectionDeadline).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`, x.status,
      <Link className="m-btn ghost" to="/dashboard/donate-food">Requests</Link>];
  };

  const initials = user.fullName.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const since = user.createdAt && new Date(user.createdAt).toLocaleDateString([], { month: 'long', year: 'numeric' });

  return (
    <div className="container m-page">
      <header className="ac-head">
        <div className="ac-avatar" aria-hidden="true">{initials}</div>
        <div>
          <h1>{user.fullName}</h1>
          <p>{roleNames[role]} in {user.location}{since ? `. Member since ${since}` : ''}</p>
          {role === 'receiver' && <span className={`ac-badge ${user.verified ? 'Verified' : 'Pending'}`}>{user.verified ? 'Verified' : 'Awaiting verification'}</span>}
        </div>
        {role === 'donor' && <Link className="m-btn" to="/dashboard/donate-food">Post a donation</Link>}
      </header>

      <section className="ac-stats">
        {view.stats.map(([label, n]) => <div key={label}><b>{n}</b>{label}</div>)}
      </section>

      <div className="ac-grid">
        <section className="ac-card">
          <h2>{view.title}</h2>
          {error && <p className="form-error">{error}</p>}
          {!items && !error && <p>Loading...</p>}
          {items && !list.length && <p className="ac-empty">{view.empty} {role !== 'admin' && <Link to={role === 'donor' ? '/dashboard/donate-food' : '/find-food'}>{role === 'donor' ? 'Post your first donation' : 'Find food'}</Link>}</p>}
          {list.map((x) => {
            const [name, detail, status, action] = row(x);
            return (
              <article className="ac-row" key={x.id || x._id}>
                <div><h3>{name}</h3><p>{detail}</p></div>
                <span className={`ac-badge ${status.split(' ')[0]}`}>{status}</span>
                {action}
              </article>
            );
          })}
        </section>
        <Profile />
      </div>
    </div>
  );
}
