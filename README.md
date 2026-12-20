# Full-Stack Video Sharing Platform

A YouTube-style video platform built with React, Node.js, Express, and MongoDB. The project is under active development.

## Project Status

- Backend authentication, user, video, like, subscription, and watch-history APIs are implemented.
- Frontend login, signup, home feed, video upload, personal profile, channel profile, and watch-page playback are implemented.
- Automatic access-token refresh and route-level authentication redirects are implemented.
- A draft-video cleanup job runs every six hours and removes drafts older than 24 hours.
- Viewers can search published videos by title, description, or channel name, like videos, subscribe to channels, post comments, and revisit their watch history. Sharing and saving are not implemented yet.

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

- Register, login, logout (clears `accessToken` and `refreshToken` httpOnly cookies), refresh access tokens, and password changes.
- Update account details and profile images; delete old avatar/cover assets from Cloudinary.
- Delete accounts and fetch the current authenticated user.
- Fetch channel details, subscriber counts, videos, and subscription state.
- Fetch watch history with the channel username for each watched video.
- Persist comments and include them with their authors when fetching a video.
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
- Visible logout button in the navbar; clears authenticated user state and redirects to login.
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
- Home feed loads the first page from the paginated video API.
- Global search submits from the navbar to a dedicated results page, searches titles, descriptions, and channel names, and supports pagination with loading, error, and no-results states.
- Personal and public channel profile pages.
- Watch page with video playback, likes, channel subscriptions, and comment posting and display.
- Watch History page with a local filter by title, description, or channel.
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

- Node.js 24 (recommended) and npm
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas)). **Replica set is required** because the API uses transactions (Atlas works out of the box).
- A Redis instance (defaults to `redis://localhost:6379`)
- A free [Cloudinary](https://cloudinary.com/) account

### 1. Clone the repository

```bash
git clone https://github.com/Hasnain-laghari-007/youtube.git
cd youtube
```

### 2. Setup the Backend

```bash
cd Youtube-Backend
npm install
node -e "require('node:fs').mkdirSync('public/temp', { recursive: true })"
```

Create a `.env` file inside `Youtube-Backend/`:

```env
PORT=8000
MONGODBURI=<your-mongodb-connection-string>   # without a database name, it is added automatically
CORS=http://localhost:5173

ACCESS_TOKEN_SECRET=<long-random-string>
ACCESS_TOKEN_EXPIRY=1d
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

With the example configuration, the API is available at `http://localhost:8000/api/v1`. If `PORT` is unset, the backend defaults to `5000`; set the frontend API URL to match.

### 3. Setup the Frontend

Open a second terminal in the repository root:

```bash
cd youtube-Frontend
npm install
```

Create a `.env` file inside `youtube-Frontend/`:

```env
VITE_API_URL=http://localhost:8000/api/v1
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
| POST   | `/login`                  | Login with JSON fields `UsernameOrEmail` and `password` |
| POST   | `/refresh-access-token`   | Get a new access token (uses the refresh token cookie or body)                                            |
| POST   | `/logout` 🔒              | Logs out the user by clearing `accessToken` and `refreshToken` httpOnly cookies and terminating the session. |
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
| GET    | `/videoPage`                  | Paginated video feed (`page`, `limit`, `sortBy`, `sortType`); optionally filter with `search_query` to search video titles, descriptions, and channel usernames (case-insensitive) |
| POST   | `/upload-video` 🔒            | **Step 1:** upload the video file and create a draft (multipart: `Video`)           |
| PATCH  | `/video/:id` 🔒               | **Step 2:** publish the draft (multipart: `Thumbnail`, plus `title`, `description`) |
| GET    | `/video/:id`               | Get a video and its comments. Authentication is optional; signed-in requests also update watch history. |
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

### Comments — `/comments`

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/comment` 🔒 | Post a comment using JSON: `{ "comment": { "videoId": "...", "content": "..." } }` |

Comments are retrieved through `GET /videos/video/:id`; comment editing, deletion, and pagination are not implemented.

### Response Format

Example successful API response:

```json
{
  "statusCode": 200,
  "message": "Videos fetched successfully",
  "data": {},
  "success": true
}
```

## Roadmap

### Portfolio demo priorities

- [ ] Block direct watch access to drafts and hide or clearly label drafts on the personal profile. Home and public channel lists already filter drafts.
- [ ] Show titles instead of descriptions on Home cards and add a Load More control.
- [ ] Put the personal profile in the main layout, and add controls to edit video metadata and delete owned videos.
- [ ] Add a copy-link share action and replace or hide placeholder suggestions and the inactive Save button.
- [ ] Seed a live demo with sample videos and channels. Verify guest browsing, searching, and playback on mobile.
- [ ] Check that guests cannot watch drafts and users cannot edit or delete videos they do not own.

### Later improvements

- [ ] Add Shorts, a subscriptions feed, trending, and saved videos.
- [ ] Add comment editing, deletion, and pagination, and a frontend UI for account settings.
- [ ] Normalize channel username and avatar fields across video responses.

## 🔐 Security Notes

- Never commit your `.env` files (backend and frontend). They are already listed in `.gitignore`.
- Never share a zip/archive of the project that includes your `.env` files. If one was shared, rotate the MongoDB, Cloudinary, and JWT secrets.
- Use strong, unique secrets for `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`.
- Logging out clears the `accessToken` and `refreshToken` httpOnly cookies, fully terminating the user session.

## Keeping This Guide Current

When changing a feature, API contract, setup requirement, environment variable, or project structure, update the corresponding README section in the same change. Remove or revise roadmap items when they are implemented, and never add real credentials or secrets to this file.

## 👤 Author

**Hasnain Ahmad**

## 📄 License

ISC
