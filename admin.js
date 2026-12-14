// Reservation management: Insert, retrieve, modify, and delete booking records.
const ADMIN_KEY = "hirayaAdminSession";
const RESERVATION_KEY = "hiraya-demo-reservations";
const TABLE_CHOICES = ["Table 01", "Table 02", "Table 03", "Table 04", "Table 05", "Table 06", "Table 07", "Table 08", "Table 09", "Table 10"];
const STATUS_CHOICES = ["Pending", "Confirmed", "Completed", "Cancelled"];

if (document.body.dataset.page === "admin") {
  if (sessionStorage.getItem(ADMIN_KEY) !== "authorized-admin") {
    window.location.replace("login.html");
  } else {
    const list = document.getElementById("admin-reservation-list");
    const count = document.getElementById("admin-record-count");
    const modal = document.getElementById("admin-booking-modal");
    const form = document.getElementById("admin-booking-form");
    const feedback = document.getElementById("admin-form-feedback");
    let editingReference = null;

    const readRecords = () => {
      try { return JSON.parse(localStorage.getItem(RESERVATION_KEY) || "[]"); }
      catch (_) { return []; }
    };
    const saveRecords = rows => localStorage.setItem(RESERVATION_KEY, JSON.stringify(rows));
    const INQUIRY_KEY = "hiraya-customer-inquiries";
    const readInquiries = () => {
      try { return JSON.parse(localStorage.getItem(INQUIRY_KEY) || "[]"); }
      catch (_) { return []; }
    };
    const saveInquiries = rows => {
      localStorage.setItem(INQUIRY_KEY, JSON.stringify(rows));
      window.dispatchEvent(new Event("hiraya:inquiries-updated"));
    };
    const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const addHistory = (record, type, message) => ({
      ...record, changeNotice: message,
      history: [...(record.history || []), { type, message, at: new Date().toISOString() }]
    });
    const setField = (name, value) => { form.elements[name].value = value ?? ""; };

    function openModal(record = null) {
      editingReference = record?.reference || null;
      form.reset();
      document.getElementById("admin-modal-title").textContent = "Edit reservation";
      document.getElementById("admin-save-button").textContent = "SAVE CHANGES";
      if (record) {
        ["name", "mobile", "email", "branch", "date", "time", "guests", "table", "status"].forEach(key => setField(key, record[key]));
      }
      feedback.textContent = "";
      modal.classList.remove("hidden");
      document.body.classList.add("modal-open");
      form.elements.name.focus();
    }
    function closeModal() {
      modal.classList.add("hidden");
      document.body.classList.remove("modal-open");
      editingReference = null;
      form.reset();
    }

    function drawInquiries() {
      const panel = document.getElementById("admin-inquiry-list");
      if (!panel) return;
      const query = (document.getElementById("admin-inquiry-search")?.value || "").trim().toLowerCase();
      const filter = document.getElementById("admin-inquiry-filter")?.value || "all";
      const inquiries = readInquiries().filter(item => {
        const text = [item.reference, item.name, item.email, item.subject, item.message].join(" ").toLowerCase();
        return text.includes(query) && (filter === "all" || (item.status || "New") === filter);
      });
      const count = document.getElementById("admin-inquiry-count");
      if (count) count.textContent = `${inquiries.length} message${inquiries.length === 1 ? "" : "s"}`;
      if (!inquiries.length) {
        panel.innerHTML = '<div class="admin-inquiry-empty"><h4>No matching messages</h4><p>Customer questions, complaints, and feedback submitted through Contact will appear here.</p></div>';
        return;
      }
      panel.innerHTML = inquiries.map(item => {
        const submitted = item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "Date unavailable";
        const status = item.status || "New";
        return `<article class="admin-inquiry-card">
          <div class="admin-inquiry-top">
            <div><span class="admin-inquiry-ref">QUESTION / COMPLAINT</span><h4>${safe(item.subject || "General inquiry")}</h4><p class="admin-inquiry-meta">${safe(item.name)} · <a href="mailto:${encodeURIComponent(item.email || "")}">${safe(item.email)}</a> · ${safe(submitted)}</p></div>
            <select data-inquiry-status="${safe(item.reference)}" aria-label="Update message status">
              ${["New", "In Progress", "Replied", "Resolved"].map(value => `<option ${value === status ? "selected" : ""}>${value}</option>`).join("")}
            </select>
          </div>
          <p class="admin-inquiry-message">${safe(item.message)}</p>
          <div class="admin-inquiry-replies">${(item.replies || []).map(reply => `<div class="admin-inquiry-reply"><strong>HIRAYA DINING REPLY</strong><p>${safe(reply.message)}</p><small>${safe(reply.sentAt ? new Date(reply.sentAt).toLocaleString() : "")}</small></div>`).join("")}</div>
          <label class="admin-inquiry-reply-label">Reply to customer in their account<textarea data-inquiry-reply="${safe(item.reference)}" rows="3" placeholder="Write your response here..."></textarea></label>
          <div class="admin-inquiry-actions"><button type="button" data-inquiry-send="${safe(item.reference)}" class="btn btn-gold">SEND REPLY</button><button type="button" data-inquiry-delete="${safe(item.reference)}" class="btn btn-dark">DELETE</button></div>
        </article>`;
      }).join("");
      panel.querySelectorAll("[data-inquiry-status]").forEach(select => select.addEventListener("change", () => {
        const rows = readInquiries();
        const index = rows.findIndex(item => item.reference === select.dataset.inquiryStatus);
        if (index < 0) return;
        rows[index].status = select.value;
        rows[index].updatedAt = new Date().toISOString();
        saveInquiries(rows);
        drawInquiries();
      }));
      panel.querySelectorAll("[data-inquiry-send]").forEach(button => button.addEventListener("click", () => {
        const reference = button.dataset.inquirySend;
        const textarea = panel.querySelector(`[data-inquiry-reply="${reference}"]`);
        const message = (textarea?.value || "").trim();
        if (!message) { alert("Please write a reply before sending."); return; }
        const rows = readInquiries();
        const index = rows.findIndex(item => item.reference === reference);
        if (index < 0) return;
        rows[index].replies = rows[index].replies || [];
        rows[index].replies.push({ message, sentAt: new Date().toISOString(), sender: "admin" });
        rows[index].status = "Replied";
        rows[index].updatedAt = new Date().toISOString();
        saveInquiries(rows);
        drawInquiries();
      }));
      panel.querySelectorAll("[data-inquiry-delete]").forEach(button => button.addEventListener("click", () => {
        const reference = button.dataset.inquiryDelete;
        if (!confirm(`Delete customer message ${reference}?`)) return;
        saveInquiries(readInquiries().filter(item => item.reference !== reference));
        drawInquiries();
      }));
    }

    function drawRecords() {
      const all = readRecords();
      const active = all.filter(r => !r.deleted && r.status !== "Deleted by admin");
      document.getElementById("summary-total").textContent = active.length;
      document.getElementById("summary-pending").textContent = active.filter(r => r.status === "Pending").length;
      document.getElementById("summary-confirmed").textContent = active.filter(r => r.status === "Confirmed").length;
      document.getElementById("summary-completed").textContent = active.filter(r => r.status === "Completed").length;

      const query = (document.getElementById("admin-search").value || "").trim().toLowerCase();
      const status = document.getElementById("admin-status-filter").value;
      const filtered = all.filter(r => {
        const matchText = [r.reference, r.name, r.email, r.branch].join(" ").toLowerCase().includes(query);
        const currentStatus = r.deleted ? "Deleted by admin" : (r.status || "Pending");
        return matchText && (status === "all" || currentStatus === status);
      });
      count.textContent = `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;
      list.innerHTML = filtered.length ? filtered.map(record => {
        const deleted = !!record.deleted || record.status === "Deleted by admin";
        const statusValue = deleted ? "Deleted by admin" : (record.status || "Pending");
        return `<tr class="${deleted ? "record-deleted" : ""}">
          <td><strong>${safe(record.reference)}</strong></td><td>${safe(record.name)}<small>${safe(record.email)}</small></td>
          <td>${safe(record.branch)}</td><td>${safe(record.date)}<small>${safe(record.time)}</small></td>
          <td>${safe(record.guests)}</td><td>${safe(record.table)}</td>
          <td><select data-status="${safe(record.reference)}" aria-label="Change reservation status" ${deleted ? "disabled" : ""}>
            ${STATUS_CHOICES.map(v => `<option ${v === statusValue ? "selected" : ""}>${v}</option>`).join("")}
            ${deleted ? '<option selected>Deleted by admin</option>' : ""}
          </select></td>
          <td class="admin-actions"><button type="button" data-edit="${safe(record.reference)}" ${deleted ? "disabled" : ""}>Edit</button><button type="button" data-delete="${safe(record.reference)}" ${deleted ? "disabled" : ""}>Delete</button></td>
        </tr>`;
      }).join("") : '<tr><td colspan="8" class="admin-empty">No bookings match your search.</td></tr>';

      list.querySelectorAll("[data-status]").forEach(select => select.addEventListener("change", () => {
        const rows = readRecords(); const index = rows.findIndex(r => r.reference === select.dataset.status);
        if (index < 0) return;
        const message = `Your reservation status is now ${select.value}.`;
        rows[index] = addHistory({ ...rows[index], status: select.value }, "status", message);
        saveRecords(rows); drawRecords();
      }));
      list.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => {
        const record = readRecords().find(r => r.reference === button.dataset.edit);
        if (record) openModal(record);
      }));
      list.querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => deleteRecord(button.dataset.delete)));
    }

    function deleteRecord(reference) {
      const rows = readRecords(); const index = rows.findIndex(r => r.reference === reference);
      if (index < 0 || !confirm(`Delete booking ${reference}? The customer will see that this booking was deleted.`)) return;
      const message = "Your reservation was deleted by the admin. Please contact HIRAYA DINING if you need assistance.";
      rows[index] = addHistory({ ...rows[index], status: "Deleted by admin", deleted: true }, "deleted", message);
      saveRecords(rows); drawRecords();
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const values = Object.fromEntries(data.entries());
      const guests = Number(values.guests);
      if (!Number.isInteger(guests) || guests < 1 || guests > 12 || !TABLE_CHOICES.includes(values.table)) {
        feedback.textContent = "Please check the guest count and choose a valid table.";
        return;
      }
      if (!editingReference) return;
      const rows = readRecords();
      const index = rows.findIndex(r => r.reference === editingReference);
      if (index < 0) return;
      const message = "Your reservation details were updated by the admin.";
      rows[index] = addHistory({ ...rows[index], ...values, guests, email: values.email.trim().toLowerCase() }, "edited", message);
      saveRecords(rows); closeModal(); drawRecords();
    });

    document.getElementById("admin-modal-close").addEventListener("click", closeModal);
    document.getElementById("admin-modal-cancel").addEventListener("click", closeModal);
    modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.classList.contains("hidden")) closeModal(); });
    document.getElementById("admin-search").addEventListener("input", drawRecords);
    document.getElementById("admin-inquiry-search")?.addEventListener("input", drawInquiries);
    document.getElementById("admin-inquiry-filter")?.addEventListener("change", drawInquiries);
    window.addEventListener("storage", event => { if (!event.key || event.key === INQUIRY_KEY) drawInquiries(); });
    window.addEventListener("hiraya:inquiries-updated", drawInquiries);
    document.getElementById("admin-status-filter").addEventListener("change", drawRecords);
    document.getElementById("admin-logout").addEventListener("click", () => {
      sessionStorage.removeItem(ADMIN_KEY); window.location.href = "login.html";
    });
    drawRecords();
    drawInquiries();
  }
}
