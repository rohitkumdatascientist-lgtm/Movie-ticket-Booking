# CineWave Entertainment

## Project Description

CineWave is a responsive, dark cinematic movie-ticket booking management website. It runs entirely in the browser and uses LocalStorage to simulate movies, shows, seat availability, bookings, notifications, and admin operations.

## Features

- Movie catalogue with search and genre filters
- Movie, theatre, show date, show time, show type, price, and availability selection
- Standard and Premium shows with separate processing queues
- Interactive available, selected, and booked seat states
- Customer details validation and future-date validation
- Automatic ticket subtotal, 12% convenience fee, and total
- Booking review, confirmation IDs, printable ticket, and downloadable booking JSON
- My Bookings dashboard with view and cancellation actions
- Admin dashboard with metrics, booking actions, availability, revenue, queue, SLA, and priority
- Simulated in-app notifications stored in LocalStorage
- LocalStorage-based demo login, registration, and logout
- CineWave AI assistant with text chat, voice input, and spoken replies
- Per-movie comments stored in LocalStorage
- Responsive Bootstrap 5 layout with Font Awesome and Google Fonts

## Technology Used

HTML5, CSS3, Bootstrap 5, JavaScript ES6+, LocalStorage, Font Awesome, Google Fonts, and Unsplash poster artwork.

## Project Structure

```text
cinewave-movie-booking/
├── index.html
├── movies.html
├── booking.html
├── confirmation.html
├── bookings.html
├── admin.html
├── css/style.css
├── js/app.js
├── js/config.js
├── js/api.js
├── js/voiceAgent.js
├── js/storage.js
├── js/movies.js
├── js/booking.js
├── js/admin.js
└── assets/
    ├── images/
    └── icons/
```

## How to Run

1. Open this project folder in VS Code.
2. Install the **Live Server** extension.
3. Open `index.html`.
4. Right-click and select **Open with Live Server**.

No backend, database, build step, or package installation is required for the current Live Server demo.

### TMDB and voice setup

The floating **Talk to CineWave AI** panel works from the local catalogue without an API key. To optionally enable TMDB helpers, set `tmdbToken` in `js/config.js` to a TMDB v4 read token (preferably use a server proxy in production). Never commit a secret or expose a server API key in frontend code. `CineWaveApi.search()`, `popular()`, and `details()` gracefully fail when no token is configured.

Browser voice recognition and speech synthesis require permission, a microphone, and usually a secure context (`https://` or `localhost`). If recognition is unavailable, use the accessible text field and send button. Try “show popular movies”, “book Inception”, “two tickets premium”, “seat A3”, “confirm”, or “my bookings”.

## MongoDB Configuration

The future backend connection URL is configured in `.env.example`:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DATABASE=cinewave
```

The server-side placeholder is in `config/database.js`. The frontend intentionally continues using LocalStorage because browsers must not connect directly to MongoDB. When a backend is added, copy `.env.example` to `.env`, install the MongoDB driver, and load the configuration from the server only.

## Booking Workflow

Choose a movie, select a show and date, enter customer details, choose ticket quantity, select matching available seats, review the calculated total, and confirm. CineWave stores the booking, allocates the seats, generates Case/Ticket/Booking IDs, and creates a notification.

## Admin Dashboard

Open `admin.html` to review total, pending, confirmed, cancelled, available-seat, and revenue metrics. Staff can view, confirm, cancel, or update bookings. Each booking shows its PremiumShowQueue or StandardShowQueue assignment and SLA dates.

## LocalStorage Implementation

The application stores movie data, show data, booked seats, customer bookings, the latest booking, and notifications under `cinewave_*` LocalStorage keys. Use **Reset demo data** on the admin page to clear the simulated data.

Authentication is also simulated in LocalStorage under `cinewave_users` and `cinewave_user`. Passwords are stored only for this frontend demo; use a backend with hashed passwords for production.

## AI Assistant API

The floating CineWave AI assistant sends chat requests to `POST /api/chat` when a backend is available. The request contains the user's message and a compact movie catalogue. Configure an OpenAI-compatible API in the backend only; never put an API key in frontend JavaScript. When running with Live Server alone, the assistant uses a local movie-aware fallback and browser speech synthesis.

## Future Improvements

- Add a real authentication service and backend API
- Integrate payment processing and email/SMS notifications
- Add theatre management, richer reports, and server-side seat locking
- Replace remote poster URLs with optimized local assets

## Screenshots Section

Run the project with Live Server and capture screenshots of the home page, booking flow, confirmation card, and admin dashboard here.

## Author

CineWave Entertainment demo project.
