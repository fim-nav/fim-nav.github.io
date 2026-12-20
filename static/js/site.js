// FIM-Nav project page: tabs, lazy videos, results tables, BibTeX copy.

// Videos carry data-src and load only when they scroll into view (and play when visible).
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      if (v.dataset.noplay === undefined) v.play().catch(() => {});
    } else if (!v.paused) {
      v.pause();
    }
  }
}, { rootMargin: "200px" });
const watchVideos = (root) => root.querySelectorAll("video[data-src]").forEach((v) => io.observe(v));

// Tabs: <div role="tablist"> of <button role="tab" aria-controls="panel-id">.
// Switching pauses the videos of the hidden panels and restarts those of the shown one.
function initTabs(root) {
  root.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const show = (tab) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute("aria-selected", on);
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (!panel) continue;
        panel.hidden = !on;
        panel.querySelectorAll("video").forEach((v) => {
          if (on) { v.currentTime = 0; } else { v.pause(); }
        });
      }
      if (list.dataset.hash !== undefined) history.replaceState(null, "", "#" + tab.dataset.mode);
    };
    tabs.forEach((t) => t.addEventListener("click", () => show(t)));
    // #sim / #real in the URL picks the mode
    if (list.dataset.hash !== undefined) {
      const want = tabs.find((t) => "#" + t.dataset.mode === location.hash);
      if (want) show(want);
    }
  });
}

// Results tables are generated (build_tables.py) into static/tables/results.html.
async function loadResults() {
  const host = document.getElementById("results-tables");
  if (!host) return;
  try {
    const r = await fetch(host.dataset.src);
    if (!r.ok) throw new Error(r.status);
    host.innerHTML = await r.text();
  } catch (err) {
    host.innerHTML = '<p class="todo">Results tables did not load (' + err +
      "). Serve the folder over HTTP, e.g. <code>python3 -m http.server</code>.</p>";
  }
}

function initBibtex() {
  document.querySelectorAll(".bibtex button").forEach((b) => b.addEventListener("click", async () => {
    await navigator.clipboard.writeText(b.parentElement.querySelector("pre").innerText);
    b.textContent = "Copied";
    setTimeout(() => (b.textContent = "Copy"), 1500);
  }));
}

// Chase / top camera for the simulation clips (hidden clips stop: they leave the view)
function initViewSwitch() {
  const sim = document.getElementById("mode-sim");
  if (!sim) return;
  const btns = [...document.querySelectorAll(".view-switch [data-view]")];
  const set = (view) => {
    sim.dataset.view = view;
    btns.forEach((b) => b.setAttribute("aria-selected", b.dataset.view === view));
  };
  btns.forEach((b) => b.addEventListener("click", () => set(b.dataset.view)));
  set("chase");
}

document.addEventListener("DOMContentLoaded", () => {
  initViewSwitch();
  initTabs(document);
  watchVideos(document);
  initBibtex();
  loadResults();
});
