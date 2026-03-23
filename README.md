# GDG Guess & Match Leaderboard — Setup

## Quick Start (No Firebase needed)

```bash
npm install
copy .env.local.example .env.local

# Generate an admin password hash (replace with your own password)
npm run auth:hash -- "ChangeMeNow123!"

# Paste the generated hash into ADMIN_PASSWORD_HASH inside .env.local

# Add a random ADMIN_SESSION_SECRET (32+ chars)
npm run dev
```

Open http://localhost:3000 for the **live leaderboard**.
Open http://localhost:3000/admin for the **admin panel** (password login).

---

## Admin Auth (required)

This project now uses **server-side password verification** and a signed **httpOnly session cookie**.

Required env vars in `.env.local`:

```env
ADMIN_PASSWORD_HASH=pbkdf2_sha256:120000:...:...
ADMIN_SESSION_SECRET=your_long_random_secret_at_least_32_chars
```

Generate password hash:

```bash
npm run auth:hash -- "your-strong-password"
```

Then use the original plain password at `/admin` login (not the hash string).

Generate session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Optional: Enable Firebase (cross-device real-time)

1. Go to https://console.firebase.google.com and create a new project (free Spark plan)
2. Enable **Firestore Database** (start in test mode)
3. Click ⚙️ → Project settings → "Your apps" → Add web app
4. Copy the config values into a `.env.local` file:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

5. Restart the dev server — the leaderboard will now **sync in real-time across all devices** on the same network.

---

## Games

| Game | Tag | Points |
|------|-----|--------|
| GCP Memory Match | CLOUD | +5 complete / +1 incomplete |
| Not a Robot (CAPTCHA) | CYBERSEC | +5 complete / +1 incomplete |
| Password Power-Up | CYBERSEC | +5 complete / +1 incomplete |

**Timer**: 1 minute per game · **Max per game**: varies
