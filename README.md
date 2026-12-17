# UniCircle

UniCircle is the existing React + Vite website connected to an Express API and MongoDB Atlas.

## Project structure

- `src/` — existing React frontend pages, components, hooks, styles and API service.
- `public/legacy.js` — existing website interactions; Notes Hub and Events use the API for saved records.
- `server/` — Express backend, routes, controllers, Mongoose models and middleware.

The existing frontend folder structure and page design have been preserved. The backend is kept in a separate `server/` folder.

## 1. Install frontend packages

Open a terminal inside `UNICIRCLE 6/unicircle` (the inner `unicircle` folder):

```bash
npm install
```

Create the frontend environment file:

```bash
Copy-Item .env.example .env
```

Keep this value for local development in `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 2. Set up MongoDB Atlas

1. Create a free MongoDB Atlas account and a free cluster.
2. In **Database Access**, create a database username and password.
3. In **Network Access**, add your current IP address for local development.
4. Open **Connect → Drivers**, select Node.js and copy the connection string.
5. Replace `<password>` with the database user's password and add the database name `unicircle` in the URI.

Do not share the connection string or password. Create `server/.env` locally from `server/.env.example`; the private `.env` file is intentionally not included in the project ZIP.

## 3. Configure the backend

Open another terminal in the project folder:

```bash
cd server
npm install
Copy-Item .env.example .env
```

Open `server/.env` and fill in your own values:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_DATABASE_USER:YOUR_DATABASE_PASSWORD@YOUR_CLUSTER.mongodb.net/unicircle
JWT_SECRET=put_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
ADMIN_NAME=UniCircle Admin
ADMIN_EMAIL=admin@unicircle.demo
ADMIN_PASSWORD=choose_a_unique_strong_password
```

Do not put your Atlas account password here. Use the separate **database user** password created in Atlas.

## 4. Create the admin account

Run this once after `server/.env` is configured:

```bash
npm run seed:admin
```

The command creates or updates the admin account in the `users` collection. Use `ADMIN_EMAIL` and `ADMIN_PASSWORD` to log in.

## 5. Run the website and backend

Keep two terminals open.

**Terminal 1 — backend** (inside `UNICIRCLE 6/unicircle/server`):

```bash
npm run dev
```

**Terminal 2 — frontend** (inside `UNICIRCLE 6/unicircle`):

```bash
npm run dev
```

Open the local Vite address shown in the frontend terminal, usually `http://localhost:5173`.

Check that the backend is running by opening:

`http://localhost:5000/api/health`

It should return a JSON message that the UniCircle API is running.

## Database collections

The backend defines these MongoDB collections:

- `users` — registered users and admin accounts.
- `notes` — Notes Hub resources.
- `smartupdates` — academic updates and deadlines.
- `events` — Events & Workshops entries.
- `gparecords` — saved GPA records.
- `studyplans` — study plans.
- `quicktasks` — Quick Task List entries.
- `cvs` — private CV Builder records.

Mongoose schemas use validation and `timestamps: true`. Resource records reference their owner through `createdBy` (`ref: "User"`); the API uses `populate()` to return the owner's name and email.



## API status codes and error handling

- API errors return a numeric `statusCode` and a readable `message`, for example `404: Note not found.`
- The frontend Axios service adds the received HTTP status to displayed API errors.
- Successful save/update/delete feedback displays the actual HTTP status, such as `201: Task added successfully.` or `204: Task deleted.`
- The Express request logger records the HTTP status, method, route and response time.
- Unknown API routes return `404`; unexpected server errors are handled by the central error middleware.

## Important security notes

- Never share or commit `.env` files.
- `.env.example` contains placeholders only.
- Passwords are hashed with bcrypt and are not returned by API responses.
- The frontend keeps the JWT in localStorage and the shared Axios service sends it in the Authorization header.

## Local testing checklist

1. Open `/api/health` and confirm the API responds.
2. Register a new user from the website and log in.
3. Add a Notes Hub resource and refresh the page; it should still be present.
4. Add an event and refresh the page; it should still be present.
5. Log in as the seeded admin and test adding, editing, searching and deleting managed resources.
6. Confirm the website shows an error message if the backend is stopped.

Deployment is intentionally not covered in this local setup guide.
