document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Terminal typing effect
  const T = (s) => `<span class="term-str">"${s}"</span>`;
  const K = (s) => `<span class="term-key">${s}</span>`;
  const P = (s) => `<span class="term-punct">${s}</span>`;
  const sp = "&nbsp;&nbsp;";
  const lines = [
    `${K("const")} developer ${P("=")} {`,
    `${sp}name${P(":")} ${T("Shabban Mostafa")},`,
    `${sp}role${P(":")} ${T("Data Analyst &amp; Frontend Dev")},`,
    `${sp}studying${P(":")} ${T("Intelligent Systems &amp; Computer Eng.")},`,
    `${sp}stack${P(":")} [${["Python", "SQL", "Power BI", "React", "JS"].map(T).join(", ")}],`,
    `${sp}location${P(":")} ${T("Gaza, Palestine")}`,
    `}${P(";")}`,
  ];
  const body = document.getElementById("termBody");
  let li = 0;
  function typeLine() {
    if (li >= lines.length) {
      const cur = document.createElement("span");
      cur.className = "cursor";
      body.appendChild(cur);
      return;
    }
    const p = document.createElement("p");
    p.className = "line";
    body.appendChild(p);
    const html = lines[li];
    let i = 0;
    (function step() {
      if (i <= html.length) {
        // never cut in the middle of a tag or entity
        let end = i;
        const lt = html.lastIndexOf("<", end), gt = html.lastIndexOf(">", end);
        if (lt > gt) end = html.indexOf(">", lt) + 1;
        const amp = html.lastIndexOf("&", end), semi = html.lastIndexOf(";", end);
        if (amp > semi) end = html.indexOf(";", amp) + 1 || end;
        p.innerHTML = html.slice(0, end);
        i = Math.max(end, i) + 3;
        setTimeout(step, 10);
      } else {
        p.innerHTML = html;
        li++;
        setTimeout(typeLine, 80);
      }
    })();
  }
  if (prefersReduced) body.innerHTML = lines.map((l) => `<p class="line">${l}</p>`).join("");
  else typeLine();

  // 2. Theme toggle
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = themeBtn.querySelector(".theme-icon");
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const applyTheme = (t) => {
    document.documentElement.setAttribute("data-theme", t);
    themeIcon.textContent = t === "dark" ? "🌙" : "☀️";
  };
  applyTheme(get("theme") || "dark");
  themeBtn.addEventListener("click", () => {
    const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(t);
    set("theme", t);
  });

  // 3. Mobile menu
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", open);
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    })
  );

  // 4. Scroll progress & back to top
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  addEventListener("scroll", () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    scrollProgress.style.width = `${total > 0 ? (scrollY / total) * 100 : 0}%`;
    backToTop.classList.toggle("visible", scrollY > 300);
  }, { passive: true });
  backToTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  // 5. Project filter (animated)
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projects = document.querySelectorAll(".proj");
  filterBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.category === f;
        p.classList.toggle("hide", !show);
        if (show) { p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop"); }
      });
    })
  );

  // 6. Scroll reveal with stagger, count-up numbers, language bars
  document.querySelectorAll(".reveal-group").forEach((g) =>
    [...g.querySelectorAll(":scope > .reveal")].forEach((el, i) => el.style.setProperty("--i", i))
  );
  const countUp = (el) => {
    const end = +el.dataset.count;
    const sfx = el.dataset.suffix || "";
    if (prefersReduced) { el.textContent = end + sfx; return; }
    const t0 = performance.now(), dur = 1400;
    (function tick(t) {
      const k = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? sfx : "");
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add("in");
      el.querySelectorAll("[data-count]").forEach(countUp);
      el.querySelectorAll(".bar-fill").forEach((b) => (b.style.width = b.dataset.w + "%"));
      setTimeout(() => el.style.setProperty("--i", 0), 1200); // snappy hover afterwards
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // 7. Active nav link on scroll
  const links = [...navLinks.querySelectorAll("a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const id = e.target.id === "certs" ? "education" : e.target.id;
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id], footer[id]").forEach((s) => spy.observe(s));

  // 8. Cursor spotlight on cards
  document.querySelectorAll(".glow").forEach((c) =>
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
    })
  );
});
