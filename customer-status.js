// Customer booking status reads the persistent localStorage reservation records.
(() => {
  const key = "hiraya-demo-reservations";
  const email = (sessionStorage.getItem("hirayaCustomerEmail") || "").trim().toLowerCase();
  const target = document.getElementById("customer-booking-list");
  const safe = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || "[]") } catch (_) { return [] } };
  const render = () => {
    if (!target) return;
    const records = read().filter(r => (r.email || "").trim().toLowerCase() === email)
      .sort((a, b) => new Date(b.createdAt || b.history?.[0]?.at || 0) - new Date(a.createdAt || a.history?.[0]?.at || 0));
    if (!records.length) {
      target.innerHTML = '<div class="status-empty"><h3>No reservations yet</h3><p>Your bookings will appear here after you submit a reservation. Your booking record will remain saved when you refresh this page.</p><a class="btn btn-gold" href="reservations.html">MAKE A RESERVATION</a></div>';
      return;
    }
    target.innerHTML = records.map(r => {
      const status = r.deleted ? "Deleted by admin" : (r.status || "Pending");
      const cls = status.toLowerCase().replace(/[^a-z]+/g, "-");
      const history = (r.history || []).slice().reverse();
      return `<article class="customer-booking-card">
        <div class="booking-card-head"><div><p class="eyebrow">BOOKING REFERENCE</p><h3>${safe(r.reference)}</h3></div><span class="booking-status ${safe(cls)}">${safe(status)}</span></div>
        <div class="booking-details"><div><small>Branch</small><strong>${safe(r.branch)}</strong></div><div><small>Date & time</small><strong>${safe(r.date)} · ${safe(r.time)}</strong></div><div><small>Guests</small><strong>${safe(r.guests)}</strong></div><div><small>Assigned table</small><strong>${safe(r.table)}</strong></div></div>
        <div class="booking-notice"><strong>Latest update</strong><p>${safe(r.changeNotice || "Your reservation is waiting for review.")}</p></div>
        ${history.length ? `<details><summary>View booking activity</summary><ul>${history.map(item => `<li>${safe(item.message)}${item.at ? ` <small>· ${safe(new Date(item.at).toLocaleString())}</small>` : ""}</li>`).join("")}</ul></details>` : ""}
      </article>`;
    }).join("");
  };
  window.addEventListener("storage", render);
  window.addEventListener("hiraya:reservation-updated", render);
  render();
})();
