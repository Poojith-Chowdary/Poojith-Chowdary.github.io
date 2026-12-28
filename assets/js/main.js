/* =========================================================
   Portfolio interactions (no frameworks)
   - focus lens and skill filter (shared state, shareable via URL)
   - project detail dialog
   - scroll progress and scroll spy
   - mobile menu, copy email
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const has = (el, attr, value) => (el.getAttribute(attr) || "").split(/\s+/).includes(value);

  /* ---------- Year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 1800);
  }

  /* ---------- Filter: lens or skill ---------- */
  const LENS_LABELS = {
    ml: "machine learning",
    cv: "computer vision",
    eng: "software engineering",
  };
  const items = $$("[data-lens][data-skills]:not([data-static])");
  const lensButtons = $$("[data-lens-value]");
  const statusEl = $("#filterStatus");
  const chip = $("#filterChip");
  const chipText = $("#filterChipText");
  const clearBtn = $("#filterClear");

  // Turn skills that nothing uses into plain labels; show counts on the rest.
  $$(".pill[data-skill]").forEach((pill) => {
    const key = pill.dataset.skill;
    const n = items.filter((el) => has(el, "data-skills", key)).length;
    if (n === 0) {
      pill.classList.add("is-static");
      pill.setAttribute("tabindex", "-1");
      pill.setAttribute("aria-disabled", "true");
      pill.disabled = true;
      return;
    }
    pill.setAttribute("aria-pressed", "false");
    pill.title = "Used in " + n + (n === 1 ? " role or project" : " roles and projects");
    const c = document.createElement("span");
    c.className = "pill__count";
    c.textContent = n;
    pill.appendChild(c);
  });
  const pills = $$(".pill[data-skill]:not(.is-static)");

  let state = { kind: "all", value: "" };

  function matches(el) {
    if (state.kind === "lens") return has(el, "data-lens", state.value);
    if (state.kind === "skill") return has(el, "data-skills", state.value);
    return true;
  }

  function label() {
    if (state.kind === "lens") return LENS_LABELS[state.value];
    if (state.kind === "skill") {
      const p = pills.find((x) => x.dataset.skill === state.value);
      return p ? p.firstChild.textContent.trim() : state.value;
    }
    return "";
  }

  function apply() {
    let projects = 0, roles = 0;
    items.forEach((el) => {
      const ok = matches(el);
      el.classList.toggle("is-dim", !ok);
      if (ok && state.kind !== "all") {
        if (el.classList.contains("project")) projects++; else roles++;
      }
    });

    lensButtons.forEach((b) => {
      const on = state.kind === "all" ? b.dataset.lensValue === "all"
        : state.kind === "lens" && b.dataset.lensValue === state.value;
      b.setAttribute("aria-pressed", String(on));
    });
    pills.forEach((p) => {
      p.setAttribute("aria-pressed", String(state.kind === "skill" && p.dataset.skill === state.value));
    });

    const summary = state.kind === "all"
      ? "Showing all experience and projects."
      : "Highlighting " + projects + (projects === 1 ? " project" : " projects") +
        " and " + roles + (roles === 1 ? " role" : " roles") + " for " + label() + ".";
    if (statusEl) statusEl.textContent = summary;

    if (chip) {
      chip.hidden = state.kind === "all";
      if (chipText) chipText.textContent = "Highlighting " + label();
    }

    // Keep the URL shareable without adding history entries.
    const url = new URL(location.href);
    url.searchParams.delete("focus");
    url.searchParams.delete("skill");
    if (state.kind === "lens") url.searchParams.set("focus", state.value);
    if (state.kind === "skill") url.searchParams.set("skill", state.value);
    history.replaceState(null, "", url);
  }

  function setState(kind, value) {
    // Selecting the active choice again clears it.
    if (state.kind === kind && state.value === value) state = { kind: "all", value: "" };
    else state = { kind, value };
    apply();
  }

  lensButtons.forEach((b) =>
    b.addEventListener("click", () => {
      const v = b.dataset.lensValue;
      if (v === "all") { state = { kind: "all", value: "" }; apply(); }
      else setState("lens", v);
    })
  );
  pills.forEach((p) => p.addEventListener("click", () => setState("skill", p.dataset.skill)));
  if (clearBtn) clearBtn.addEventListener("click", () => { state = { kind: "all", value: "" }; apply(); });

  // Restore from URL
  const params = new URLSearchParams(location.search);
  if (params.get("focus") && LENS_LABELS[params.get("focus")]) state = { kind: "lens", value: params.get("focus") };
  else if (params.get("skill") && pills.some((p) => p.dataset.skill === params.get("skill"))) state = { kind: "skill", value: params.get("skill") };
  apply();

  /* ---------- Project dialog ---------- */
  const dialog = $("#projectDialog");
  const dialogBody = $("#dialogBody");
  const dialogTitle = $("#dialogTitle");
  const dialogClose = $("#dialogClose");

  $$("[data-open]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const tpl = document.getElementById(btn.dataset.open);
      if (!tpl || !dialog || typeof dialog.showModal !== "function") return;
      dialogTitle.textContent = tpl.dataset.title || "";
      dialogBody.replaceChildren(tpl.content.cloneNode(true));
      dialogBody.scrollTop = 0;
      document.documentElement.classList.add("dialog-open");
      dialog.showModal();
    })
  );
  if (dialog) {
    dialog.addEventListener("close", () => document.documentElement.classList.remove("dialog-open"));
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  }
  if (dialogClose) dialogClose.addEventListener("click", () => dialog.close());

  /* ---------- Mobile nav ---------- */
  const navToggle = $("#navToggle");
  const nav = $("#siteNav");
  function setNav(open) {
    document.body.classList.toggle("nav-open", open);
    if (navToggle) navToggle.setAttribute("aria-expanded", String(open));
  }
  if (navToggle) navToggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
  if (nav) nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });

  /* ---------- Copy email ---------- */
  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(text);
        toast("Email address copied");
      } catch {
        toast("Could not copy. Select the address instead.");
      }
    });
  }

  /* ---------- Scroll progress ---------- */
  const bar = $("#progress");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll spy ---------- */
  const links = $$(".nav__link");
  const targets = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && targets.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    targets.forEach((t) => spy.observe(t));
  }
})();
