class VoiceAgent {
  constructor(options = {}) {
    this.options = options;
    this.history = JSON.parse(localStorage.getItem("cinewave_voice_history") || "[]");
    this.bookingState = JSON.parse(localStorage.getItem("cinewave_voice_state") || "{}");
    this.recognition = null;
    this.status = "ready";
    this.root = null;
  }
  mount(root) {
    this.root = root;
    this.transcript = root.querySelector("#ai-transcript");
    this.statusNode = root.querySelector("#ai-status");
    this.input = root.querySelector("#ai-input");
    this.renderHistory();
    root.querySelector("#ai-mic")?.addEventListener("click", () => this.startListening());
    root.querySelector("#ai-stop")?.addEventListener("click", () => this.stopListening());
    root.querySelector("#ai-form")?.addEventListener("submit", event => {
      event.preventDefault(); const text = this.input.value.trim(); this.input.value = ""; if (text) this.processCommand(text);
    });
    this.setStatus("ready");
    if (location.pathname.endsWith("booking.html")) setTimeout(() => this.applyToBookingPage(), 0);
  }
  setStatus(status) {
    this.status = status;
    if (this.statusNode) { this.statusNode.textContent = status[0].toUpperCase() + status.slice(1); this.statusNode.dataset.state = status; }
  }
  addMessage(text, role = "assistant") {
    this.history.push({ text, role }); this.history = this.history.slice(-30);
    localStorage.setItem("cinewave_voice_history", JSON.stringify(this.history)); this.renderHistory();
  }
  renderHistory() {
    if (this.transcript) this.transcript.innerHTML = this.history.map(item => `<div class="ai-message ${item.role}">${this.escape(item.text)}</div>`).join("") || '<div class="ai-message assistant">Hi! I can find movies and complete bookings. Try “show popular movies”.</div>';
    if (this.transcript) this.transcript.scrollTop = this.transcript.scrollHeight;
  }
  escape(value) { return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
  startListening() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { this.addMessage("Voice recognition is unavailable here. Type your request instead."); return; }
    this.stopListening(); this.recognition = new Recognition(); this.recognition.lang = "en-IN"; this.recognition.interimResults = false;
    this.recognition.onstart = () => this.setStatus("listening");
    this.recognition.onresult = event => this.processCommand(event.results[0][0].transcript);
    this.recognition.onerror = () => { this.setStatus("ready"); this.addMessage("I couldn't hear that. Please try again or type it."); };
    this.recognition.onend = () => { if (this.status === "listening") this.setStatus("ready"); };
    this.recognition.start();
  }
  stopListening() { if (this.recognition) { this.recognition.stop(); this.recognition = null; } this.setStatus("ready"); }
  async processCommand(text) {
    this.addMessage(text, "user"); this.setStatus("thinking");
    const reply = await this.handleCommand(text);
    this.addMessage(reply); this.speak(reply);
  }
  async handleCommand(text) {
    const query = text.toLowerCase().trim(), movies = Storage.getMovies();
    if (/popular|trending|now showing/.test(query)) {
      const list = movies.slice(0, 5).map(movie => movie.title).join(", "); return `Popular at CineWave: ${list}. Say “book” followed by a movie title to begin.`;
    }
    if (/search|find|show movie|movie/.test(query) && !/book/.test(query)) {
      const matches = movies.filter(movie => query.includes(movie.title.toLowerCase()) || query.includes(movie.genre.toLowerCase()));
      return matches.length ? `I found ${matches.map(movie => `${movie.title} (${movie.rating}/10)`).join(", ")}.` : `Currently showing: ${movies.map(movie => movie.title).join(", ")}.`;
    }
    if (/my bookings|booking status|status/.test(query)) {
      const bookings = Storage.getBookings(); return bookings.length ? `You have ${bookings.length} booking${bookings.length > 1 ? "s" : ""}. Latest is ${bookings[0].movieTitle}, ${bookings[0].date}, status ${bookings[0].status}.` : "You have no bookings yet.";
    }
    if (/total|how much|price/.test(query) && location.pathname.endsWith("booking.html")) {
      const summary = document.querySelector("#summary")?.innerText.replace(/\s+/g, " ").trim();
      return summary || "Select tickets and seats first to calculate your total.";
    }
    if (/cancel/.test(query)) return this.cancelBooking();
    if (/confirm|pay/.test(query)) return this.confirmBooking();
    if (/book/.test(query)) {
      const movie = movies.find(item => query.includes(item.title.toLowerCase())) || movies.find(item => query.includes(item.title.split(":")[0].toLowerCase()));
      if (movie) { this.updateBookingState({ movieId: movie.id }); this.updateBookingStateFromText(query); location.href = `booking.html?movie=${movie.id}`; return `Opening booking for ${movie.title}. You can say “two tickets”, a showtime, and seat names.`;
      }
      return "Which movie would you like to book?";
    }
    if (this.updateBookingStateFromText(query)) return "Got it. " + this.bookingSummary();
    return "I can show popular movies, search by genre or title, book tickets, choose seats, confirm, cancel, and check your bookings.";
  }
  updateBookingState(patch) { this.bookingState = { ...this.bookingState, ...patch }; localStorage.setItem("cinewave_voice_state", JSON.stringify(this.bookingState)); }
  updateBookingStateFromText(query) {
    const state = {};
    const numberWords = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
    const quantity = query.match(/\b([1-6])\b/) || Object.keys(numberWords).map(word => query.match(`\\b${word}\\b`)).find(Boolean);
    if (quantity) state.quantity = Number(quantity[1] || numberWords[quantity[0]]);
    const time = query.match(/\b(10|2:30|7:30)\s*(am|pm)?\b/); if (time) state.time = time[0].toUpperCase();
    if (/premium/.test(query)) state.showType = "Premium"; if (/standard/.test(query)) state.showType = "Standard";
    if (/theatre|theater/.test(query)) state.theatre = "CineWave Central";
    if (/today/.test(query)) state.date = new Date().toISOString().slice(0, 10);
    if (/tomorrow/.test(query)) { const date = new Date(); date.setDate(date.getDate() + 1); state.date = date.toISOString().slice(0, 10); }
    const explicitDate = query.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
    if (explicitDate) state.date = `${explicitDate[1]}-${String(explicitDate[2]).padStart(2, "0")}-${String(explicitDate[3]).padStart(2, "0")}`;
    const seats = query.match(/\b[ab][1-8]\b/gi); if (seats) state.seats = seats.map(seat => seat.toUpperCase());
    if (!Object.keys(state).length) return false; this.updateBookingState(state);
    if (location.pathname.endsWith("booking.html")) this.applyToBookingPage(); return true;
  }
  applyToBookingPage() {
    const s = this.bookingState, quantity = document.querySelector("#quantity");
    if (s.date && document.querySelector("#date")) { document.querySelector("#date").value = s.date; }
    if (quantity && s.quantity) { quantity.value = s.quantity; quantity.dispatchEvent(new Event("change")); }
    if (s.time || s.showType) [...document.querySelectorAll("[data-show]")].find(button => (!s.time || button.textContent.toUpperCase().includes(s.time)) && (!s.showType || button.textContent.includes(s.showType)))?.click();
    (s.seats || []).forEach(seat => document.querySelector(`[data-seat="${seat}"]:not(:disabled)`)?.click());
  }
  bookingSummary() { return this.bookingState.quantity ? `${this.bookingState.quantity} ticket${this.bookingState.quantity > 1 ? "s" : ""} selected.` : "Your booking details are saved."; }
  speak(text) { if ("speechSynthesis" in window) { this.setStatus("speaking"); const utterance = new SpeechSynthesisUtterance(text); utterance.onend = () => this.setStatus("ready"); window.speechSynthesis.cancel(); window.speechSynthesis.speak(utterance); } else this.setStatus("ready"); }
  confirmBooking() { document.querySelector("#pay")?.click(); if (document.querySelector("#pay")) return "Booking confirmed. Your ticket is ready."; document.querySelector("#review-button")?.click(); return "I opened the booking review. Say confirm again after checking your details."; }
  cancelBooking() { this.resetConversation(); return "I've cancelled the current voice booking conversation. Your existing bookings are unchanged."; }
  resetConversation() { this.bookingState = {}; this.history = []; localStorage.removeItem("cinewave_voice_state"); localStorage.removeItem("cinewave_voice_history"); this.renderHistory(); this.setStatus("ready"); }
}
window.VoiceAgent = VoiceAgent;
