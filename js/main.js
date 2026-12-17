(() => {
  const WA = "62818188826";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;
  document.documentElement.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE_OUT = "cubic-bezier(.16,1,.3,1)";
  const SPRING = "cubic-bezier(.34,1.56,.64,1)";
  const anim = (el, kf, opts) => (reduce || !el.animate ? null : el.animate(kf, opts));

  $("#yr").textContent = new Date().getFullYear();

  /* ============ Touch feedback: press scale + ripple ============ */
  // `scale` is an independent property, so it composes with any transform an element already has.
  const PRESS = ".btn, .chip, .seg span, .stepper button, .explorer__list button, .fab, .lb button, .burger, .svc, .g, .feat, .cards li, .link";
  const RIPPLE = ".btn, .chip, .seg span, .stepper button, .explorer__list button, .burger";
  const pressAmt = (el) => (el.matches(".svc, .g, .feat, .cards li, .explorer__list button") ? 0.975 : 0.94);
  const release = (el) => {
    if (!el._pressed) return;
    el._pressed = false;
    anim(el, [{ scale: pressAmt(el) }, { scale: 1 }], { duration: 420, easing: SPRING });
  };
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const el = e.target.closest(PRESS);
    if (!el) return;
    el._pressed = true;
    anim(el, [{ scale: 1 }, { scale: pressAmt(el) }], { duration: 110, easing: "ease-out", fill: "forwards" });
    const host = e.target.closest(RIPPLE);
    if (host && !reduce) {
      const r = host.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      host.appendChild(dot);
      dot.animate([{ transform: "scale(0)", opacity: 0.35 }, { transform: "scale(1)", opacity: 0 }], { duration: 650, easing: EASE_OUT })
        .onfinish = () => dot.remove();
    }
    const up = () => { release(el); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
  }, { passive: true });

  /* ============ Mobile menu ============ */
  const burger = $("#burger"), menu = $("#menu"), nav = $("#nav");
  $$("a", menu).forEach((a, i) => a.style.setProperty("--i", i));
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    if (open) { nav.classList.remove("is-hidden"); menu.style.top = nav.getBoundingClientRect().bottom + "px"; }
    menu.classList.toggle("is-open", open);
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ============ Scroll: nav hide/show, progress, hero parallax, marquee speed ============ */
  const bar = $("#progress"), bg = $("[data-parallax]"), heroCopy = $(".hero__copy"), heroBadge = $(".hero__badge");
  const stripAnim = () => $(".strip__track")?.getAnimations?.()[0];
  let lastY = scrollY, ticking = false, speed = 0;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, dy = y - lastY;
    nav.classList.toggle("is-scrolled", y > 10);
    if (!menu.classList.contains("is-open") && !document.documentElement.classList.contains("is-autoscroll") && Math.abs(dy) > 4) nav.classList.toggle("is-hidden", dy > 0 && y > 320);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (!reduce && y < innerHeight * 1.2) {
      const p = Math.min(y / innerHeight, 1);
      if (bg) bg.style.transform = `translate3d(0, ${y * 0.3}px, 0) scale(${1 + p * 0.06})`;
      if (heroCopy) { heroCopy.style.transform = `translate3d(0, ${y * 0.12}px, 0)`; heroCopy.style.opacity = 1 - p * 0.9; }
      if (heroBadge) heroBadge.style.transform = `translate3d(0, ${y * -0.08}px, 0) rotate(${y * 0.03}deg)`;
    }
    speed = Math.max(speed, Math.min(Math.abs(dy) / 6, 5)); if (dy) kickMarquee();
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  // marquee speeds up with scroll velocity, then eases back (loop sleeps when settled)
  let rate = 1, marqueeRaf = 0;
  const marquee = () => {
    const a = stripAnim();
    rate += (1 + speed - rate) * 0.08; speed *= 0.9;
    const settled = Math.abs(rate - 1) < 0.01 && speed < 0.01;
    if (settled) rate = 1;
    if (a) a.playbackRate = rate;
    marqueeRaf = settled ? 0 : requestAnimationFrame(marquee);
  };
  const kickMarquee = () => { if (!reduce && !marqueeRaf) marqueeRaf = requestAnimationFrame(marquee); };

  /* ============ Smooth wheel scrolling (mouse & trackpad; touch keeps native momentum) ============ */
  let wheelRaf = 0, wheelTarget = scrollY, wheelPos = scrollY, wheelT = 0;
  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  const wheelTick = (now) => {
    const dt = Math.min(now - wheelT, 50); wheelT = now;
    wheelPos += (wheelTarget - wheelPos) * (1 - Math.exp(-dt / 90)); // time-based glide, same feel at 60/120 Hz
    if (Math.abs(wheelTarget - wheelPos) < 0.4) wheelPos = wheelTarget;
    scrollTo(0, wheelPos);
    onScroll(); // update parallax in the same frame, no 1-frame lag jitter
    wheelRaf = wheelPos !== wheelTarget ? requestAnimationFrame(wheelTick) : 0;
  };
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const lbOpen = !document.getElementById("lb").hidden;
      if (lbOpen || e.target.closest("textarea, select")) return;
      e.preventDefault();
      if (!wheelRaf) { wheelPos = wheelTarget = scrollY; wheelT = performance.now(); }
      const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      wheelTarget = Math.max(0, Math.min(wheelTarget + d, maxScroll()));
      if (!wheelRaf) wheelRaf = requestAnimationFrame(wheelTick);
    }, { passive: false });
  }
  const stopWheel = () => { if (wheelRaf) { cancelAnimationFrame(wheelRaf); wheelRaf = 0; } };

  /* ============ Smooth anchor scrolling (eased, interruptible) ============ */
  // ease-in-out: gentle start, glides, settles softly on the section
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let scrollJob = 0;
  const stopScroll = () => { if (scrollJob) { cancelAnimationFrame(scrollJob); scrollJob = 0; document.documentElement.classList.remove("is-autoscroll"); } };
  ["wheel", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, stopScroll, { passive: true, capture: true }));
  const targetY = (el) => {
    if (el.id === "top") return 0;
    const navH = nav.offsetHeight;
    return Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - navH + 1, document.documentElement.scrollHeight - innerHeight));
  };
  const smoothTo = (el) => {
    stopScroll(); stopWheel();
    const startY = scrollY, dist = Math.abs(targetY(el) - startY);
    if (reduce || dist < 2) { scrollTo(0, targetY(el)); return; }
    const dur = Math.min(1300, Math.max(650, 420 + dist * 0.22));
    const t0 = performance.now();
    nav.classList.remove("is-hidden");
    document.documentElement.classList.add("is-autoscroll");
    const step = (now) => {
      const t = Math.min((now - t0) / dur, 1);
      // re-measure every frame so lazy images or reveals above can't make us land short
      scrollTo(0, startY + (targetY(el) - startY) * easeInOut(t));
      onScroll();
      if (t < 1) scrollJob = requestAnimationFrame(step);
      else { scrollJob = 0; document.documentElement.classList.remove("is-autoscroll"); }
    };
    scrollJob = requestAnimationFrame(step);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute("href").slice(1);
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (menu.classList.contains("is-open")) setMenu(false);
    history.pushState(null, "", "#" + id);
    smoothTo(el);
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  });

  /* ============ Active nav link ============ */
  const links = $$(".nav__links a[href^='#']");
  const secIO = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (en.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["tentang", "layanan", "produk", "galeri", "kontak"].forEach((id) => { const el = document.getElementById(id); if (el) secIO.observe(el); });

  /* ============ Reveal on scroll (stagger per batch that enters together) ============ */
  $(".about__media")?.classList.add("reveal--left");
  $(".quote")?.classList.add("reveal--right");
  $$(".svc, .feat, .cards li").forEach((el) => el.classList.add("reveal--rise"));
  $$(".g").forEach((el) => el.classList.add("reveal", "reveal--zoom"));
  const io = new IntersectionObserver((ents) => {
    ents.filter((en) => en.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((en, i) => {
        en.target.style.setProperty("--d", `${Math.min(i, 8) * 0.07}s`);
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
  }, { threshold: 0.1, rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
  // headings: kicker line draws in
  $$(".kicker").forEach((k) => io.observe(k));

  /* ============ Hero: entrance + word rotator ============ */
  const rot = $("#rotator");
  if (rot && !reduce) {
    const words = ["fleksibel", "aman", "terpercaya"];
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      rot.classList.add("out");
      setTimeout(() => { k = (k + 1) % words.length; rot.textContent = words[k]; rot.classList.remove("out"); rot.classList.add("in-word"); setTimeout(() => rot.classList.remove("in-word"), 450); }, 320);
    }, 2800);
  }

  /* ============ Features: tap to expand ============ */
  $$(".feat").forEach((f) => f.addEventListener("click", () => f.classList.toggle("is-open")));

  /* ============ Product explorer ============ */
  const stage = $(".explorer__stage"), tabs = $$(".explorer__list [role=tab]");
  const capT = $("#capT"), capD = $("#capD"), cap = $(".explorer__cap");
  const desc = {
    main: ["Main Frame", "Rangka utama scaffolding yang digunakan sebagai struktur dasar dalam pemasangan."],
    ladder: ["Ladder Frame", "Rangka scaffolding dengan bentuk tangga untuk memudahkan akses pekerja."],
    brace: ["Cross Brace", "Komponen penguat silang untuk menjaga kestabilan struktur scaffolding."],
    jack: ["Jack Base", "Komponen penyangga bawah untuk membantu menyesuaikan ketinggian dan kestabilan."],
    pin: ["Joint Pin", "Penghubung antar rangka scaffolding agar struktur dapat tersusun lebih tinggi."],
  };
  $$(".rig .p path").forEach((p) => p.setAttribute("pathLength", "1"));
  const draw = (part) => {
    $$(`.p-${part} path`).forEach((p, i) => anim(p, [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], { duration: 650, delay: i * 60, easing: EASE_OUT }));
    $$(`.p-${part} rect`).forEach((r, i) => anim(r, [{ transform: "scale(0)", transformOrigin: "center", transformBox: "fill-box" }, { transform: "scale(1)", transformOrigin: "center", transformBox: "fill-box" }], { duration: 500, delay: i * 70, easing: SPRING }));
  };
  const select = (btn, focus) => {
    if (btn.getAttribute("aria-selected") === "true" && !focus) return;
    tabs.forEach((t) => { const on = t === btn; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    const part = btn.dataset.part;
    stage.dataset.active = part;
    capT.textContent = desc[part][0]; capD.textContent = desc[part][1];
    anim(cap, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: EASE_OUT });
    draw(part);
    if (focus) btn.focus();
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", () => select(t));
    t.addEventListener("mouseenter", () => !touch && select(t));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  /* ============ Gallery filter (fade out → swap → stagger in) ============ */
  const chips = $$(".chip"), items = $$(".g");
  let filterRun = 0;
  chips.forEach((c) => c.addEventListener("click", () => {
    if (c.classList.contains("is-on")) return;
    const run = ++filterRun;
    chips.forEach((x) => { x.classList.toggle("is-on", x === c); x.setAttribute("aria-pressed", x === c); });
    const f = c.dataset.f;
    const leaving = items.filter((it) => !it.classList.contains("is-hidden"));
    const fades = leaving.map((it) => anim(it, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.96)" }], { duration: 160, easing: "ease-in", fill: "forwards" }));
    setTimeout(() => {
      if (run !== filterRun) return;
      fades.forEach((a) => a && a.cancel());
      let n = 0;
      items.forEach((it) => {
        const show = f === "all" || it.dataset.c === f;
        it.classList.toggle("is-hidden", !show);
        it.classList.add("in");
        if (show) anim(it, [{ opacity: 0, transform: "translateY(16px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: Math.min(n++, 10) * 45, easing: EASE_OUT, fill: "backwards" });
      });
    }, reduce ? 0 : 170);
  }));

  /* ============ Lightbox ============ */
  const lb = $("#lb"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let cur = 0, lastFocus = null;
  const visible = () => items.filter((i) => !i.classList.contains("is-hidden"));
  const show = (i, dir = 0) => {
    const v = visible(); cur = (i + v.length) % v.length;
    const img = $("img", v[cur]);
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbCap.textContent = img.alt;
    if (dir) anim(lbImg, [{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: "none" }], { duration: 380, easing: EASE_OUT });
  };
  const open = (it) => {
    lastFocus = document.activeElement; show(visible().indexOf(it));
    lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbX").focus();
    anim(lb, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    anim(lbImg, [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: EASE_OUT });
  };
  const close = () => {
    const a = anim(lb, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-in" });
    const done = () => { lb.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
    a ? (a.onfinish = done) : done();
  };
  items.forEach((it) => {
    it.tabIndex = 0; it.setAttribute("role", "button"); it.setAttribute("aria-label", "Perbesar foto: " + $("img", it).alt);
    it.addEventListener("click", () => open(it));
    it.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(it); } });
  });
  $("#lbX").addEventListener("click", close);
  $("#lbP").addEventListener("click", () => show(cur - 1, -1));
  $("#lbN").addEventListener("click", () => show(cur + 1, 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "FIGURE") close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(cur - 1, -1);
    if (e.key === "ArrowRight") show(cur + 1, 1);
    if (e.key === "Tab") {
      const f = $$("button", lb); const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  // swipe with the image following the finger
  let sx = 0, dx = 0, dragging = false;
  lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; dx = 0; dragging = true; lbImg.style.transition = "none"; }, { passive: true });
  lb.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    dx = e.touches[0].clientX - sx;
    lbImg.style.transform = `translateX(${dx}px) rotate(${dx * 0.02}deg)`;
    lbImg.style.opacity = 1 - Math.min(Math.abs(dx) / 400, 0.5);
  }, { passive: true });
  lb.addEventListener("touchend", () => {
    dragging = false;
    lbImg.style.transition = "transform .35s cubic-bezier(.16,1,.3,1), opacity .35s";
    lbImg.style.transform = ""; lbImg.style.opacity = "";
    if (Math.abs(dx) > 60) { lbImg.style.transition = ""; show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
  });

  /* ============ Quote form -> WhatsApp ============ */
  const form = $("#quote"), qty = $("#q-qty"), loc = $("#q-loc"), err = $("#q-loc-err");
  $$("[data-step]", form).forEach((b) => b.addEventListener("click", () => {
    qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) + Number(b.dataset.step));
    anim(qty, [{ transform: `translateY(${b.dataset.step > 0 ? -6 : 6}px)`, opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 260, easing: EASE_OUT });
  }));
  loc.addEventListener("input", () => { if (loc.value.trim()) { loc.removeAttribute("aria-invalid"); err.hidden = true; } });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!loc.value.trim()) {
      loc.setAttribute("aria-invalid", "true"); err.hidden = false; loc.focus();
      anim(loc, [{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(0)" }], { duration: 360, easing: "ease-out" });
      return;
    }
    const d = new FormData(form);
    const lines = [
      "Halo Cempaka Pratama, saya minta penawaran sewa scaffolding.",
      d.get("name") ? `Nama: ${d.get("name")}` : null,
      `Jenis pekerjaan: ${d.get("job")}`,
      `Durasi sewa: ${d.get("dur")}`,
      `Perkiraan jumlah: ${Math.max(1, parseInt(d.get("qty"), 10) || 1)} set`,
      `Lokasi proyek: ${d.get("loc")}`,
      d.get("note") ? `Catatan: ${d.get("note")}` : null,
    ].filter(Boolean).join("\n");
    const btn = $("button[type=submit]", form), label = btn.innerHTML;
    btn.setAttribute("aria-busy", "true");
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Membuka WhatsApp…';
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines)}`, "_blank", "noopener");
    setTimeout(() => { btn.removeAttribute("aria-busy"); btn.innerHTML = label; }, 1600);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) $$("[aria-busy]").forEach((b) => b.removeAttribute("aria-busy")); });
})();
