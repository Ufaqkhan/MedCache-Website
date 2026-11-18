/* MedCache project page */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ---------------------------------------------------------------- nav */
  const nav = $("[data-nav]");
  const toggle = $("[data-nav-toggle]");
  const onScroll = () => nav && nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    $$("#nav-links a").forEach((a) =>
      a.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // scrollspy
  const links = $$("#nav-links a");
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove("is-active"));
        const a = byId.get(e.target.id);
        if (a) a.classList.add("is-active");
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  byId.forEach((_, id) => {
    const sec = document.getElementById(id);
    if (sec) spy.observe(sec);
  });

  /* ---------------------------------------------------------------- reveal */
  const reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((n) => n.classList.add("in"));
  } else {
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            ro.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    reveals.forEach((n) => ro.observe(n));
  }

  /* ---------------------------------------------------------------- tabs */
  $$("[data-tabs]").forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !on;
          if (on) panel.classList.add("in");
        }
      });
      if (focus) tab.focus();
      list.dispatchEvent(new CustomEvent("tabchange", { detail: tab }));
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const j = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        select(tabs[j], true);
      });
    });
  });

  /* ---------------------------------------------------------------- lightbox */
  const box = $("#lightbox");
  if (box && typeof box.showModal === "function") {
    const img = $("img", box);
    const cap = $("p", box);
    $$("[data-lightbox]").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        img.src = a.getAttribute("href");
        img.alt = ($("img", a) || {}).alt || "";
        cap.textContent = a.dataset.caption || "";
        box.showModal();
      })
    );
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.hasAttribute("data-close")) box.close();
    });
  }

  /* ---------------------------------------------------------------- copy */
  $$("[data-copy]").forEach((btn) => {
    const label = $("span", btn);
    btn.addEventListener("click", async () => {
      const src = $(btn.dataset.copy);
      const text = src ? src.textContent.trim() : "";
      try {
        await navigator.clipboard.writeText(text);
        label.textContent = "Copied";
      } catch {
        const r = document.createRange();
        r.selectNodeContents(src);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        label.textContent = "Press Ctrl/⌘ + C";
      }
      setTimeout(() => (label.textContent = "Copy BibTeX"), 1800);
    });
  });

  /* ---------------------------------------------------------------- videos: play only while visible */
  const vids = $$("video[data-autoplay]");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const vo = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const v = e.target;
          if (e.isIntersecting) {
            const p = v.play();
            if (p && p.catch) p.catch(() => {});
          } else if (!v.paused) {
            v.pause();
          }
        });
      },
      { threshold: 0.35 }
    );
    vids.forEach((v) => vo.observe(v));
  }

  /* ---------------------------------------------------------------- math */
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\(", right: "\\)", display: false },
      ],
      throwOnError: false,
    });
  }

  /* ================================================================ charts */
  const DATA = window.MEDCACHE_RESULTS;
  if (!DATA) return;

  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const text = (parent, x, y, s, attrs = {}) => {
    const t = svgEl("text", Object.assign({ x, y }, attrs), parent);
    t.textContent = s;
    return t;
  };
  // bar with 4px rounded data-end, square at the baseline
  const barPath = (x, y, w, h, r) => {
    r = Math.min(r, w / 2, h);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  };

  const COLOR = () => ({
    MedCache: css("--teal"),
    WorldCache: css("--coral"),
    EasyCache: css("--amber"),
    FasterCache: css("--gray-m"),
    DiCache: css("--gray-m"),
    Baseline: css("--ink"),
  });

  // tooltip
  const tip = $("#tip");
  const showTip = (html, ev) => {
    tip.innerHTML = html;
    tip.classList.add("on");
    const pad = 14;
    const r = tip.getBoundingClientRect();
    let x = ev.clientX + pad;
    let y = ev.clientY + pad;
    if (x + r.width > window.innerWidth - 8) x = ev.clientX - r.width - pad;
    if (y + r.height > window.innerHeight - 8) y = ev.clientY - r.height - pad;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  };
  const hideTip = () => tip.classList.remove("on");
  window.addEventListener("scroll", hideTip, { passive: true });

  const fmtX = (v) => `${v.toFixed(2)}×`;
  const row = (m, c) => DATA.cols.reduce((o, k, i) => ((o[k] = m.v[i]), o), { method: m.m, color: c });

  /* -------- Figure 1 right: grouped speedup bars */
  function drawSpeedup(host) {
    const pick = [
      ["t2w", "Cosmos-H-Surgical 2B", "H-Surg 2B", "Text2World"],
      ["i2w", "Cosmos-H-Surgical 2B", "H-Surg 2B", "Image2World"],
      ["t2w", "WAN2.1 14B", "WAN2.1 14B", "Text2World"],
      ["i2w", "WAN2.1 14B", "WAN2.1 14B", "Image2World"],
    ];
    const series = ["EasyCache", "WorldCache", "MedCache"];
    const C = COLOR();
    const groups = pick.map(([set, model, short, setting]) => {
      const blk = DATA[set].find((b) => b.model === model);
      return {
        short, setting, model,
        bars: series.map((s) => row(blk.rows.find((r) => r.m === s), C[s])),
      };
    });

    host.innerHTML = "";
    const W = host.clientWidth;
    if (!W) return;
    const H = Math.round(Math.max(250, Math.min(330, W * 0.78)));
    const m = { t: 18, r: 6, b: 40, l: 30 };
    const iw = W - m.l - m.r;
    const ih = H - m.t - m.b;
    const yMax = 4;
    const y = (v) => m.t + ih - (v / yMax) * ih;
    const svg = svgEl("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, host);

    const g = svgEl("g", { class: "grid" }, svg);
    for (let v = 0; v <= yMax; v++) {
      svgEl("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: v === 1 ? "ref" : "" }, g);
      text(svg, m.l - 6, y(v) + 4, `${v}×`, { "text-anchor": "end" });
    }

    const band = iw / groups.length;
    const gap = 2;
    const bw = Math.max(8, Math.min(24, (band * 0.72 - 2 * gap) / 3));
    groups.forEach((grp, gi) => {
      const gw = 3 * bw + 2 * gap;
      const x0 = m.l + gi * band + (band - gw) / 2;
      grp.bars.forEach((b, bi) => {
        const x = x0 + bi * (bw + gap);
        const top = y(b.sp);
        svgEl("path", { d: barPath(x, top, bw, y(0) - top, 4), fill: b.color }, svg);
        const isMed = b.method === "MedCache";
        const prev = grp.bars[bi - 1];
        const next = grp.bars[bi + 1];
        if (prev && !isMed && prev.sp === b.sp) {
          // identical value to the left neighbour: one shared label centred over both bars
        } else {
        const shared = next && next.method !== "MedCache" && next.sp === b.sp;
        const lbl = text(svg, shared ? x + bw + gap / 2 : x + bw / 2, top - 5, b.sp.toFixed(2), {
          "text-anchor": "middle",
          "font-size": isMed ? 10.5 : 9.5,
          class: isMed ? "t-strong" : "",
        });
        if (!isMed && !shared && bw < 20) lbl.setAttribute("display", "none");
        }
        const hit = svgEl("rect", { x: x - gap / 2, y: m.t, width: bw + gap, height: ih, class: "hit" }, svg);
        const html =
          `<b>${b.method}</b> <span class="muted">· ${grp.model} · ${grp.setting}</span><br>` +
          `Speedup <b>${fmtX(b.sp)}</b> · latency ${b.lat.toFixed(2)} s<br>Total ${b.total.toFixed(3)}`;
        hit.addEventListener("mousemove", (e) => showTip(html, e));
        hit.addEventListener("mouseleave", hideTip);
      });
      text(svg, m.l + gi * band + band / 2, H - m.b + 16, grp.short, { "text-anchor": "middle", class: "t-ink2", "font-weight": 600 });
      text(svg, m.l + gi * band + band / 2, H - m.b + 30, grp.setting, { "text-anchor": "middle" });
    });
    svgEl("line", { x1: m.l, x2: W - m.r, y1: y(0), y2: y(0), class: "axis", stroke: "#c9d1dc" }, svg);
  }

  /* -------- Results: speed vs quality small multiples */
  const niceStep = (span) => {
    for (const s of [0.002, 0.005, 0.01, 0.02, 0.05, 0.1]) if (span / s <= 5) return s;
    return 0.1;
  };

  function drawScatter(host, setting) {
    host.innerHTML = "";
    const C = COLOR();
    const order = ["FasterCache", "DiCache", "EasyCache", "WorldCache", "Baseline", "MedCache"];
    DATA[setting].forEach((blk) => {
      const cell = document.createElement("div");
      cell.className = "chart";
      host.appendChild(cell);
      const W = cell.clientWidth;
      if (!W) return;
      const H = 216;
      const m = { t: 34, r: 12, b: 30, l: 42 };
      const iw = W - m.l - m.r;
      const ih = H - m.t - m.b;
      const pts = blk.rows.map((r) => row(r, C[r.m]));
      const tot = pts.map((p) => p.total);
      let lo = Math.min(...tot);
      let hi = Math.max(...tot);
      const pad = Math.max(0.004, (hi - lo) * 0.14);
      lo -= pad;
      hi += pad;
      const step = niceStep(hi - lo);
      const xLo = 0.7;
      const xHi = 4.0;
      const X = (v) => m.l + ((v - xLo) / (xHi - xLo)) * iw;
      const Y = (v) => m.t + ih - ((v - lo) / (hi - lo)) * ih;

      const svg = svgEl("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, cell);
      cell.setAttribute("role", "img");
      cell.setAttribute(
        "aria-label",
        `${blk.model}, ${setting === "t2w" ? "Text2World" : "Image2World"}: ` +
          pts.map((p) => `${p.method} Total ${p.total.toFixed(3)} at ${fmtX(p.sp)}`).join("; ")
      );
      text(svg, 0, 14, blk.model, { class: "t-strong", "font-size": 12.5 });

      const g = svgEl("g", { class: "grid" }, svg);
      for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
        svgEl("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v) }, g);
        text(svg, m.l - 6, Y(v) + 4, v.toFixed(step < 0.01 ? 3 : 2), { "text-anchor": "end", "font-size": 10.5 });
      }
      for (let v = 1; v <= 4; v++) {
        svgEl("line", { x1: X(v), x2: X(v), y1: m.t, y2: m.t + ih }, g);
        text(svg, X(v), H - m.b + 15, `${v}×`, { "text-anchor": "middle", "font-size": 10.5 });
      }
      text(svg, W - m.r, H - 2, "speedup →", { "text-anchor": "end", "font-size": 10 });

      const sorted = order.map((k) => pts.find((p) => p.method === k)).filter(Boolean);
      sorted.forEach((p) => {
        const cx = X(p.sp);
        const cy = Y(p.total);
        if (p.method === "Baseline") {
          svgEl("circle", { cx, cy, r: 4.5, fill: "#fff", stroke: p.color, "stroke-width": 2 }, svg);
        } else {
          const r = p.method === "MedCache" ? 6.5 : 4.5;
          svgEl("circle", { cx, cy, r: r + 2, fill: "#fff" }, svg);
          svgEl("circle", { cx, cy, r, fill: p.color }, svg);
        }
      });
      const med = pts.find((p) => p.method === "MedCache");
      const mx = X(med.sp);
      const right = mx > m.l + iw * 0.72;
      text(svg, right ? mx - 10 : mx + 10, Y(med.total) + 4, "MedCache", {
        "text-anchor": right ? "end" : "start",
        class: "t-strong",
        "font-size": 11.5,
      });
      const base = pts.find((p) => p.method === "Baseline");
      text(svg, X(base.sp) + 8, Y(base.total) - 8, "uncached", { "font-size": 10 });

      // hover: list every method within reach of the pointer (handles coincident points)
      const hit = svgEl("rect", { x: m.l, y: m.t, width: iw, height: ih, class: "hit" }, svg);
      hit.addEventListener("mousemove", (e) => {
        const bb = svg.getBoundingClientRect();
        const px = e.clientX - bb.left;
        const py = e.clientY - bb.top;
        const near = pts
          .map((p) => ({ p, d: Math.hypot(X(p.sp) - px, Y(p.total) - py) }))
          .filter((o) => o.d < 14)
          .sort((a, b) => a.d - b.d);
        if (!near.length) return hideTip();
        const ref = near[0];
        const group = near.filter((o) => Math.hypot(X(o.p.sp) - X(ref.p.sp), Y(o.p.total) - Y(ref.p.total)) < 6);
        const html =
          `<span class="muted">${blk.model}</span>` +
          group
            .map(
              ({ p }) =>
                `<div class="row"><i style="background:${p.method === "Baseline" ? "#fff" : p.color}"></i>` +
                `<b>${p.method}</b></div><div class="muted">Total ${p.total.toFixed(3)} · ${fmtX(p.sp)} · ${p.lat.toFixed(2)} s</div>`
            )
            .join("");
        showTip(html, e);
      });
      hit.addEventListener("mouseleave", hideTip);
    });
  }

  const speedHost = $("#chart-speedup");
  const scatterHost = $("#scatter");
  let setting = "t2w";
  const render = () => {
    if (speedHost) drawSpeedup(speedHost);
    if (scatterHost) drawScatter(scatterHost, setting);
  };
  const resultsTabs = $('[data-tabs="results"]');
  if (resultsTabs) {
    resultsTabs.addEventListener("tabchange", (e) => {
      setting = e.detail.dataset.setting;
      if (scatterHost) drawScatter(scatterHost, setting);
    });
  }
  render();
  let raf = 0;
  let lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(render);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
})();
