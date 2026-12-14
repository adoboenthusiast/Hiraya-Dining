// Demo-only administrator sign-in. Real authentication needs a secure server.
const ADMIN_SESSION_KEY = "hirayaAdminSession";
const ADMIN_EMAIL = "admin@hiraya.com";
const ADMIN_PASSWORD = "HirayaAdmin24!";

// Check the administrator login form.
const adminLoginForm = document.getElementById("admin-login-form");
if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", event => {
    event.preventDefault();
    const email = adminLoginForm.elements.email.value.trim().toLowerCase();
    const password = adminLoginForm.elements.password.value;
    const feedback = document.getElementById("admin-login-feedback");

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "authorized-admin");
      feedback.textContent = "Admin login successful. Opening reservation records...";
      window.location.href = "admin.html";
    } else {
      feedback.textContent = "Access denied. Only the authorized administrator can sign in.";
    }
  });
}

// Send visitors without an admin session back to the login page.
if (document.body.dataset.page === "admin" &&
  sessionStorage.getItem(ADMIN_SESSION_KEY) !== "authorized-admin") {
  window.location.replace("login.html");
}
