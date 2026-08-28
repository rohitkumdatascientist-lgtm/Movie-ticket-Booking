document.addEventListener("DOMContentLoaded", () => {
  document.querySelector("#nav")?.insertAdjacentHTML("afterbegin", `
    <nav class="navbar navbar-expand-lg navbar-dark">
      <div class="container">
        <a class="navbar-brand text-warning" href="index.html"><i class="fa-solid fa-clapperboard me-2"></i>CineWave</a>
        <button class="navbar-toggler" aria-label="Toggle navigation"><span class="navbar-toggler-icon"></span></button>
        <div id="menu" class="collapse navbar-collapse">
          <div class="navbar-nav ms-auto align-items-lg-center">
            <a class="nav-link" href="index.html">Home</a><a class="nav-link" href="movies.html">Movies</a>
            <a class="nav-link" href="index.html#shows">Shows</a><a class="nav-link" href="index.html#about">About</a>
            <a class="nav-link" href="index.html#contact">Contact</a><a class="nav-link" href="bookings.html">My bookings</a>
            <a class="nav-link" href="admin.html">Admin</a>
            <button class="btn btn-sm btn-outline-light ms-lg-2" id="login-button" type="button">Login</button>
            <button class="btn btn-sm btn-warning ms-lg-2" id="register-button" type="button">Register</button>
            <button class="btn btn-sm btn-outline-warning ms-lg-2" id="notifications" type="button"><i class="fa-regular fa-bell"></i> Notifications</button>
          </div>
        </div>
      </div>
    </nav>
  `);
  document.querySelector(".navbar-toggler")?.addEventListener("click", () => document.querySelector("#menu").classList.toggle("show"));
  document.querySelector("#notifications")?.addEventListener("click", () => {
    const notifications = JSON.parse(localStorage.getItem("cinewave_notifications") || "[]");
    notify(notifications[0]?.message || "No new notifications.");
  });
  const authModal = document.createElement("div");
  authModal.id = "auth-modal";
  authModal.className = "auth-modal d-none";
  authModal.innerHTML = `<div class="auth-card panel card p-4">
    <button class="btn-close btn-close-white ms-auto" id="auth-close" aria-label="Close"></button>
    <h3 id="auth-title">Welcome back</h3><p id="auth-subtitle" class="text-secondary">Log in to manage your CineWave bookings.</p>
    <form id="auth-form"><div id="auth-name-wrap" class="mb-3 d-none"><label for="auth-name">Full name</label><input id="auth-name" class="form-control" autocomplete="name"></div>
    <div class="mb-3"><label for="auth-email">Email</label><input id="auth-email" type="email" class="form-control" autocomplete="email" required></div>
    <div class="mb-3"><label for="auth-password">Password</label><input id="auth-password" type="password" class="form-control" minlength="6" autocomplete="current-password" required></div>
    <button class="btn btn-warning w-100" id="auth-submit">Log in</button></form>
    <button class="btn btn-link link-warning w-100 mt-2" id="auth-switch" type="button">Need an account? Register</button>
  </div>`;
  document.body.append(authModal);
  let authMode = "login";
  const openAuth = mode => {
    authMode = mode; authModal.classList.remove("d-none");
    document.querySelector("#auth-title").textContent = mode === "login" ? "Welcome back" : "Create your account";
    document.querySelector("#auth-subtitle").textContent = mode === "login" ? "Log in to manage your CineWave bookings." : "Register to save your details and bookings.";
    document.querySelector("#auth-name-wrap").classList.toggle("d-none", mode === "login");
    document.querySelector("#auth-submit").textContent = mode === "login" ? "Log in" : "Register";
    document.querySelector("#auth-switch").textContent = mode === "login" ? "Need an account? Register" : "Already registered? Log in";
  };
  document.querySelector("#login-button").onclick = () => openAuth("login");
  document.querySelector("#register-button").onclick = () => openAuth("register");
  document.querySelector("#auth-close").onclick = () => authModal.classList.add("d-none");
  document.querySelector("#auth-switch").onclick = () => openAuth(authMode === "login" ? "register" : "login");
  document.querySelector("#auth-form").onsubmit = event => {
    event.preventDefault();
    const email = document.querySelector("#auth-email").value.trim().toLowerCase();
    const password = document.querySelector("#auth-password").value;
    const users = JSON.parse(localStorage.getItem("cinewave_users") || "[]");
    if (authMode === "register") {
      const name = document.querySelector("#auth-name").value.trim();
      if (!name) return notify("Enter your full name.");
      if (users.some(user => user.email === email)) return notify("An account with this email already exists.");
      users.push({ name, email, password }); localStorage.setItem("cinewave_users", JSON.stringify(users));
      localStorage.setItem("cinewave_user", JSON.stringify({ name, email })); authModal.classList.add("d-none"); updateAuthNav(); notify("Account created successfully.");
    } else {
      const user = users.find(item => item.email === email && item.password === password);
      if (!user) return notify("Incorrect email or password.");
      localStorage.setItem("cinewave_user", JSON.stringify({ name: user.name, email: user.email })); authModal.classList.add("d-none"); updateAuthNav(); notify(`Welcome back, ${user.name}.`);
    }
  };
  function updateAuthNav() {
    const user = JSON.parse(localStorage.getItem("cinewave_user") || "null");
    const login = document.querySelector("#login-button"), register = document.querySelector("#register-button");
    if (!user) return;
    login.textContent = user.name; login.onclick = () => notify(`Signed in as ${user.email}.`);
    register.textContent = "Logout"; register.className = "btn btn-sm btn-outline-danger ms-lg-2";
    register.onclick = () => { localStorage.removeItem("cinewave_user"); location.reload(); };
  }
  updateAuthNav();
  if (!document.querySelector("footer")) {
    document.body.insertAdjacentHTML("beforeend", '<footer class="container py-4 mt-5 border-top border-secondary text-secondary small"><strong>CineWave Entertainment</strong><br>Your movie. Your seat. Your experience.<br>© 2026 CineWave Entertainment. All Rights Reserved.</footer>');
  }
  addAiAssistant();
});

