# Running UPI-RELINK

1. Put your Firebase service account file at `firebase-key.json` in the project root.
2. Backend: `npm install`, then `npm start` (http://localhost:5000).
3. ML (once):
   - `python -m venv ML/venv`
   - Windows: `ML\venv\Scripts\pip install -r ML/requirements.txt`
   - macOS/Linux: `ML/venv/bin/pip install -r ML/requirements.txt`
4. Frontend (second terminal): `cd frontend`, `npm install`, `npm run dev`, open the URL it prints.

The Vite dev server forwards `/api` to port 5000. If you change `PORT`, update `frontend/vite.config.js`.

## Before deploying
- Login needs only a mobile number (no OTP or password).
- Complaint admin, status update, audit, risk, notification, mobile add and conflict routes have no authentication.
- Set a real `JWT_SECRET` in `.env` (see `.env.example`).

## Still placeholders
Help chat, verification, bulk scan and history return fixed messages.
