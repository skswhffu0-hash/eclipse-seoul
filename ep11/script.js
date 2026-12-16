(function () {
  const items = window.GALLERY_ITEMS || [];
  const filterBar = document.getElementById("filter-bar");
  const grid = document.getElementById("gallery-grid");
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-caption");
  const lbClose = document.getElementById("lb-close");

  const cats = ["전체", ...Array.from(new Set(items.map((x) => x.cat)))];
  let current = "전체";

  function renderFilters() {
    filterBar.innerHTML = "";
    cats.forEach((cat) => {
      const count = cat === "전체" ? items.length : items.filter((x) => x.cat === cat).length;
      const btn = document.createElement("button");
      btn.className = "filter-btn" + (cat === current ? " active" : "");
      btn.textContent = `${cat} (${count})`;
      btn.onclick = () => {
        current = cat;
        renderFilters();
        renderGrid();
      };
      filterBar.appendChild(btn);
    });
  }

  function renderGrid() {
    const filtered = current === "전체" ? items : items.filter((x) => x.cat === current);
    grid.innerHTML = "";
    filtered.forEach((item) => {
      const div = document.createElement("div");
      div.className = "g-item";
      div.innerHTML = `<img src="${item.src}" loading="lazy" alt="${item.cat} ${item.sit}" /><span>${item.cat} · ${item.sit}</span>`;
      div.onclick = () => {
        lbImg.src = item.src;
        lbCap.textContent = `${item.cat} — ${item.sit}`;
        lb.hidden = false;
      };
      grid.appendChild(div);
    });
  }

  lbClose.onclick = () => { lb.hidden = true; };
  lb.onclick = (e) => { if (e.target === lb) lb.hidden = true; };

  renderFilters();
  renderGrid();
})();
