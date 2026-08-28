/* All demo data lives in localStorage so the site works without a server. */
const Storage = (() => {
  const movies = [
    { id: 1, title: "Avengers: Endgame", genre: "Action", language: "English", duration: "3h 1m", year: 2019, rating: 8.4, poster: "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=700", description: "The Avengers unite for one final mission to reverse the Snap and restore the universe.", price: 250 },
    { id: 2, title: "Interstellar", genre: "Sci-Fi", language: "English", duration: "2h 49m", year: 2014, rating: 8.7, poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=700", description: "A team of explorers travels through a wormhole to find a new home for humanity.", price: 240 },
    { id: 3, title: "Inception", genre: "Thriller", language: "English", duration: "2h 28m", year: 2010, rating: 8.8, poster: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=700", description: "A skilled extractor enters dreams to plant an idea in the mind of a powerful heir.", price: 220 },
    { id: 4, title: "Dangal", genre: "Drama", language: "Hindi", duration: "2h 41m", year: 2016, rating: 8.3, poster: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=700", description: "A former wrestler trains his daughters to become champions and challenge convention.", price: 180 },
    { id: 5, title: "3 Idiots", genre: "Comedy", language: "Hindi", duration: "2h 50m", year: 2009, rating: 8.4, poster: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700", description: "Three college friends discover that friendship, curiosity and courage matter more than grades.", price: 170 },
    { id: 6, title: "Pushpa", genre: "Action", language: "Telugu", duration: "2h 59m", year: 2021, rating: 7.6, poster: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=700", description: "A fearless labourer rises through the red sandalwood smuggling syndicate and earns respect.", price: 200 },
    { id: 7, title: "RRR", genre: "Action", language: "Telugu", duration: "3h 7m", year: 2022, rating: 8.0, poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=700", description: "Two legendary revolutionaries forge an extraordinary friendship while fighting an empire.", price: 230 },
    { id: 8, title: "Gold", genre: "Drama", language: "Hindi", duration: "2h 31m", year: 2018, rating: 7.3, poster: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=700", description: "A determined coach builds an Indian hockey team and dreams of winning Olympic gold.", price: 190 }
  ];
  const shows = movies.flatMap(movie => ["10:00 AM", "2:30 PM", "7:30 PM"].flatMap((time, i) =>
    ["Standard", "Premium"].map((showType, typeIndex) => ({
      id: `${movie.id}-${i + 1}-${typeIndex + 1}`, movieId: movie.id,
      date: new Date().toISOString().slice(0, 10), time, theatre: "CineWave Central",
      showType, ticketPrice: movie.price + (showType === "Premium" ? 80 : 0),
      screen: `Screen ${i + 1}`, capacity: 40, bookedSeats: []
    }))));
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
  function init() {
    const existing = read("cinewave_movies", []);
    const catalogueNeedsMigration = existing.length !== movies.length || existing.some(movie => !movie.language || !movie.duration || !movie.description);
    if (!localStorage.getItem("cinewave_movies") || catalogueNeedsMigration) localStorage.setItem("cinewave_movies", JSON.stringify(movies));
    const existingShows = read("cinewave_shows", []);
    if (!localStorage.getItem("cinewave_shows") || !existingShows.some(show => show.movieId === 8) || !existingShows[0]?.ticketPrice) localStorage.setItem("cinewave_shows", JSON.stringify(shows));
    if (!localStorage.getItem("cinewave_bookings")) localStorage.setItem("cinewave_bookings", "[]");
  }
  function saveBooking(booking) {
    const bookings = read("cinewave_bookings", []);
    bookings.unshift(booking); localStorage.setItem("cinewave_bookings", JSON.stringify(bookings));
    const allShows = read("cinewave_shows", shows), show = allShows.find(s => s.id === booking.showId);
    if (show) show.bookedSeats = [...new Set([...show.bookedSeats, ...booking.seats])];
    localStorage.setItem("cinewave_shows", JSON.stringify(allShows));
    localStorage.setItem("cinewave_last", JSON.stringify(booking));
    const notifications = read("cinewave_notifications", []);
    notifications.unshift({ ...booking.notification, message: "Your movie ticket booking has been successfully confirmed.", caseId: booking.caseId, movie: booking.movieTitle, seats: booking.seats });
    localStorage.setItem("cinewave_notifications", JSON.stringify(notifications));
  }
  return {
    init, getMovies: () => read("cinewave_movies", movies), getShows: () => read("cinewave_shows", shows),
    getBookings: () => read("cinewave_bookings", []), getLast: () => read("cinewave_last", null),
    getComments: movieId => read("cinewave_comments", []).filter(comment => comment.movieId === movieId),
    addComment(comment) {
      const comments = read("cinewave_comments", []);
      comments.unshift(comment);
      localStorage.setItem("cinewave_comments", JSON.stringify(comments));
    },
    saveBooking,     updateBooking(id, patch) {
      const a = read("cinewave_bookings", []), b = a.find(x => x.bookingId === id);
      if (b) Object.assign(b, patch);
      if (b && patch.status === "Cancelled") {
        const allShows = read("cinewave_shows", shows), show = allShows.find(s => s.id === b.showId);
        if (show) show.bookedSeats = show.bookedSeats.filter(seat => !b.seats.includes(seat));
        localStorage.setItem("cinewave_shows", JSON.stringify(allShows));
      }
      localStorage.setItem("cinewave_bookings", JSON.stringify(a));
    },
    reset() { ["cinewave_movies", "cinewave_shows", "cinewave_bookings", "cinewave_last", "cinewave_notifications", "cinewave_comments"].forEach(k => localStorage.removeItem(k)); init(); }
  };
})(); Storage.init(); window.CineWaveStorage = Storage;
