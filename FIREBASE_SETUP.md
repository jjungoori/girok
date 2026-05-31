# Firebase Setup

Project ID: `girok-student-records`

Hosting URL: `https://girok-student-records.web.app`

## Enabled Services

- Firebase Hosting
- Cloud Firestore, default database in `asia-northeast3`
- Firebase Authentication

## Authentication Providers

- Email/password: enabled
- Google: enabled

Authorized domains:

- `localhost`
- `girok-student-records.firebaseapp.com`
- `girok-student-records.web.app`

## Web App Config

Use the Vite environment variables in `.env.local`.

This project uses the Firestore database ID `default`, not `(default)`.
Keep `VITE_FIRESTORE_DATABASE_ID=default` in `.env.local`; otherwise the web app will connect to the wrong database and Firestore writes will fail.
`firebase.json` must also keep `"database": "default"` under `firestore` so rules deploy to the same named database.

## Deploy

```powershell
firebase deploy --only "hosting,firestore:rules"
```
