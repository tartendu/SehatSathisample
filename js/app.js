(() => {
  "use strict";

  const P = window.PHARMACY;
  const STOCK = window.STOCK || [];
  const CATS = window.STOCK_CATEGORIES || [];
  const I18N = window.I18N;
  if (!P || !I18N) return;

  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ------------------------------------------------------------------ helpers */
  let lang = root.lang === "hi" ? "hi" : "en";

  const t = (key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) ?? I18N.en[key] ?? key;
    if (vars) for (const k in vars) s = s.split(`{${k}}`).join(vars[k]);
    return s;
  };
  const L = (v) => (v && typeof v === "object" ? (v[lang] ?? v.en ?? "") : (v ?? ""));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const locale = () => (lang === "hi" ? "hi-IN" : "en-IN");
  const num = (n) => new Intl.NumberFormat(locale()).format(n);
  const pick = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), P);

  const parseDate = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (s, opts) => new Intl.DateTimeFormat(locale(), opts || { day: "numeric", month: "long", year: "numeric" }).format(parseDate(s));
  const toMins = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const fmtTime = (s) => {
    let [h, m] = s.split(":").map(Number);
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")} ${ap}`;
  };
  // 4 January 2026 is a Sunday, so day index d maps to 4 + d.
  const dayName = (d, style = "long") => new Intl.DateTimeFormat(locale(), { weekday: style }).format(new Date(2026, 0, 4 + d));

  // Current day and time in India, whatever the visitor's own time zone.
  const istNow = () => {
    const o = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach((p) => { o[p.type] = p.value; });
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), mins: Number(o.hour) * 60 + Number(o.minute) };
  };

  const statusOf = (item) => (item.qty <= 0 ? "out" : item.qty <= (P.lowStockAt ?? 10) ? "low" : "in");
  const counts = STOCK.reduce((c, it) => { c[statusOf(it)]++; return c; }, { in: 0, low: 0, out: 0 });

  /* ------------------------------------------------------------------ static text + bindings */
  function renderStatic() {
    root.lang = lang;
    document.title = t("meta.title", { name: L(P.name) });

    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $$("[data-bind]").forEach((el) => { el.textContent = L(pick(el.dataset.bind)); });
    $$("[data-copy-label]").forEach((el) => { el.textContent = t("det.copy"); });

    // Links
    const wa = `https://wa.me/${P.whatsapp}?text=${encodeURIComponent(t("wa.msg"))}`;
    const hrefs = {
      tel: `tel:${String(P.phone).replace(/[^\d+]/g, "")}`,
      whatsapp: wa,
      mail: `mailto:${P.email}`,
      maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(P.mapsQuery || L(P.address))}`,
    };
    $$("[data-link]").forEach((el) => { el.href = hrefs[el.dataset.link]; });

    // Photo
    $$("[data-photo]").forEach((img) => { img.src = P.pharmacist.photo; img.alt = L(P.pharmacist.name); });

    // Sample-only pieces
    $("#sampleBar").hidden = !P.sample;
    $$("[data-sample-only]").forEach((el) => { el.hidden = !P.sample; });

    // Licence validity
    const expired = parseDate(P.licence.validTill) < new Date(new Date().setHours(0, 0, 0, 0));
    $$("[data-licence-state]").forEach((el) => {
      el.textContent = t(expired ? "det.expired" : "det.active");
      el.className = `tag ${expired ? "tag-warn" : "tag-ok"}`;
    });
    $$("[data-licence-valid]").forEach((el) => { el.textContent = fmtDate(P.licence.validTill); });
    $$("[data-since]").forEach((el) => { el.textContent = t("det.since", { y: P.established }); });

    // Stock date
    $$("[data-stock-date]").forEach((el) => {
      el.textContent = el.dataset.stockDate === "short"
        ? fmtDate(P.stockUpdatedOn, { day: "numeric", month: "short", year: "numeric" })
        : fmtDate(P.stockUpdatedOn, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    });

    // Hero mini bar
    const bar = $("[data-mini-bar]");
    if (bar) {
      bar.children[0].style.setProperty("--f", counts.in);
      bar.children[1].style.setProperty("--f", counts.low);
      bar.children[2].style.setProperty("--f", counts.out);
      $("[data-mini-legend]").innerHTML =
        `<span><i style="background:#1fbf83"></i>${num(counts.in)} ${esc(t("st.in"))}</span>` +
        `<span><i style="background:#f2a33a"></i>${num(counts.low)}</span>` +
        `<span><i style="background:#e5584d"></i>${num(counts.out)}</span>`;
    }

    $$("[data-site-url]").forEach((el) => { el.textContent = String(P.website).replace(/^https?:\/\//, "").replace(/\/$/, ""); });
    $("#year").textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------ open / closed */
  function shopStatus() {
    const { day, mins } = istNow();
    const today = P.hours[day];
    if (today && mins >= toMins(today[0]) && mins < toMins(today[1])) {
      return { open: true, sub: t("status.closes", { t: fmtTime(today[1]) }) };
    }
    if (today && mins < toMins(today[0])) {
      return { open: false, sub: t("status.opensToday", { t: fmtTime(today[0]) }) };
    }
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (P.hours[d]) return { open: false, sub: t("status.opens", { d: dayName(d, "short"), t: fmtTime(P.hours[d][0]) }) };
    }
    return { open: false, sub: "" };
  }

  function renderStatus() {
    const s = shopStatus();
    const label = t(s.open ? "status.open" : "status.closed");
    $$("[data-status-dot]").forEach((el) => el.classList.toggle("open", s.open));
    $$("[data-status-label]").forEach((el) => { el.textContent = label; });
    $$("[data-status-sub]").forEach((el) => { el.textContent = s.sub; });
    $$("[data-status-tag]").forEach((el) => { el.textContent = label; el.className = `tag ${s.open ? "tag-ok" : "tag-off"}`; });
  }

  function renderHours() {
    const { day } = istNow();
    $("#hoursList").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
      const h = P.hours[d];
      const time = h ? `${fmtTime(h[0])} – ${fmtTime(h[1])}` : t("vs.closed");
      const today = d === day;
      return `<li class="${today ? "today" : ""}"><span>${esc(dayName(d))}${today ? `<em>${esc(t("vs.today"))}</em>` : ""}</span><span class="${h ? "" : "closed"}">${esc(time)}</span></li>`;
    }).join("");
  }

  /* ------------------------------------------------------------------ marquee */
  function renderMarquee() {
    const items = CATS.map((c) => `<span class="marquee-item">${esc(L(c))}<svg class="icon"><use href="#i-plus"/></svg></span>`).join("");
    $("#marquee").innerHTML = items + items; // doubled so the loop is seamless
  }

  /* ------------------------------------------------------------------ stock */
  const state = { q: "", cat: "all", status: "all", expanded: false };
  const LIMIT = 12;
  const STATUS_COLORS = { in: "#1fbf83", low: "#f2a33a", out: "#e5584d" };

  const hasFilters = () => state.q.trim() !== "" || state.cat !== "all" || state.status !== "all";

  function filteredStock() {
    const q = state.q.trim().toLowerCase();
    return STOCK.filter((it) =>
      (state.cat === "all" || it.cat === state.cat) &&
      (state.status === "all" || statusOf(it) === state.status) &&
      (!q || `${it.brand} ${it.generic} ${it.maker}`.toLowerCase().includes(q)));
  }

  function renderFilters() {
    const statuses = [["all", t("st.all"), STOCK.length], ["in", t("st.in"), counts.in], ["low", t("st.low"), counts.low], ["out", t("st.out"), counts.out]];
    $("#statusFilter").innerHTML = statuses.map(([id, label, n]) =>
      `<button type="button" data-status="${id}" aria-pressed="${state.status === id}"${id !== "all" ? ` style="--c:${STATUS_COLORS[id]}"` : ""}>` +
      `${id !== "all" ? "<i></i>" : ""}${esc(label)} <b>${num(n)}</b></button>`).join("");

    const catCount = (id) => STOCK.filter((it) => it.cat === id).length;
    $("#catChips").innerHTML =
      `<button type="button" class="chip" data-cat="all" aria-pressed="${state.cat === "all"}">${esc(t("st.all"))} <b>${num(STOCK.length)}</b></button>` +
      CATS.map((c) => `<button type="button" class="chip" data-cat="${esc(c.id)}" aria-pressed="${state.cat === c.id}">${esc(L(c))} <b>${num(catCount(c.id))}</b></button>`).join("");
  }

  function renderStock() {
    const list = filteredStock();
    const limited = !state.expanded && !hasFilters();
    const shown = limited ? list.slice(0, LIMIT) : list;
    const table = $("#stockTable");
    const statusLabel = { in: t("st.in"), low: t("st.low"), out: t("st.out") };
    const rxTitle = esc(t("st.rx"));
    const units = esc(t("st.units"));

    table.classList.toggle("no-qty", !P.showQuantity);
    table.hidden = shown.length === 0;
    $("#stockEmpty").hidden = shown.length !== 0;

    $("#stockBody").innerHTML = shown.map((it, i) => {
      const st = statusOf(it);
      const form = lang === "hi" ? (I18N.forms[it.form] || it.form) : it.form;
      const width = Math.max(it.qty > 0 ? 6 : 0, Math.min(100, it.qty));
      return `<tr class="row-in" style="--i:${Math.min(i, 16)}">
        <td class="c-med"><div class="med">
          <span class="med-icon"><svg class="icon"><use href="#i-pill"/></svg></span>
          <div>
            <div class="med-brand">${esc(it.brand)}${it.rx ? `<span class="rx" title="${rxTitle}" aria-label="${rxTitle}">Rx</span>` : ""}</div>
            <div class="med-generic">${esc(it.generic)}</div>
          </div>
        </div></td>
        <td class="c-maker">${esc(it.maker)}</td>
        <td class="c-pack">${esc(form)} · ${esc(it.pack)}</td>
        <td class="c-qty"><span class="qty-num">${num(it.qty)}</span> <span class="qty-unit">${units}</span>
          <span class="meter"><i style="--w:${width}%;--c:${STATUS_COLORS[st]}"></i></span></td>
        <td class="c-status"><span class="pill pill-${st}"><i></i>${esc(statusLabel[st])}</span></td>
      </tr>`;
    }).join("");

    $("#stockCount").textContent = t("st.count", { n: num(shown.length), total: num(STOCK.length) });

    const more = $("#stockMore");
    if (!hasFilters() && STOCK.length > LIMIT) {
      more.hidden = false;
      more.textContent = state.expanded ? t("st.less") : t("st.more", { n: num(STOCK.length) });
    } else {
      more.hidden = true;
    }
  }

  function bindStock() {
    $("#stockSearch").addEventListener("input", (e) => { state.q = e.target.value; renderStock(); });

    $("#statusFilter").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
      state.status = btn.dataset.status;
      $$("[data-status]", e.currentTarget).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderStock();
    });

    $("#catChips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      $$("[data-cat]", e.currentTarget).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderStock();
    });

    $("#stockMore").addEventListener("click", () => {
      state.expanded = !state.expanded;
      renderStock();
      if (!state.expanded) $("#stock").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });

    $("#clearFilters").addEventListener("click", () => {
      state.q = ""; state.cat = "all"; state.status = "all";
      $("#stockSearch").value = "";
      renderFilters();
      renderStock();
    });
  }

  /* ------------------------------------------------------------------ QR code */
  function renderQR() {
    const box = $("#qr");
    if (!box || typeof window.qrcode !== "function") return;
    const qr = window.qrcode(0, "M");
    qr.addData(String(P.website));
    qr.make();
    const n = qr.getModuleCount(), m = 2, size = n + m * 2;
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code: ${esc(P.website)}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#0d2620"/></svg>`;
  }

  /* ------------------------------------------------------------------ count-up numbers */
  const countTargets = () => ({ years: Math.max(0, new Date().getFullYear() - P.established) });
  let counted = false;

  function setCounts() { const v = countTargets(); $$("[data-count]").forEach((el) => { el.textContent = num(v[el.dataset.count]); }); }

  function animateCounts() {
    if (counted) return;
    counted = true;
    if (reduceMotion) return setCounts();
    const v = countTargets(), start = performance.now(), dur = 1600;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 4);
      $$("[data-count]").forEach((el) => { el.textContent = num(Math.round(v[el.dataset.count] * e)); });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ interactions */
  function initReveal() {
    const els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach((el) => el.classList.add("in", "done")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        setTimeout(() => en.target.classList.add("done"), 1400);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => io.observe(el));
  }

  function initScroll() {
    const nav = $("#nav");
    let ticking = false;
    const update = () => {
      const max = root.scrollHeight - innerHeight;
      root.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
      nav.classList.toggle("scrolled", scrollY > 12);
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    // Highlight the section in view
    const links = $$("#navLinks a");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main > section").forEach((sec) => io.observe(sec)); // sections without a link clear the highlight
    }
  }

  function initMenu() {
    const btn = $("#menuBtn"), links = $("#navLinks");
    const close = () => { links.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  function initTheme() {
    const meta = $('meta[name="theme-color"]');
    const paintMeta = () => { meta.content = root.dataset.theme === "dark" ? "#0c1712" : "#f4f8f5"; };
    paintMeta();
    $("#themeToggle").addEventListener("click", (e) => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      const apply = () => { root.dataset.theme = next; store.set("theme", next); paintMeta(); };
      if (!document.startViewTransition || reduceMotion) return apply();
      const r = e.currentTarget.getBoundingClientRect();
      root.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
      root.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
      document.startViewTransition(apply);
    });
  }

  function initLang() {
    $("#langToggle").addEventListener("click", () => {
      lang = lang === "en" ? "hi" : "en";
      store.set("lang", lang);
      renderAll();
    });
  }

  function initCopy() {
    $$("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = String(pick(btn.dataset.copy));
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = Object.assign(document.createElement("textarea"), { value: text });
          ta.style.cssText = "position:fixed;opacity:0";
          document.body.append(ta); ta.select();
          try { document.execCommand("copy"); } catch { /* nothing more to try */ }
          ta.remove();
        }
        const label = $("[data-copy-label]", btn);
        btn.classList.add("done");
        label.textContent = t("det.copied");
        setTimeout(() => { btn.classList.remove("done"); label.textContent = t("det.copy"); }, 1800);
      });
    });
  }

  function initPointerEffects() {
    if (reduceMotion || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    // Parallax: the floating tiles and pills drift with the cursor
    const stage = $(".hero-stage");
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      stage.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    stage.addEventListener("pointerleave", () => { stage.style.setProperty("--mx", 0); stage.style.setProperty("--my", 0); });

    // Gentle 3D tilt on cards
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${(-py * 4).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(px * 4).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });
  }

  function initAccordion() {
    const items = $$(".acc-item");
    items.forEach((item) => {
      $(".acc-head", item).addEventListener("click", () => {
        const open = !item.classList.contains("open");
        items.forEach((it) => { it.classList.remove("open"); $(".acc-head", it).setAttribute("aria-expanded", "false"); });
        if (open) { item.classList.add("open"); $(".acc-head", item).setAttribute("aria-expanded", "true"); }
      });
    });
  }

  /* ------------------------------------------------------------------ boot */
  function renderAll() {
    renderStatic();
    renderStatus();
    renderHours();
    renderMarquee();
    renderFilters();
    renderStock();
    if (counted) setCounts();
  }

  renderAll();
  renderQR();
  bindStock();
  initReveal();
  initScroll();
  initMenu();
  initTheme();
  initLang();
  initCopy();
  initAccordion();
  initPointerEffects();

  // Count up once the big number is on screen
  const stats = $(".card-metric");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries, io) => { if (entries.some((en) => en.isIntersecting)) { animateCounts(); io.disconnect(); } }, { threshold: 0.4 }).observe(stats);
  } else {
    animateCounts();
  }

  // Keep the open/closed badge current
  setInterval(() => { renderStatus(); renderHours(); }, 60000);
})();
