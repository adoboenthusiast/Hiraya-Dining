// Build the same navigation and footer on every page.
// Shared navigation, footer, mobile menu, and smooth scrolling.
// Shared navigation, footer, and small site-wide interactions.
const navItems = [["Home", "index.html"], ["About", "about.html"], ["Menu", "menu.html"], ["Reviews", "reviews.html"], ["Contact", "contact.html"], ["Customer Login", "customer-login.html"], ["Admin Login", "login.html"]];
const signedIn = sessionStorage.getItem("hirayaCustomerSession") === "signed-in";
const header = document.getElementById("site-header");
if (header) {
    const current = document.body.dataset.page;
    const accountLinks = signedIn
        ? `<a class="my-reservations-nav" href="reservations.html" id="my-reservations-nav">MY RESERVATIONS</a><a class="check-status-nav" href="my-reservations.html" id="check-status-nav">CHECK STATUS <span class="reservation-nav-status" id="reservation-nav-status">VIEW BOOKINGS</span></a>`
        : `<a class="my-reservations-nav" href="reservations.html" id="my-reservations-nav">MY RESERVATIONS</a><a class="check-status-nav" href="my-reservations.html" id="check-status-nav">CHECK STATUS</a>`;
    header.innerHTML = `<header class="site-header"><a class="brand" href="index.html">HIRAYA<small>DINING</small></a><button class="nav-toggle" aria-label="Toggle navigation">☰</button><nav class="nav-links">${navItems.filter(([n]) => n !== "Customer Login" && n !== "Admin Login").map(([n, u]) => `<a class="${current === n.toLowerCase() ? 'active' : ''}" href="${u}">${n.toUpperCase()}</a>`).join("")}${accountLinks}${signedIn ? '' : '<a class="admin-login-nav" href="login.html">ADMIN LOGIN</a>'}</nav></header>`;
    header.querySelector(".nav-toggle").addEventListener("click", () => header.querySelector(".nav-links").classList.toggle("open"));
    if (!signedIn) {
        for (const [id, target] of [["my-reservations-nav", "reservations.html"], ["check-status-nav", "my-reservations.html"]]) {
            document.getElementById(id).addEventListener("click", event => { event.preventDefault(); sessionStorage.setItem("hirayaCustomerReturn", target); window.location.href = "customer-login.html"; });
        }
    }
    const statusPill = document.getElementById("reservation-nav-status");
    function refreshReservationBadge() {
        if (!statusPill) return;
        const email = (sessionStorage.getItem("hirayaCustomerEmail") || "").toLowerCase();
        let records = []; try { records = JSON.parse(localStorage.getItem("hiraya-demo-reservations") || "[]"); } catch (_) { }
        const mine = records.filter(r => (r.email || "").toLowerCase() === email && !r.deleted);
        const pending = mine.filter(r => (r.status || "Pending") === "Pending").length;
        const latest = mine.length ? mine[0] : null;
        statusPill.textContent = latest ? (pending ? `${pending} PENDING` : String(latest.status || "PENDING").toUpperCase()) : "VIEW BOOKINGS";
    }
    refreshReservationBadge();
    window.addEventListener("storage", refreshReservationBadge);
    window.addEventListener("hiraya:reservation-updated", refreshReservationBadge);
}
const footer = document.getElementById("site-footer");
if (footer) footer.innerHTML = `<footer class="site-footer"><div class="footer-top"><div><div class="footer-brand">HIRAYA DINING</div><p class="eyebrow gold">A TASTE OF HERITAGE, A TOUCH OF ELEGANCE.</p></div><div class="footer-links">${navItems.map(([n, u]) => `<a href="${u}">${n.toUpperCase()}</a>`).join("")}</div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} HIRAYA DINING · DCIT24 • PROJECT</span><span>VERMOSA · BGC</span></div></footer>`;
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => { const el = document.querySelector(a.getAttribute("href")); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "smooth" }); } }));