function notify(message) {
  const toast = document.createElement("div");
  toast.className = "alert alert-warning position-fixed bottom-0 end-0 m-3 shadow";
  toast.textContent = message;
  document.querySelector("#toast-container")?.append(toast);
  setTimeout(() => toast.remove(), 3000);
}

function addAiAssistant() {
  const assistant = document.createElement("section");
  assistant.id = "ai-assistant";
  assistant.innerHTML = `<button id="ai-toggle" class="ai-toggle" aria-label="Open Talk to CineWave AI"><i class="fa-solid fa-wand-magic-sparkles"></i></button>
    <div id="ai-panel" class="ai-panel panel card d-none" role="dialog" aria-label="Talk to CineWave AI">
      <div class="d-flex justify-content-between align-items-center mb-2"><div class="ai-heading"><span class="ai-avatar">CW</span><div><strong>Talk to CineWave AI</strong><small id="ai-status" class="d-block text-secondary">Ready</small></div></div><button id="ai-close" class="btn-close btn-close-white" aria-label="Close"></button></div>
      <div id="ai-transcript" class="ai-messages" aria-live="polite"></div>
      <form id="ai-form" class="input-group mt-3"><input id="ai-input" class="form-control" placeholder="Type a request..." autocomplete="off" aria-label="Message CineWave AI"><button class="btn btn-warning" type="submit" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button><button id="ai-mic" class="btn btn-outline-warning" type="button" aria-label="Start listening"><i class="fa-solid fa-microphone"></i></button><button id="ai-stop" class="btn btn-outline-light" type="button" aria-label="Stop listening"><i class="fa-solid fa-stop"></i></button></form>
    </div>`;
  document.body.append(assistant);
  const panel = document.querySelector("#ai-panel"), input = document.querySelector("#ai-input");
  document.querySelector("#ai-toggle").onclick = () => { panel.classList.toggle("d-none"); if (!panel.classList.contains("d-none")) input.focus(); };
  document.querySelector("#ai-close").onclick = () => panel.classList.add("d-none");
  if (window.VoiceAgent) new VoiceAgent().mount(assistant);
}
