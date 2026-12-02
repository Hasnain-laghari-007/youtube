# YouTube Clone (Full-Stack)

A YouTube-style video platform built with React, Node.js, Express, and MongoDB. The project is under active development.

## Project Status

- Backend authentication, user, video, like, subscription, and watch-history APIs are implemented.
- Frontend login, signup, home feed, video upload, personal profile, channel profile, and watch-page playback are implemented.
- Automatic access-token refresh and route-level authentication redirects are implemented.
- A draft-video cleanup job runs every six hours and removes drafts older than 24 hours.
- History, comments, view tracking, search, and several watch-page actions are not completed yet.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router 7, React Hook Form, Axios, Zustand |
| Backend | Node.js (ES modules), Express 5 |
| Database | MongoDB, Mongoose, aggregation pagination |
| Storage | Cloudinary, Multer |
| Cache | Redis via `ioredis` |
| Security | JWT, bcrypt, HTTP-only cookies, Helmet, CORS, express-rate-limit |

## Implemented Features

### Backend

- Register, login, logout, refresh access tokens, and password changes.
- Update account details and profile images; delete old avatar/cover assets from Cloudinary.
- Delete accounts and fetch the current authenticated user.
- Fetch channel details, subscriber counts, videos, and subscription state.
- Fetch watch history with the channel username for each watched video.
- Upload a video as a draft, then publish it with title, description, and thumbnail.
- Delete owned videos or drafts and clean up their Cloudinary assets.
- Publish and delete videos inside MongoDB transactions.
- Paginate and sort public video feeds.
- Toggle video likes and channel subscriptions with transaction-safe counters.
- Cache the top 10 videos for a user in Redis for two minutes.
- Run scheduled cleanup of abandoned drafts older than 24 hours.
- Apply Helmet, CORS credentials, request rate limiting, centralized error handling, and Cloudinary rollback on failed uploads.

### Frontend

- Responsive navbar, collapsible sidebar, mobile sidebar, and router setup.
- Login and signup forms with validation and toast notifications.
- Automatic initialization and restoration of authenticated user state.
- Axios cookie support and automatic 401 access-token refresh.
- Login redirect back to the requested page after authentication.
- Authentication loaders for upload and profile routes.
- Two-step video upload with:
  - live upload progress;
  - upload cancellation;
  - draft deletion;
  - video and thumbnail previews;
  - JPG, PNG, and WEBP validation;
  - title and thumbnail validation.
- Home feed connected to the paginated video API.
- Personal and public channel profile pages.
- Watch page with video playback and subscription state.
- Reusable video cards, skeleton loaders, view-count formatting, and relative-time formatting.

## Project Structure

