/*
Lichtbrechung nach https://github.com/archisvaze/liquid-glass

MIT License

Copyright (c) 2026 Archis Vaze

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { useEffect } from "react";

function calculateRefractionProfile(glassThickness, bezelWidth, heightFn, ior, samples) {
    samples = samples || 128;
    const eta = 1 / ior;
    function refract(nx, ny) {
        const dot = ny;
        const k = 1 - eta * eta * (1 - dot * dot);
        if (k < 0) return null;
        const sq = Math.sqrt(k);
        return [-(eta * dot + sq) * nx, eta - (eta * dot + sq) * ny];
    }
    const profile = new Float64Array(samples);
    for (let i = 0; i < samples; i++) {
        const x = i / samples;
        const y = heightFn(x);
        const dx = x < 1 ? 0.0001 : -0.0001;
        const y2 = heightFn(x + dx);
        const deriv = (y2 - y) / dx;
        const mag = Math.sqrt(deriv * deriv + 1);
        const ref = refract(-deriv / mag, -1 / mag);
        if (!ref) {
            profile[i] = 0;
            continue;
        }
        profile[i] = ref[0] * ((y * bezelWidth + glassThickness) / ref[1]);
    }
    return profile;
}

function generateDisplacementMap(w, h, radius, bezelWidth, profile, maxDisp) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
        d[i] = 128;
        d[i + 1] = 128;
        d[i + 2] = 0;
        d[i + 3] = 255;
    }

    const r = radius,
        rSq = r * r,
        r1Sq = (r + 1) ** 2;
    const rBSq = Math.max(r - bezelWidth, 0) ** 2;
    const wB = w - r * 2,
        hB = h - r * 2,
        S = profile.length;

    for (let y1 = 0; y1 < h; y1++) {
        for (let x1 = 0; x1 < w; x1++) {
            const x = x1 < r ? x1 - r : x1 >= w - r ? x1 - r - wB : 0;
            const y = y1 < r ? y1 - r : y1 >= h - r ? y1 - r - hB : 0;
            const dSq = x * x + y * y;
            if (dSq > r1Sq || dSq < rBSq) continue;
            const dist = Math.sqrt(dSq);
            const fromSide = r - dist;
            const op = dSq < rSq ? 1 : 1 - (dist - Math.sqrt(rSq)) / (Math.sqrt(r1Sq) - Math.sqrt(rSq));
            if (op <= 0 || dist === 0) continue;
            const cos = x / dist,
                sin = y / dist;
            const bi = Math.min(((fromSide / bezelWidth) * S) | 0, S - 1);
            const disp = profile[bi] || 0;
            const dX = (-cos * disp) / maxDisp,
                dY = (-sin * disp) / maxDisp;
            const idx = (y1 * w + x1) * 4;
            d[idx] = (128 + dX * 127 * op + 0.5) | 0;
            d[idx + 1] = (128 + dY * 127 * op + 0.5) | 0;
        }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
}

const BEZEL = 14; // Breite des gebogenen Rands in px
const THICKNESS = 30; // Glasdicke: größer = stärkere Verzerrung
const NS = "http://www.w3.org/2000/svg";

// Randform "convex squircle"
export const surface = (x) => Math.pow(1 - Math.pow(1 - x, 4), 0.25);

function svg(tag, attributes) {
  const element = document.createElementNS(NS, tag);
  Object.entries(attributes).forEach(([k, v]) => element.setAttribute(k, v));
  return element;
}

// Verzerrungsbild für die Linse in der Leiste
export function lensMap(w, h) {
  const radius = Math.floor(Math.min(w, h) / 2);
  const bezel = Math.min(18, radius - 1);
  const profile = calculateRefractionProfile(35, bezel, surface, 1.5);
  const scale = Math.max(...Array.from(profile, Math.abs)) || 1;
  return { w, h, scale, url: generateDisplacementMap(w, h, radius, bezel, profile, scale) };
}

// Browserweiche: Die SVG-Backdrop-Filter-Variante ist Chromium-spezifisch.
// Safari erhält stattdessen den nativen WebKit-Backdrop-Filter plus CSS-Reflexionen.
function getGlassEngine() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isWebKit = /AppleWebKit/i.test(ua) && !/(CriOS|FxiOS|EdgiOS|OPiOS)/i.test(ua);
  const chromiumBrand = navigator.userAgentData?.brands?.some(
    (brand) => /Chromium|Google Chrome|Microsoft Edge/i.test(brand.brand)
  );
  const chromiumUA = /(Chrome|Chromium|Edg)\//i.test(ua) && !/(OPR|SamsungBrowser)/i.test(ua);
  const supportsBackdrop = CSS.supports?.("backdrop-filter", "blur(1px)") ||
    CSS.supports?.("-webkit-backdrop-filter", "blur(1px)");
  return chromiumBrand || chromiumUA
    ? "chromium"
    : isIOS || isWebKit || supportsBackdrop
      ? "webkit"
      : "basic";
}

// Gibt jeder Glasfläche (Karten und Leiste) einen eigenen Filter.
export default function LiquidNav() {
  useEffect(() => {
    const engine = getGlassEngine();
    const html = document.documentElement;
    html.classList.remove("liquid-glass-chromium", "liquid-glass-safari", "liquid-glass-basic");
    html.classList.add(engine === "chromium" ? "liquid-glass-chromium" : engine === "webkit" ? "liquid-glass-safari" : "liquid-glass-basic");

    // Safari/WebKit kann SVG-Filter nicht als backdrop-filter referenzieren.
    // Dort übernimmt GlassPanel.css den nativen Blur und die optischen Layer.
    if (engine !== "chromium") {
      return () => html.classList.remove("liquid-glass-safari", "liquid-glass-basic");
    }

    const root = svg("svg", { width: 0, height: 0, "aria-hidden": "true" });
    root.style.position = "absolute";
    root.style.width = "0";
    root.style.height = "0";
    root.style.pointerEvents = "none";
    document.body.appendChild(root);

    const panels = new Map();
    let count = 0;

    function rebuild(panel) {
      const filter = panels.get(panel);
      const w = Math.round(panel.offsetWidth);
      const h = Math.round(panel.offsetHeight);
      if (!filter || w < 4 || h < 4) return;

      const css = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 22;
      const radius = Math.floor(Math.min(css, w / 2, h / 2));
      const bezel = Math.max(1, Math.min(BEZEL, radius - 1));
      const profile = calculateRefractionProfile(THICKNESS, bezel, surface, 1.5);
      const scale = Math.max(...Array.from(profile, Math.abs)) || 1;
      const url = generateDisplacementMap(w, h, radius, bezel, profile, scale);

      filter.replaceChildren(
        svg("feGaussianBlur", { in: "SourceGraphic", stdDeviation: panel.classList.contains("lens-glass") ? 0 : 1.5, result: "blurred" }),
        svg("feImage", { href: url, width: w, height: h, result: "map" }),
        svg("feDisplacementMap", { in: "blurred", in2: "map", scale, xChannelSelector: "R", yChannelSelector: "G" })
      );
      panel.style.backdropFilter = panel.classList.contains("lens-glass")
        ? `url(#${filter.id})`
        : `url(#${filter.id}) saturate(180%)`;
      panel.style.webkitBackdropFilter = panel.style.backdropFilter;
    }

    const sizes = new ResizeObserver((entries) => entries.forEach((entry) => rebuild(entry.target)));

    function scan() {
      panels.forEach((filter, panel) => {
        if (panel.isConnected) return;
        sizes.unobserve(panel);
        filter.remove();
        panels.delete(panel);
      });
      document.querySelectorAll(".glass-panel").forEach((panel) => {
        if (panels.has(panel)) return;
        const filter = svg("filter", {
          id: `liquid-${count++}`, x: 0, y: 0, width: "100%", height: "100%",
          "color-interpolation-filters": "sRGB",
        });
        root.appendChild(filter);
        panels.set(panel, filter);
        sizes.observe(panel);
        rebuild(panel);
      });
    }

    const appRoot = document.getElementById("root");
    const changes = new MutationObserver(scan);
    if (appRoot) changes.observe(appRoot, { childList: true, subtree: true });
    scan();

    return () => {
      changes.disconnect();
      sizes.disconnect();
      panels.forEach((_, panel) => {
        panel.style.backdropFilter = "";
        panel.style.webkitBackdropFilter = "";
      });
      root.remove();
      html.classList.remove("liquid-glass-chromium");
    };
  }, []);

  return null;
}
