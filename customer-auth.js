// Front-end demo customer accounts. Credentials are stored in this browser only.
const CUSTOMER_SESSION_KEY = "hirayaCustomerSession";
const CUSTOMER_RETURN_KEY = "hirayaCustomerReturn";
const CUSTOMER_ACCOUNTS_KEY = "hirayaCustomerAccounts";

function requireCustomerLogin(targetPage) {
  if (sessionStorage.getItem(CUSTOMER_SESSION_KEY) === "signed-in") return true;
  sessionStorage.setItem(CUSTOMER_RETURN_KEY, targetPage);
  window.location.href = "customer-login.html";
  return false;
}

const customerLoginForm = document.getElementById("customer-login-form");
if (customerLoginForm) {
  let authMode = "register";
  const nameField = document.getElementById("customer-name-field");
  const heading = document.getElementById("customer-auth-heading");
  const submit = document.getElementById("customer-auth-submit");
  const feedback = document.getElementById("customer-login-feedback");
  const loginTab = document.getElementById("show-customer-login");
  const registerTab = document.getElementById("show-customer-register");

  function setMode(mode) {
    authMode = mode;
    const registering = mode === "register";
    nameField.hidden = !registering;
    customerLoginForm.elements.name.required = registering;
    customerLoginForm.elements.password.autocomplete = registering ? "new-password" : "current-password";
    heading.textContent = registering ? "Create your account" : "Welcome back";
    submit.textContent = registering ? "CREATE ACCOUNT" : "LOG IN";
    loginTab.className = registering ? "btn btn-dark" : "btn btn-gold";
    registerTab.className = registering ? "btn btn-gold" : "btn btn-dark";
    feedback.textContent = registering ? "Just enter your name, email, and password to register." : "Enter the email and password you used when creating your account.";
  }
  loginTab.addEventListener("click", () => setMode("login"));
  registerTab.addEventListener("click", () => setMode("register"));
  setMode("register");

  customerLoginForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!customerLoginForm.reportValidity()) return;
    const name = customerLoginForm.elements.name.value.trim();
    const email = customerLoginForm.elements.email.value.trim().toLowerCase();
    const password = customerLoginForm.elements.password.value;
    let accounts = [];
    try { accounts = JSON.parse(localStorage.getItem(CUSTOMER_ACCOUNTS_KEY) || "[]"); } catch (_) { accounts = []; }

    if (!email || password.length < 6) {
      feedback.textContent = "Please enter a valid email and a password with at least 6 characters.";
      return;
    }

    if (authMode === "register") {
      if (!name) { feedback.textContent = "Please enter your full name."; return; }
      if (accounts.some(account => account.email === email)) {
        feedback.textContent = "An account with this email already exists. Choose LOG IN instead.";
        setMode("login");
        return;
      }
      accounts.push({ name, email, password });
      localStorage.setItem(CUSTOMER_ACCOUNTS_KEY, JSON.stringify(accounts));
      customerLoginForm.elements.name.value = "";
      customerLoginForm.elements.email.value = email;
      customerLoginForm.elements.password.value = "";
      setMode("login");
      feedback.textContent = "Account created successfully! Please log in using your email and password to continue.";
    } else {
      const account = accounts.find(item => item.email === email && item.password === password);
      if (!account) { feedback.textContent = "Account not found or password is incorrect. Please try again or create an account."; return; }
      signIn(account);
    }
  });

  function signIn(account) {
    sessionStorage.setItem(CUSTOMER_SESSION_KEY, "signed-in");
    sessionStorage.setItem("hirayaCustomerName", account.name);
    sessionStorage.setItem("hirayaCustomerEmail", account.email);
    const returnPage = sessionStorage.getItem(CUSTOMER_RETURN_KEY) || "reservations.html";
    sessionStorage.removeItem(CUSTOMER_RETURN_KEY);
    window.location.href = returnPage;
  }
}

function addCustomerSignOut() {
  if (sessionStorage.getItem(CUSTOMER_SESSION_KEY) !== "signed-in") return;
  const nav = document.querySelector(".nav-links");
  if (!nav || nav.querySelector("[data-customer-logout]")) return;
  const button = document.createElement("a");
  button.href = "#";
  button.textContent = "LOG OUT";
  button.dataset.customerLogout = "true";
  button.addEventListener("click", event => {
    event.preventDefault();
    sessionStorage.removeItem(CUSTOMER_SESSION_KEY);
    sessionStorage.removeItem("hirayaCustomerName");
    sessionStorage.removeItem("hirayaCustomerEmail");
    window.location.href = "index.html";
  });
  nav.appendChild(button);
}
addCustomerSignOut();
