# WasteLess
1. `cd backend && npm install && npm run dev` (needs `.env`: PORT, MONGO_URI, JWT_SECRET, CLIENT_URL)
2. `cd frontend && npm install && npm run dev`
3. Admin: sign up, then `cd backend && npm run make-admin -- you@example.com`

If MongoDB fails to connect: in Atlas, add your IP under Network Access and check that the cluster exists and is not paused.
