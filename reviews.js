// Reviews are saved in this browser so they remain after refresh.
const REVIEW_STORAGE_KEY = "hiraya-customer-reviews";
function loadSavedReviews() {
  try {
    const saved = localStorage.getItem(REVIEW_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}
let reviews = loadSavedReviews();

const reviewStars = n => "★".repeat(n) + "☆".repeat(5 - n);

// Save customer reviews to this browser.
function saveReviews() {
  try {
    localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews));
    return true;
  } catch (error) {
    return false;
  }
}

// Keep customer text safe when showing it on the page.
function escapeReviewText(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

// Show reviews and update the rating summary.
function drawReviews() {
  const filter = document.getElementById("review-filter").value;
  const list = reviews.filter(x => filter === "all" || x.branch === filter);
  const average = list.length
    ? (list.reduce((sum, item) => sum + Number(item.rating), 0) / list.length).toFixed(1)
    : "—";

  document.getElementById("average-rating").textContent = average;
  document.getElementById("review-count").textContent = list.length;

  document.getElementById("review-list").innerHTML = list.map(item => `
    <article class="review-card">
      <div class="stars">${reviewStars(Number(item.rating))}</div>
      <h3>${escapeReviewText(item.name)}</h3>
      <p>${escapeReviewText(item.review)}</p>
      <span class="small-note">${escapeReviewText(item.branch)} · ${escapeReviewText(item.date || "Visit date not supplied")}</span>
    </article>
  `).join("") || "<p class='notice'>No customer reviews yet. Be the first to share your experience.</p>";

  document.getElementById("rating-bars").innerHTML = [5, 4, 3, 2, 1].map(star => {
    const count = list.filter(item => Number(item.rating) === star).length;
    const width = list.length ? count / list.length * 100 : 0;
    return `<div class="rating-bar"><span>${star} ★</span><i><b style="width:${width}%"></b></i><span>${count}</span></div>`;
  }).join("");
}

// Filter reviews by branch.
document.getElementById("review-filter").addEventListener("change", drawReviews);

// Add a new customer review and save it in local browser storage.
document.getElementById("review-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  if (!form.reportValidity()) return;

  reviews.unshift({
    name: form.elements.name.value.trim(),
    branch: form.elements.branch.value,
    rating: Number(form.elements.rating.value),
    date: form.elements.date.value,
    review: form.elements.review.value.trim()
  });

  const saved = saveReviews();
  form.reset();
  document.getElementById("review-filter").value = "all";
  document.getElementById("review-feedback").textContent = saved
    ? "Thank you! Your review has been saved on this browser."
    : "Your review is visible now, but this browser could not save it. Check browser storage settings.";
  drawReviews();
});

// Load saved customer reviews when the page opens.
drawReviews();
