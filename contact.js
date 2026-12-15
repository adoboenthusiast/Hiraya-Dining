// Customer contact form and in-account conversation inbox.
(() => {
  const contactForm = document.getElementById("contact-form");
  const inbox = document.getElementById("customer-message-inbox");
  const INQUIRY_KEY = "hiraya-customer-inquiries";
  const signedInEmail = () => (sessionStorage.getItem("hirayaCustomerEmail") || "").trim().toLowerCase();
  const signedInName = () => (sessionStorage.getItem("hirayaCustomerName") || "").trim();
  const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const read = () => { try { return JSON.parse(localStorage.getItem(INQUIRY_KEY) || "[]"); } catch (_) { return []; } };

  function renderInbox() {
    if (!inbox) return;
    const email = signedInEmail();
    const messages = read().filter(item => (item.email || "").trim().toLowerCase() === email)
      .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
    if (!messages.length) {
      inbox.innerHTML = '<div class="customer-inbox-empty"><h3>No messages yet</h3><p>Your submitted questions and complaints, including replies from HIRAYA DINING, will appear here.</p></div>';
      return;
    }
    inbox.innerHTML = messages.map(item => {
      const replies = item.replies || [];
      return `<article class="customer-message-card">
        <div class="customer-message-heading"><div><span class="eyebrow">QUESTION / COMPLAINT</span><h3>${safe(item.subject || "General inquiry")}</h3></div><span class="customer-message-status">${safe(item.status || "New")}</span></div>
        <p class="customer-message-date">Sent ${safe(item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "")}</p>
        <div class="customer-message-body">${safe(item.message)}</div>
        <div class="customer-replies"><h4>HIRAYA DINING REPLIES</h4>
          ${replies.length ? replies.map(reply => `<div class="customer-reply"><p>${safe(reply.message)}</p><small>${safe(reply.sentAt ? new Date(reply.sentAt).toLocaleString() : "Reply")}</small></div>`).join("") : '<p class="customer-no-reply">No reply yet. Our team will respond here.</p>'}
        </div>
      </article>`;
    }).join("");
  }

  if (contactForm) {
    if (contactForm.elements.email && signedInEmail()) {
      contactForm.elements.email.value = signedInEmail();
      contactForm.elements.email.readOnly = true;
    }
    if (contactForm.elements.name && signedInName()) {
      contactForm.elements.name.value = signedInName();
    }
    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      if (sessionStorage.getItem("hirayaCustomerSession") !== "signed-in") {
        sessionStorage.setItem("hirayaCustomerReturn", "contact.html");
        window.location.href = "customer-login.html";
        return;
      }
      if (!contactForm.reportValidity()) return;
      const data = new FormData(contactForm);
      const name = signedInName() || String(data.get("name") || "").trim();
      const email = signedInEmail() || String(data.get("email") || "").trim().toLowerCase();
      const subject = String(data.get("subject") || "").trim() || "General inquiry";
      const message = String(data.get("message") || "").trim();
      if (!name || !email || !message) return;
      const inquiries = read();
      const reference = "HDC-" + Date.now().toString(36).toUpperCase();
      inquiries.unshift({ reference, name, email, subject, message, submittedAt: new Date().toISOString(), status: "New", replies: [] });
      localStorage.setItem(INQUIRY_KEY, JSON.stringify(inquiries));
      window.dispatchEvent(new Event("hiraya:inquiries-updated"));
      const feedback = document.getElementById("contact-feedback");
      if (feedback) feedback.textContent = "Your message has been sent. You can read HIRAYA DINING's reply below in My Messages.";
      contactForm.reset();
      renderInbox();
    });
  }
  window.addEventListener("storage", event => { if (!event.key || event.key === INQUIRY_KEY) renderInbox(); });
  window.addEventListener("hiraya:inquiries-updated", renderInbox);
  renderInbox();
})();
