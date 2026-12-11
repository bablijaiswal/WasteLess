// End-to-end API test. Runs the real server with a temporary in-memory database.
import mongoose from 'mongoose';

Object.assign(process.env, { MONGO_URI: 'mongodb://memory', JWT_SECRET: 'test-only', PORT: '5099', NODE_ENV: 'production' });
const db = {};
const table = (M) => (db[M.modelName] ||= []);
const same = (a, b) => String(a) === String(b);
const match = (row, q = {}) => Object.entries(q).every(([k, v]) => {
	if (v?.constructor !== Object) return same(row[k], v);
	return Object.entries(v).every(([op, x]) => (op === '$in' ? x.includes(row[k]) : op === '$ne' ? !same(row[k], x) : op === '$lt' ? row[k] < x : row[k] > x));
});
const fill = (doc, path) => {
	const M = mongoose.model(doc.constructor.schema.path(path).options.ref);
	const row = table(M).find((r) => same(r._id, doc[path]));
	if (row) doc[path] = M.hydrate({ ...row });
};
const query = (M, rows, one) => {
	const paths = []; let hide;
	const q = {
		sort: () => q,
		select: (s) => { hide = s.slice(1); return q; },
		populate: (p) => { paths.push(p); return q; },
		then: (ok, fail) => {
			const docs = rows().map((r) => { const copy = { ...r }; delete copy[hide]; const d = M.hydrate(copy); paths.forEach((p) => fill(d, p)); return d; });
			return Promise.resolve(one ? docs[0] || null : docs).then(ok, fail);
		},
	};
	return q;
};
Object.assign(mongoose.Model, {
	find(f) { return query(this, () => table(this).filter((r) => match(r, f))); },
	findOne(f) { return query(this, () => table(this).filter((r) => match(r, f)), true); },
	findById(id) { return this.findOne({ _id: id }); },
	async create(data) { return new this(data).save(); },
	async countDocuments(f) { return table(this).filter((r) => match(r, f)).length; },
	async updateMany(f, u) { table(this).filter((r) => match(r, f)).forEach((r) => Object.assign(r, u.$set || u)); },
	findOneAndUpdate(f, u) { const row = table(this).find((r) => match(r, f)); if (row) Object.assign(row, u); return this.findOne(row ? { _id: row._id } : { _id: 'none' }); },
	findByIdAndUpdate(id, u) { return this.findOneAndUpdate({ _id: id }, u); },
});
mongoose.Model.prototype.save = async function save() {
	await this.validate();
	const row = { createdAt: new Date(), ...this.toObject({ depopulate: true }) };
	const rows = table(this.constructor); const i = rows.findIndex((r) => same(r._id, row._id));
	if (i < 0) rows.push(row); else rows[i] = row;
	return this;
};
mongoose.Model.prototype.populate = async function populate(p) { fill(this, p); return this; };
mongoose.connect = async () => ({ connection: { host: 'memory' } });

await import('./server.js');
Object.defineProperty(mongoose.connection, 'readyState', { get: () => 1 });
await new Promise((r) => setTimeout(r, 500));
let failed = 0;
const call = async (name, expected, method, url, body, token) => {
	const res = await fetch(`http://localhost:5099/api${url}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
	const data = await res.json();
	if (res.status !== expected) failed++;
	console.log(res.status === expected ? 'PASS' : `FAIL (${res.status} ${data.message})`, name);
	return data;
};
const check = (name, ok) => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', name); };
const account = (email, role) => ({ fullName: 'Test', email, phoneNumber: '999', password: 'secret1', confirmPassword: 'secret1', location: 'Sonipat', role });

await call('donor signup', 201, 'POST', '/auth/signup', account('d@x.com', 'donor'));
await call('receiver signup', 201, 'POST', '/auth/signup', account('r@x.com', 'receiver'));
await call('admin role cannot be chosen at signup', 201, 'POST', '/auth/signup', account('a@x.com', 'admin'));
check('stored role is donor, password is hashed', db.User[2].role === 'donor' && db.User[2].password !== 'secret1');
db.User[2].role = 'admin';
await call('duplicate email refused', 409, 'POST', '/auth/signup', account('d@x.com'));
await call('wrong password refused', 401, 'POST', '/auth/login', { email: 'd@x.com', password: 'nope' });
const login = async (email) => (await call(`login ${email}`, 200, 'POST', '/auth/login', { email, password: 'secret1' })).token;
const [d, r, a] = [await login('d@x.com'), await login('r@x.com'), await login('a@x.com')];
await call('no token refused', 401, 'GET', '/me');
await call('bad token refused', 401, 'GET', '/me', null, 'junk');
await call('profile loads', 200, 'GET', '/me', null, d);
await call('profile update', 200, 'PUT', '/me', { location: 'Delhi', role: 'admin' }, d);
check('profile stored, role unchanged', db.User[0].location === 'Delhi' && db.User[0].role === 'donor');
const food = { foodName: 'Rice', description: 'Fresh', category: 'Cooked Food', quantity: '10 servings', preparationDateTime: '2026-01-01T10:00', storageConditions: 'Covered', pickupLocation: 'Sonipat', collectionDeadline: new Date(Date.now() + 36e5).toISOString() };
await call('receiver cannot donate', 403, 'POST', '/donations', food, r);
const item = await call('donor posts food', 201, 'POST', '/donations', food, d);
check('donation stored', db.Donation.length === 1 && db.Donation[0].quantity === 10);
await call('public can browse', 200, 'GET', '/donations');
await call('public can open listing', 200, 'GET', `/donations/${item.id}`);
const ask = { requesterName: 'NGO', requesterPhone: '888', requestedQuantity: 10, donation: item.id };
await call('unverified receiver blocked', 403, 'POST', '/requests', ask, r);
await call('donor cannot verify', 403, 'GET', '/admin/users', null, d);
await call('admin verifies receiver', 200, 'PUT', `/admin/users/${db.User[1]._id}/verify`, null, a);
await call('too much quantity refused', 400, 'POST', '/requests', { ...ask, requestedQuantity: 11 }, r);
const req = await call('receiver requests food', 201, 'POST', '/requests', ask, r);
await call('donor sees requests', 200, 'GET', `/requests/donation/${item.id}`, null, d);
await call('donor accepts', 200, 'PUT', `/requests/${req.id}/status`, { status: 'Accepted' }, d);
await call('receiver sees own requests', 200, 'GET', '/mine', null, r);
await call('receiver confirms delivery', 200, 'PUT', `/mine/${req.id}/confirm`, null, r);
check('donation marked collected', db.Donation[0].status === 'Collected');
const s = await call('impact stats', 200, 'GET', '/stats');
check('stats count the delivery', s.deliveries === 1);
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