```text
youtube/
├── Youtube-Backend/
│   ├── public/temp/
│   └── src/
│       ├── controllers/
│       ├── db/
│       ├── jobs/cleanupDrafts.js
│       ├── middlewares/
│       ├── models/
│       ├── redis/
│       ├── routes/
│       ├── utils/
│       ├── app.js
│       └── index.js
└── youtube-Frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── pages/
        ├── routes/
        ├── store/
        ├── utils/
        ├── App.jsx
        └── main.jsx
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js 20.19+ or 22.12+ and npm
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas)). **Replica set is required** because the API uses transactions (Atlas works out of the box).
- A Redis instance (defaults to `redis://localhost:6379`)
- A free [Cloudinary](https://cloudinary.com/) account

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd <your-repo-folder>
```

### 2. Setup the Backend

```bash
cd Youtube-Backend
npm install
```

Create a `.env` file inside `Youtube-Backend/`:

```env
PORT=5000
MONGODBURI=<your-mongodb-connection-string>   # without a database name, it is added automatically
CORS=http://localhost:5173

ACCESS_TOKEN_SECRET=<long-random-string>
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=<another-long-random-string>
REFRESH_TOKEN_EXPIRY=7d

CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-api-key>
CLOUDINARY_API_SECRET=<your-api-secret>

REDIS_URI=redis://localhost:6379
```

Start the server (runs with nodemon):

```bash
npm start
```

The API will be available at `http://localhost:5000/api/v1`.

### 3. Setup the Frontend

```bash
cd ../youtube-Frontend
npm install
```

Create a `.env` file inside `youtube-Frontend/`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

Other frontend scripts: `npm run build`, `npm run preview`, `npm run lint`.

> **Note:** Auth cookies are set with `httpOnly` and `secure` flags. Modern browsers allow secure cookies on `localhost`, but if you deploy over plain HTTP the cookies will not be stored.

## 📡 API Reference

Base URL: `/api/v1` | 🔒 = requires authentication (JWT via cookie or `Authorization: Bearer <token>`)

### Users — `/users`

| Method | Endpoint                  | Description                                                                                               |
| ------ | ------------------------- | --------------------------------------------------------------------------------------------------------- |
| POST   | `/register-user`          | Register (multipart: `avatar` (required), `coverImage`, plus `username`, `email`, `password`, `fullName`) |
| POST   | `/login`                  | Login with `email` or `username` + `password`                                                             |
| POST   | `/refresh-access-token`   | Get a new access token (uses the refresh token cookie or body)                                            |
| POST   | `/logout` 🔒              | Logout                                                                                                    |
| GET    | `/current-user` 🔒        | Get logged-in user                                                                                        |
| PATCH  | `/update-user-details` 🔒 | Update `fullName`, `username`, or `email`                                                                 |
| PATCH  | `/change-password` 🔒     | Change password (`oldPassword`, `newPassword`)                                                            |
| PATCH  | `/avatar` 🔒              | Update avatar (multipart: `avatar`)                                                                       |
| PATCH  | `/cover-image` 🔒         | Update cover image (multipart: `coverImage`)                                                              |
| GET    | `/channel/:username`      | Channel details (subscribers, videos, `isSubscribed`)                                                     |
| GET    | `/watch-history` 🔒       | Watch history                                                                                             |
| DELETE | `/delete-account` 🔒      | Delete account                                                                                            |

### Videos — `/videos`

| Method | Endpoint                      | Description                                                                         |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------- |
| GET    | `/videoPage`                  | Paginated video feed (`page`, `limit`, `sortBy`, `sortType`)                        |
| POST   | `/upload-video` 🔒            | **Step 1:** upload the video file and create a draft (multipart: `Video`)           |
| PATCH  | `/video/:id` 🔒               | **Step 2:** publish the draft (multipart: `Thumbnail`, plus `title`, `description`) |
| GET    | `/video/:id` 🔒               | Get a single video                                                                  |
| GET    | `/get-current-user-videos` 🔒 | All videos of the logged-in user (with channel `avatar` and `username`)             |
| DELETE | `/delete/:id` 🔒              | Delete a video (also used to discard an unpublished draft)                          |
| GET    | `/top-videos/:id` 🔒          | A user's top 10 videos by views (Redis-cached, 2-minute TTL)                        |

> **Note:** The multipart field names for video uploads are case-sensitive: `Video` and `Thumbnail` (capital first letter).

### Likes — `/likes`

| Method | Endpoint                | Description           |
| ------ | ----------------------- | --------------------- |
| POST   | `/toggle/v/:videoId` 🔒 | Like / unlike a video |

### Subscriptions — `/subscription`

| Method | Endpoint           | Description                                                           |
| ------ | ------------------ | --------------------------------------------------------------------- |
| POST   | `/toggle/v/:id` 🔒 | Subscribe / unsubscribe to a channel (`:id` is the channel's user ID) |

### Response Format

All responses follow the same shape:

```json
{
  "statusCode": 200,
  "message": "Videos fetched successfully",
  "data": {},
  "success": true
}
```

## Roadmap

- [ ] Add a visible logout action and current-user control to the navbar.
- [ ] Put the personal profile page inside the main navbar/sidebar layout.
- [ ] Connect all watch-page like, share, save, and comment controls to APIs/UI.
- [ ] Add comments and comment persistence.
- [ ] Track view counts and update watch history when a video is watched.
- [ ] Add the Watch History page and route.
- [ ] Add video search and trending video features.
- [ ] Implement routes for the Shorts and Subscriptions sidebar placeholders.
- [ ] Filter drafts out of personal and public channel video lists.
- [ ] Display video titles consistently on Home cards.
- [ ] Normalize channel username/avatar fields in video aggregation responses.

## 🔐 Security Notes

- Never commit your `.env` files (backend and frontend). They are already listed in `.gitignore`.
- Never share a zip/archive of the project that includes your `.env` files. If one was shared, rotate the MongoDB, Cloudinary, and JWT secrets.
- Use strong, unique secrets for `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`.

## 👤 Author

**Hasnain Ahmad**

## 📄 License

ISC
