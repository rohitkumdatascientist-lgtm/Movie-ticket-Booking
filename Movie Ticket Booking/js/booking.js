const bookingApp = document.querySelector("#booking-app");
const selectedMovie = Storage.getMovies().find(m => m.id == new URLSearchParams(location.search).get("movie")) || Storage.getMovies()[0];
let selectedSeats = [], selectedShow;
const today = new Date().toISOString().slice(0, 10);
const seatNames = Array.from({ length: 40 }, (_, i) => `${String.fromCharCode(65 + Math.floor(i / 8))}${i % 8 + 1}`);

function money(value) { return `₹${value.toLocaleString("en-IN")}`; }
function totals() {
  const tickets = selectedSeats.length, subtotal = tickets * (selectedShow?.ticketPrice || selectedMovie.price), fee = Math.round(subtotal * .12);
  return { subtotal, fee, total: subtotal + fee };
}
function paintSummary() {
  const t = totals(), qty = +document.querySelector("#quantity").value;
  localStorage.setItem("cinewave_selected_seats", JSON.stringify(selectedSeats));
  document.querySelector("#summary").innerHTML = `<h5>Review total</h5>
    <div class="d-flex justify-content-between"><span>${selectedMovie.title} × ${selectedSeats.length}</span><span>${money(t.subtotal)}</span></div>
    <div class="d-flex justify-content-between text-secondary"><span>Convenience fee (12%)</span><span>${money(t.fee)}</span></div><hr>
    <div class="d-flex justify-content-between h5"><span>Total</span><span class="text-warning">${money(t.total)}</span></div>`;
  document.querySelector("#seat-count").textContent = `${selectedSeats.length} of ${qty} tickets selected`;
  document.querySelector("#review-button").disabled = selectedSeats.length !== qty;
}
function renderSeats() {
  const show = selectedShow, booked = show ? show.bookedSeats : [];
  document.querySelector("#seats").innerHTML = seatNames.map(seat => `<button class="seat ${booked.includes(seat) ? "taken" : ""}" ${booked.includes(seat) ? "disabled" : ""} data-seat="${seat}">${seat}</button>`).join("");
  document.querySelectorAll("[data-seat]").forEach(button => button.onclick = () => {
    const qty = +document.querySelector("#quantity").value, seat = button.dataset.seat;
    if (!selectedSeats.includes(seat) && selectedSeats.length >= qty) return notify(`Select only ${qty} seat${qty > 1 ? "s" : ""}.`);
    selectedSeats = selectedSeats.includes(seat) ? selectedSeats.filter(s => s !== seat) : [...selectedSeats, seat];
    button.classList.toggle("selected"); paintSummary();
  });
}
function showReview() {
  const name = document.querySelector("#name").value.trim(), email = document.querySelector("#email").value.trim();
  const phone = document.querySelector("#phone").value.trim(), date = document.querySelector("#date").value;
  const quantity = +document.querySelector("#quantity").value;
  const availableSeats = selectedShow ? selectedShow.capacity - selectedShow.bookedSeats.length : 0;
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[0-9+\-\s]{10,15}$/.test(phone)) return notify("Enter a valid name, email and phone number.");
  if (!date || date < today) return notify("Please choose today or a future date.");
  if (quantity > availableSeats) return notify(`Not enough seats available. Only ${availableSeats} remain.`);
  if (!selectedSeats.length || !selectedShow) return notify("Choose a show and available seats.");
  localStorage.setItem("cinewave_customer", JSON.stringify({ name, email, phone }));
  document.querySelector("#review").innerHTML = `<h3>Review your booking</h3><p>${name} · ${email} · ${phone}</p>
    <p><strong>${selectedMovie.title}</strong><br>${date} · ${selectedShow.time} · ${selectedShow.theatre} · ${selectedShow.screen}<br>${selectedShow.showType} · ${money(selectedShow.ticketPrice)} per ticket<br>Seats: ${selectedSeats.join(", ")}</p>
    <p class="h4 text-warning">${money(totals().total)}</p><button id="pay" class="btn btn-warning w-100">Confirm & pay</button>`;
  document.querySelector("#review").classList.remove("d-none"); document.querySelector("#details").classList.add("d-none");
  document.querySelector("#pay").onclick = () => {
    const now = Date.now(), t = totals(), booking = {
      bookingId: `CW-${now.toString().slice(-7)}`, caseId: `CASE-${now.toString().slice(-8)}`, ticketId: `TKT-${now.toString().slice(-8)}`,
      movieId: selectedMovie.id, movieTitle: selectedMovie.title, showId: selectedShow.id, date, show: selectedShow.time,
      theatre: selectedShow.theatre, showType: selectedShow.showType, ticketPrice: selectedShow.ticketPrice, screen: selectedShow.screen,
      seats: selectedSeats, name, customer: name, email, phone, subtotal: t.subtotal, fee: t.fee, total: t.total,
      status: "Confirmed", queue: selectedSeats.length >= 4 ? "PremiumShowQueue" : "StandardShowQueue",
      sla: { created: new Date(now).toISOString().slice(0, 10), goalDate: new Date(now + 86400000).toISOString().slice(0, 10), deadline: new Date(now + 172800000).toISOString().slice(0, 10), status: "On Track" },
      notification: { type: "BOOKING_CONFIRMED", recipient: email, sentAt: new Date().toISOString(), message: "Your movie ticket booking has been successfully confirmed.", caseId: `CASE-${now.toString().slice(-8)}`, movie: selectedMovie.title, date, time: selectedShow.time, seats: selectedSeats, total: t.total }
    };
    Storage.saveBooking(booking); location.href = `confirmation.html?id=${booking.bookingId}`;
  };
}
function initBooking() {
  const shows = Storage.getShows().filter(s => s.movieId === selectedMovie.id);
  selectedShow = shows[0];
  try {
    const customer = JSON.parse(localStorage.getItem("cinewave_customer") || "null");
    if (customer) setTimeout(() => {
      document.querySelector("#name").value = customer.name || "";
      document.querySelector("#email").value = customer.email || "";
      document.querySelector("#phone").value = customer.phone || "";
    }, 0);
  } catch {
    localStorage.removeItem("cinewave_customer");
  }
  bookingApp.innerHTML = `<div id="details"><a href="movies.html" class="text-warning">← Back to movies</a><h1 class="mt-3">${selectedMovie.title}</h1>
    <p class="text-secondary">${selectedMovie.genre} · ${selectedMovie.year} · ${selectedMovie.description}</p>
    <div class="card panel p-4 mb-3"><div class="row g-3"><div class="col-md-4"><label>Your name</label><input id="name" class="form-control bg-dark text-white border-secondary" required></div>
    <div class="col-md-4"><label>Email</label><input id="email" type="email" class="form-control bg-dark text-white border-secondary" required></div><div class="col-md-4"><label>Phone</label><input id="phone" class="form-control bg-dark text-white border-secondary" placeholder="10-15 digits" required></div>
    <div class="col-md-4"><label>Date</label><input id="date" type="date" min="${today}" value="${today}" class="form-control bg-dark text-white border-secondary"></div>
    <div class="col-md-4"><label>Tickets</label><select id="quantity" class="form-select bg-dark text-white border-secondary">${[1,2,3,4,5,6].map(n => `<option>${n}</option>`).join("")}</select></div>
    <div class="col-12"><label>Showtime, theatre and ticket type</label><div id="shows" class="row g-2">${shows.map((s, i) => `<div class="col-md-6"><button type="button" class="btn show w-100 text-start ${i ? "btn-outline-light" : "btn-warning"}" data-show="${s.id}">${s.time} · ${s.showType}<br><small>${s.theatre} · ${money(s.ticketPrice)} · ${s.capacity - s.bookedSeats.length} seats left</small></button></div>`).join("")}</div></div></div></div>
    <div class="card panel p-4 text-center"><div class="screen"></div><small class="text-secondary">SCREEN</small><div id="seats" class="my-3"></div><p id="seat-count" class="text-secondary"></p></div>
    <div class="card panel p-4 mt-3"><div id="summary"></div><button id="review-button" class="btn btn-warning w-100">Review booking</button></div></div>
    <div id="review" class="card panel p-4 d-none"></div>`;
  document.querySelectorAll("[data-show]").forEach(button => button.onclick = () => { selectedShow = shows.find(s => s.id === button.dataset.show); selectedSeats = []; document.querySelectorAll(".show").forEach(b => b.className = "btn btn-outline-light"); button.className = "btn btn-warning"; renderSeats(); paintSummary(); });
  document.querySelector("#quantity").onchange = () => { selectedSeats = []; renderSeats(); paintSummary(); };
  document.querySelector("#review-button").onclick = showReview; renderSeats(); paintSummary();
}
initBooking();
