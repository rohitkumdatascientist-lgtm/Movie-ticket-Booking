function drawAdmin() {
  const bookings = Storage.getBookings();
  const available = Storage.getShows().reduce((total, show) => total + show.capacity - show.bookedSeats.length, 0);
  const revenue = bookings.filter(b => b.status !== "Cancelled").reduce((sum, b) => sum + b.total, 0);
  const stats = [["Total", bookings.length], ["Pending", bookings.filter(b => b.status === "Pending").length], ["Confirmed", bookings.filter(b => b.status === "Confirmed").length], ["Cancelled", bookings.filter(b => b.status === "Cancelled").length], ["Available Seats", available], ["Revenue", `₹${revenue.toLocaleString("en-IN")}`]];
  document.querySelector("#stats").innerHTML = stats.map(([label, value]) => `<div class="col-6 col-lg-2"><div class="card panel p-3 h-100"><small class="text-secondary">${label}</small><h3 class="mt-2">${value}</h3></div></div>`).join("");
  document.querySelector("#queue").innerHTML = bookings.length ? bookings.map(b => {
    const deadline = b.sla?.deadline ? new Date(`${b.sla.deadline}T23:59:59`) : null;
    const goal = b.sla?.goalDate ? new Date(`${b.sla.goalDate}T23:59:59`) : null;
    const missed = deadline && Date.now() > deadline.getTime(), approaching = goal && Date.now() > goal.getTime() && !missed;
    const sla = b.sla ? `Created ${b.sla.created} · Goal ${b.sla.goalDate} · Deadline ${b.sla.deadline}` : "-";
    return `<tr><td>${b.bookingId}<br><small>${b.caseId} / ${b.ticketId}</small></td><td>${b.movieTitle}<br>${b.date} ${b.show}<br>${b.theatre} · ${b.showType} · ₹${b.ticketPrice}</td><td>${b.name}<br>${b.email}<br>${b.phone}</td><td>${b.status}</td><td>${b.queue}<br><small>${sla}</small><br><span class="${missed ? "text-danger fw-bold" : approaching ? "text-warning fw-bold" : "text-success"}">${missed ? "HIGH · Deadline Missed" : approaching ? "Approaching Deadline" : "On Track"}</span></td><td class="text-nowrap"><button class="btn btn-sm btn-outline-light action" data-action="view" data-id="${b.bookingId}">View</button> <button class="btn btn-sm btn-success action" data-action="confirm" data-id="${b.bookingId}">Confirm</button> <button class="btn btn-sm btn-outline-danger action" data-action="cancel" data-id="${b.bookingId}">Cancel</button> <button class="btn btn-sm btn-warning action" data-action="update" data-id="${b.bookingId}">Update</button></td></tr>`;
  }).join("") : "<tr><td colspan='6' class='text-secondary'>No bookings in queue.</td></tr>";
  document.querySelectorAll(".action").forEach(button => button.onclick = () => {
    const booking = bookings.find(b => b.bookingId === button.dataset.id), action = button.dataset.action;
    if (action === "view") return notify(`${booking.name}: ${booking.seats.join(", ")} · Ticket ${booking.ticketId}`);
    if (action === "update") return notify(`Update form ready for ${booking.bookingId}`);
    Storage.updateBooking(booking.bookingId, { status: action === "cancel" ? "Cancelled" : "Confirmed" }); drawAdmin(); notify(`Booking ${booking.bookingId} updated.`);
  });
}
drawAdmin();
document.querySelector("#reset")?.addEventListener("click", () => { Storage.reset(); drawAdmin(); notify("Demo data reset."); });
