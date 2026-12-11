import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import User from './models/User.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);
await mongoose.connect(process.env.MONGO_URI);
const r = await User.updateOne({ email: process.argv[2]?.toLowerCase() }, { role: 'admin', verified: true });
console.log(r.matchedCount ? 'Admin set. Log in again.' : 'No account with that email. Sign up first.');
await mongoose.disconnect();
