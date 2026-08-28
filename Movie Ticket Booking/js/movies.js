function renderMovies(target, options = {}) {
  const { query = "", filter = "all", limit } = options;
  let items = Storage.getMovies().filter(movie =>
    (filter === "all" || movie.genre.toLowerCase() === filter.toLowerCase()) &&
    movie.title.toLowerCase().includes(query.toLowerCase()));
  if (limit) items = items.slice(0, limit);
  target.innerHTML = items.length ? items.map(movie => `
    <div class="col-sm-6 col-lg-3"><article class="movie-card">
      <img src="${movie.poster}" alt="${movie.title}">
      <div class="body"><div class="d-flex justify-content-between gap-2"><h5>${movie.title}</h5><span class="text-warning">★ ${movie.rating}</span></div>
      <p class="text-secondary">${movie.genre} · ${movie.language} · ${movie.duration} · ${movie.year}</p><p class="small text-secondary">${movie.description}</p>
      <a href="booking.html?movie=${movie.id}" class="btn btn-warning w-100 fw-bold">Book tickets</a>
      <details class="comments mt-3"><summary class="text-warning">Comments (${Storage.getComments(movie.id).length})</summary>
        <div class="comment-list small mt-2">${Storage.getComments(movie.id).slice(0, 3).map(comment => `<p class="mb-2"><strong>${comment.name}</strong>: ${comment.text}</p>`).join("") || '<p class="text-secondary">Be the first to comment.</p>'}</div>
        <form class="comment-form mt-2" data-movie="${movie.id}"><input name="text" class="form-control form-control-sm bg-dark text-white border-secondary" maxlength="240" placeholder="Write a comment" required><button class="btn btn-sm btn-outline-warning mt-2">Post comment</button></form>
      </details></div>
    </article></div>`).join("") : "<p class='text-secondary'>No movies match your search.</p>";
 target.querySelectorAll(".comment-form").forEach(form => form.onsubmit = event => {
   event.preventDefault();
   const text = new FormData(form).get("text").toString().trim();
   if (!text) return notify("Write a comment before posting.");
   const user = JSON.parse(localStorage.getItem("cinewave_user") || "null");
   Storage.addComment({ movieId: Number(form.dataset.movie), name: user?.name || "Guest", text, createdAt: new Date().toISOString() });
   renderMovies(target, options); notify("Comment posted successfully.");
 });
}
