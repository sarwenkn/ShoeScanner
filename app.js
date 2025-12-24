const WEBHOOK_URL = "https://n8n.daythree.ai/webhook/shoe-search";

const searchBtn = document.getElementById("searchBtn");
const uploadBtn = document.getElementById("uploadBtn");
const cameraBtn = document.getElementById("cameraBtn");
const imageInput = document.getElementById("imageInput");
const cameraInput = document.getElementById("cameraInput");
const preview = document.getElementById("preview");
const resultsDiv = document.getElementById("results");
const loading = document.getElementById("loading");

let selectedFile = null;

uploadBtn.addEventListener("click", () => imageInput.click());
cameraBtn.addEventListener("click", () => cameraInput.click());

[imageInput, cameraInput].forEach(input => {
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;
    selectedFile = file;
    showPreview(file);
  });
});

function showPreview(file) {
  preview.innerHTML = "";
  const img = document.createElement("img");
  img.src = URL.createObjectURL(file);
  img.alt = "Selected shoe photo";
  img.className = "preview-img zoomable";
  addZoomHandler(img);
  preview.appendChild(img);
}

searchBtn.addEventListener("click", async () => {
  const file = selectedFile || imageInput.files[0] || cameraInput.files[0];
  if (!file) {
    alert("Please add a shoe photo first (JPG, PNG, or HEIC).");
    return;
  }

  resultsDiv.innerHTML = "";
  loading.classList.remove("hidden");

  const formData = new FormData();
  formData.append("data", file);

  try {
    const res = await fetch(WEBHOOK_URL, { method: "POST", body: formData });

    if (!res.ok) {
      throw new Error(`Request failed: ${res.status}`);
    }

    const data = await res.json();
    renderResults(Array.isArray(data) ? data : data.results);
  } catch (err) {
    console.error(err);
    alert("Something went wrong. Please try again or check the console.");
  } finally {
    loading.classList.add("hidden");
  }
});

function renderResults(results) {
  resultsDiv.innerHTML = "";

  if (!results || results.length === 0) {
    resultsDiv.innerHTML = "<p class=\"empty\">No matches found. Try a clearer photo or different angle.</p>";
    return;
  }

  results.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "card";

    const rank = document.createElement("div");
    rank.className = "rank";
    rank.textContent = `#${index + 1}`;

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-image";
    const img = document.createElement("img");
    img.src = item.image_url;
    img.alt = item.name || "Matched shoe";
    img.className = "zoomable";
    addZoomHandler(img);
    imgWrap.appendChild(img);

    const info = document.createElement("div");
    info.className = "info";
    const title = document.createElement("h3");
    title.textContent = item.name || "Match";
    const sku = document.createElement("div");
    sku.className = "sku";
    sku.textContent = item.sku ? `SKU: ${item.sku}` : "SKU unavailable";

    const details = document.createElement("details");
    details.className = "match-details";
    const summary = document.createElement("summary");
    summary.textContent = "View match details";
    const confidencePct = Math.round((item.confidence || 0) * 100);
    const confidence = document.createElement("div");
    confidence.className = "confidence";
    confidence.innerHTML = `<span>Confidence</span><strong>${confidencePct}%</strong>`;
    const why = document.createElement("p");
    why.className = "why";
    why.textContent = item.why_matched || "Explanation unavailable.";

    details.appendChild(summary);
    details.appendChild(confidence);
    details.appendChild(why);

    info.appendChild(title);
    info.appendChild(sku);
    info.appendChild(details);

    card.appendChild(rank);
    card.appendChild(imgWrap);
    card.appendChild(info);

    resultsDiv.appendChild(card);
  });
}

function addZoomHandler(img) {
  img.addEventListener("click", () => {
    img.classList.toggle("zoomed");
  });
}
