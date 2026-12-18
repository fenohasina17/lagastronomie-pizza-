(() => {
  const { menu, restos } = window.GASTRO;
  const fmt = (n) => typeof n === "number" ? n.toLocaleString("fr-FR").replace(/ | /g, " ") : n;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  // ---------- Menu mobile ----------
  const burger = document.querySelector(".burger");
  const nav = document.getElementById("nav");
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };
  burger.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

  // ---------- Titre du hero : les lettres tombent une à une ----------
  if (!calm) {
    let i = 0;
    document.querySelectorAll("[data-split]").forEach((line) => {
      [...line.childNodes].forEach((node) => {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        [...node.textContent.trim()].forEach((ch) => {
          const s = document.createElement("span");
          s.className = "char"; s.textContent = ch;
          s.style.setProperty("--i", i++);
          s.style.setProperty("--r", Math.round(Math.random() * 40 - 20));
          s.setAttribute("aria-hidden", "true");
          frag.append(s);
        });
        node.replaceWith(frag);
      });
    });
  }

  // ---------- Onglets du menu (présentés comme une carte de restaurant) ----------
  const panel = document.getElementById("tab-panel");
  const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];

  const renderDish = (d, i) => {
    const tag = d.tag ? `<span class="tag">${esc(d.tag)}</span>` : "";
    let price;
    if (Array.isArray(d.prix)) {
      price = `<span class="price"><small>GM</small>${fmt(d.prix[0])}<small>MM</small><span class="m">${fmt(d.prix[1])}</span></span>`;
    } else if (d.variantes) {
      price = `<span class="price">${d.variantes.map(([label, p], k) => `<small>${esc(label)}</small>${k ? `<span class="m">${fmt(p)}</span>` : fmt(p)}`).join("")}</span>`;
    } else {
      price = `<span class="price">${d.apartir ? "<small>dès</small>" : ""}${fmt(d.prix)}</span>`;
    }
    return `<li class="dish" style="--i:${i}"><div class="dish-top"><h3>${esc(d.nom)}${tag}</h3><span class="leader"></span>${price}</div>${d.desc ? `<p>${esc(d.desc)}</p>` : ""}</li>`;
  };

  const selectTab = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", tab.id);
    panel.innerHTML = `<ul class="menu-list">${menu[tab.dataset.cat].map(renderDish).join("")}</ul>`;
    const note = (window.GASTRO.notes || {})[tab.dataset.cat];
    const legend = document.querySelector(".menu-legend");
    legend.textContent = note || "";
    legend.hidden = !note;
    if (focus) tab.focus();
  };

  tabs.forEach((t, i) => {
    t.id = `tab-${t.dataset.cat}`;
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (dir) selectTab(tabs[(i + dir + tabs.length) % tabs.length], true);
    });
  });
  selectTab(tabs[0]);

  // Les tuiles produits ouvrent directement la bonne catégorie du menu.
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-goto]");
    const tab = link && tabs.find((t) => t.dataset.cat === link.dataset.goto);
    if (tab) selectTab(tab);
  });

  // ---------- Restaurants : puces + carte illustrée ----------
  const chipsEl = document.querySelector(".chips");
  const listEl = document.querySelector(".resto-list");
  const countEl = document.querySelector(".resto-count");
  const searchEl = document.querySelector(".search input");
  const pins = [...document.querySelectorAll(".map .pin")];
  const villes = [...new Set(restos.map((r) => r[0]))];
  const count = (v) => restos.filter((r) => r[0] === v).length;
  let ville = "Toutes";

  chipsEl.innerHTML = ["Toutes", ...villes].map((v) =>
    `<button type="button" aria-pressed="${v === ville}" data-ville="${esc(v)}">${esc(v)}<span>${v === "Toutes" ? restos.length : count(v)}</span></button>`).join("");
  pins.forEach((p) => p.setAttribute("aria-label", `${p.dataset.ville} : ${count(p.dataset.ville)} restaurant(s)`));

  const flags = { drive: "Drive", historique: "Le tout premier" };
  const renderRestos = () => {
    const q = searchEl.value.trim().toLowerCase();
    const items = restos.filter(([v, nom]) => (ville === "Toutes" || v === ville) && (!q || `${v} ${nom}`.toLowerCase().includes(q)));
    countEl.textContent = `${items.length} restaurant${items.length > 1 ? "s" : ""}${ville === "Toutes" ? "" : ` à ${ville}`}`;
    listEl.innerHTML = items.map(([v, nom, flag], i) => {
      const maps = `https://www.google.com/maps/search/${encodeURIComponent(`La Gastronomie Pizza ${nom} ${v}`)}`;
      return `<li class="resto" style="animation-delay:${Math.min(i, 12) * 25}ms"><small>${esc(v)}</small><h3>${esc(nom)}</h3>${flag ? `<span class="flag">${flags[flag]}</span>` : ""}<a href="${maps}" target="_blank" rel="noopener">Itinéraire →</a></li>`;
    }).join("");
  };
  const setVille = (v) => {
    ville = ville === v && v !== "Toutes" ? "Toutes" : v;
    chipsEl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.ville === ville)));
    pins.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.ville === ville)));
    renderRestos();
  };
  chipsEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setVille(b.dataset.ville); });
  pins.forEach((p) => {
    p.addEventListener("click", () => setVille(p.dataset.ville));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setVille(p.dataset.ville); } });
  });
  searchEl.addEventListener("input", renderRestos);
  renderRestos();

  // ---------- Apparition au scroll ----------
  const els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !calm) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 80}ms`; io.observe(el); });
  } else {
    els.forEach((el) => el.classList.add("is-in"));
  }

  if (calm) return;

  // ---------- Parallax des ingrédients du hero (souris) ----------
  const hero = document.querySelector("[data-parallax-root]");
  const layers = [...hero.querySelectorAll("[data-depth]")];
  if (finePointer) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      layers.forEach((l) => { const d = +l.dataset.depth * 36; l.style.translate = `${-x * d}px ${-y * d}px`; });
    });
    hero.addEventListener("pointerleave", () => layers.forEach((l) => { l.style.translate = ""; }));
  }

  // ---------- Tuiles 3D qui suivent la souris ----------
  if (finePointer) {
    document.querySelectorAll("[data-tilt]").forEach((t) => {
      t.addEventListener("pointermove", (e) => {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        t.style.setProperty("--ry", `${x * 10}deg`);
        t.style.setProperty("--rx", `${-y * 10}deg`);
      });
      t.addEventListener("pointerleave", () => { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); });
    });
  }

  // ---------- Animations liées au scroll ----------
  // Pack Bomba : --p passe de 0 à 1 pendant que la section traverse l'écran → les aliments « explosent ».
  // Pizzas marquées data-spin : elles tournent avec le défilement.
  const bomba = document.querySelector("[data-scroll]");
  const spinners = [...document.querySelectorAll("[data-spin]")];
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = innerHeight;
    if (bomba) {
      const r = bomba.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * .4)));
      bomba.style.setProperty("--p", (1 - Math.pow(1 - p, 3)).toFixed(3));
    }
    spinners.forEach((s) => { s.style.rotate = `${scrollY * .15}deg`; });
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
