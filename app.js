(() => {
  const state = {
    r: 52,
    g: 119,
    b: 56,
    a: 1,
    source: "hex",
  };

  const presets = [
    { hex: "#347738", label: "笔记绿" },
    { hex: "#0f0a", label: "4位绿透明" },
    { hex: "#87CEEB", label: "skyblue" },
    { hex: "#E63B7A", label: "笔记粉" },
    { hex: "#FF0000", label: "纯红" },
    { hex: "#0F0A1A", label: "墨紫" },
    { hex: "#F4C430", label: "琥珀" },
    { hex: "#2B6CFF", label: "钴蓝" },
  ];

  const atlas = [
    {
      id: "named",
      title: "具名色 Named",
      rec: false,
      sample: "skyblue",
      trans: false,
      desc: "浏览器内置英文色名。适合草稿，生产里更建议换成 HEX / OKLCH，避免同名色在不同环境略有差异。",
      code: "background: skyblue;\nbackground-color: transparent;",
    },
    {
      id: "hex",
      title: "十六进制 HEX",
      rec: true,
      sample: "#347738",
      trans: false,
      desc: "最常见。3/4/6/8 位都合法。你笔记里的 #0f0a 是 4 位简写，等于 #00ff00aa。",
      code: "background-color: #347738;\nbackground: #0f0a; /* #00ff00aa */",
    },
    {
      id: "rgb",
      title: "RGB / RGBA",
      rec: true,
      sample: "rgb(230 59 122 / 0.7)",
      trans: true,
      desc: "通道按光的三原色拆开。alpha 必须是 0–1 或百分比，不能写单词 alpha。",
      code: "background-color: rgb(230 59 122 / 0.7);\n/* 旧写法 */ rgba(230, 59, 122, 0.7);",
    },
    {
      id: "hsl",
      title: "HSL",
      rec: true,
      sample: "hsl(0 100% 50% / 0.6)",
      trans: true,
      desc: "按色相、饱和度、明度思考。现代语法用空格，斜杠两侧留空：hsl(0 100% 50% / 0.6)。",
      code: "background-color: hsl(0 100% 50% / 0.6);",
    },
    {
      id: "hwb",
      title: "HWB",
      rec: false,
      sample: "hwb(12 20% 10%)",
      trans: false,
      desc: "色相 + 加白 + 加黑，接近画家调色。占位符 hwb(hue white black) 不能直接用。",
      code: "background-color: hwb(12 20% 10%);\nbackground-color: hwb(145 10% 40% / 0.9);",
    },
    {
      id: "lab",
      title: "Lab (CIELAB)",
      rec: false,
      sample: "lab(52% -32 28)",
      trans: false,
      desc: "基于人眼对立色：L 明度，a 绿↔红，b 蓝↔黄。计算友好，手写不直观。",
      code: "background-color: lab(52% -32 28);\nbackground-color: lab(70% 20 40 / 0.8);",
    },
    {
      id: "lch",
      title: "LCH",
      rec: false,
      sample: "lch(52% 43 138)",
      trans: false,
      desc: "Lab 的极坐标版：明度、彩度、色相。比 Lab 好读，但均匀性不如 OKLCH。",
      code: "background-color: lch(52% 43 138);\nbackground-color: lch(62% 55 20 / 0.85);",
    },
    {
      id: "oklab",
      title: "OKLab",
      rec: false,
      sample: "oklab(62% -0.09 0.07)",
      trans: false,
      desc: "改进过的 Lab，混色和渐变更自然。a/b 是笛卡尔坐标，日常更常用它的极坐标版 OKLCH。",
      code: "background-color: oklab(62% -0.09 0.07);\nbackground-color: oklab(0.7 0.1 0.05);",
    },
    {
      id: "oklch",
      title: "OKLCH",
      rec: true,
      sample: "oklch(62% 0.19 8)",
      trans: false,
      desc: "当前最值得作为「主题色系统」的格式。固定 L 转 H，明度观感稳定，做 hover / 色阶最省心。",
      code: "background-color: oklch(62% 0.19 8);\nbackground-color: oklch(52% 0.12 145 / 0.9);",
    },
  ];

  const els = {
    picker: document.getElementById("colorPicker"),
    hexInput: document.getElementById("hexInput"),
    alpha: document.getElementById("alphaSlider"),
    alphaLabel: document.getElementById("alphaLabel"),
    live: document.getElementById("liveSwatch"),
    mark: document.getElementById("brandMark"),
    outHex: document.getElementById("outHex"),
    outRgb: document.getElementById("outRgb"),
    outHsl: document.getElementById("outHsl"),
    outOklch: document.getElementById("outOklch"),
    partsHex: document.getElementById("partsHex"),
    slidersRgb: document.getElementById("slidersRgb"),
    slidersHsl: document.getElementById("slidersHsl"),
    slidersOklch: document.getElementById("slidersOklch"),
    presets: document.getElementById("presets"),
    atlas: document.getElementById("atlas"),
    same: document.getElementById("sameGrid"),
    toast: document.getElementById("toast"),
  };

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function lin(c) {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }

  function gam(c) {
    const x = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return clamp(Math.round(x * 255), 0, 255);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        default: h = (r - g) / d + 4;
      }
      h *= 60;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return {
      r: clamp(Math.round((r + m) * 255), 0, 255),
      g: clamp(Math.round((g + m) * 255), 0, 255),
      b: clamp(Math.round((b + m) * 255), 0, 255),
    };
  }

  function rgbToOklab(r, g, b) {
    const lr = lin(r), lg = lin(g), lb = lin(b);
    const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
    const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
    const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
    const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
    return {
      L: 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
      a: 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
      b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
    };
  }

  function oklabToRgb(L, a, b) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
    const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const lb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    return { r: gam(lr), g: gam(lg), b: gam(lb) };
  }

  function oklabToOklch(lab) {
    const C = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
    let H = Math.atan2(lab.b, lab.a) * 180 / Math.PI;
    if (H < 0) H += 360;
    return { L: lab.L, C, H: C < 1e-6 ? 0 : H };
  }

  function oklchToOklab(L, C, H) {
    const rad = H * Math.PI / 180;
    return { L, a: C * Math.cos(rad), b: C * Math.sin(rad) };
  }

  function parseHex(raw) {
    let s = raw.trim().replace(/^#/, "");
    if (![3, 4, 6, 8].includes(s.length) || /[^0-9a-f]/i.test(s)) return null;
    if (s.length === 3 || s.length === 4) {
      s = s.split("").map((ch) => ch + ch).join("");
    }
    const n = parseInt(s, 16);
    if (s.length === 6) {
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: state.a };
    }
    return {
      r: (n >> 24) & 255,
      g: (n >> 16) & 255,
      b: (n >> 8) & 255,
      a: ((n & 255) / 255),
    };
  }

  function toHex(r, g, b, a = 1) {
    const h = (n) => n.toString(16).padStart(2, "0");
    const base = `#${h(r)}${h(g)}${h(b)}`;
    if (a >= 0.999) return base.toUpperCase();
    return `${base}${h(Math.round(a * 255))}`.toUpperCase();
  }

  function fmt(n, d = 0) {
    const x = Number(n.toFixed(d));
    return String(x);
  }

  function cssRgb(r, g, b, a) {
    return a >= 0.999 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${fmt(a, 2)})`;
  }

  function cssHsl(h, s, l, a) {
    const core = `hsl(${fmt(h, 1)} ${fmt(s, 1)}% ${fmt(l, 1)}%`;
    return a >= 0.999 ? `${core})` : `${core} / ${fmt(a, 2)})`;
  }

  function cssOklch(L, C, H, a) {
    const core = `oklch(${fmt(L * 100, 1)}% ${fmt(C, 3)} ${fmt(H, 1)}`;
    return a >= 0.999 ? `${core})` : `${core} / ${fmt(a, 2)})`;
  }

  function hexParts(hex) {
    const raw = hex.replace("#", "");
    const pairs = raw.match(/.{1,2}/g) || [];
    const labels = ["R", "G", "B", "A"];
    return pairs.map((p, i) => ({
      k: labels[i],
      v: i === 3 ? `${parseInt(p, 16)} / 255` : String(parseInt(p, 16)),
    }));
  }

  const sliderRefs = {};

  function mountSlider(parent, id, label, min, max, step, onInput) {
    const wrap = document.createElement("label");
    wrap.className = "slider-block";
    wrap.innerHTML = `
      <div class="slider-head"><span>${label}</span><b>0</b></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${min}" />
    `;
    const input = wrap.querySelector("input");
    const readout = wrap.querySelector("b");
    input.addEventListener("input", (e) => onInput(Number(e.target.value)));
    parent.append(wrap);
    sliderRefs[id] = { input, readout };
  }

  function setSlider(id, value, digits = 0) {
    const ref = sliderRefs[id];
    if (!ref) return;
    const shown = Number(value).toFixed(digits);
    if (document.activeElement !== ref.input) ref.input.value = shown;
    ref.readout.textContent = Number(shown).toString();
  }

  function currentHsl() {
    return rgbToHsl(state.r, state.g, state.b);
  }

  function currentOklch() {
    return oklabToOklch(rgbToOklab(state.r, state.g, state.b));
  }

  function mountSliders() {
    mountSlider(els.slidersRgb, "sr", "R 红", 0, 255, 1, (v) => {
      state.r = v; state.source = "rgb"; render();
    });
    mountSlider(els.slidersRgb, "sg", "G 绿", 0, 255, 1, (v) => {
      state.g = v; state.source = "rgb"; render();
    });
    mountSlider(els.slidersRgb, "sb", "B 蓝", 0, 255, 1, (v) => {
      state.b = v; state.source = "rgb"; render();
    });

    mountSlider(els.slidersHsl, "hh", "H 色相", 0, 360, 1, (v) => {
      const hsl = currentHsl();
      applyHsl(v, hsl.s, hsl.l);
    });
    mountSlider(els.slidersHsl, "hs", "S 饱和", 0, 100, 1, (v) => {
      const hsl = currentHsl();
      applyHsl(hsl.h, v, hsl.l);
    });
    mountSlider(els.slidersHsl, "hl", "L 明度", 0, 100, 1, (v) => {
      const hsl = currentHsl();
      applyHsl(hsl.h, hsl.s, v);
    });

    mountSlider(els.slidersOklch, "ol", "L 明度", 0, 100, 0.1, (v) => {
      const o = currentOklch();
      applyOklch(v / 100, o.C, o.H);
    });
    mountSlider(els.slidersOklch, "oc", "C 彩度", 0, 0.4, 0.001, (v) => {
      const o = currentOklch();
      applyOklch(o.L, v, o.H);
    });
    mountSlider(els.slidersOklch, "oh", "H 色相", 0, 360, 0.1, (v) => {
      const o = currentOklch();
      applyOklch(o.L, o.C, v);
    });
  }

  function syncSliders() {
    const hsl = currentHsl();
    const oklch = currentOklch();
    setSlider("sr", state.r);
    setSlider("sg", state.g);
    setSlider("sb", state.b);
    setSlider("hh", hsl.h, 0);
    setSlider("hs", hsl.s, 0);
    setSlider("hl", hsl.l, 0);
    setSlider("ol", oklch.L * 100, 1);
    setSlider("oc", oklch.C, 3);
    setSlider("oh", oklch.H, 1);
  }

  function applyHsl(h, s, l) {
    const rgb = hslToRgb(h, s, l);
    state.r = rgb.r; state.g = rgb.g; state.b = rgb.b;
    state.source = "hsl";
    render();
  }

  function applyOklch(L, C, H) {
    const lab = oklchToOklab(L, C, H);
    const rgb = oklabToRgb(lab.L, lab.a, lab.b);
    state.r = rgb.r; state.g = rgb.g; state.b = rgb.b;
    state.source = "oklch";
    render();
  }

  function applyHexString(raw, keepAlpha = false) {
    const parsed = parseHex(raw);
    if (!parsed) return false;
    state.r = parsed.r;
    state.g = parsed.g;
    state.b = parsed.b;
    if (!keepAlpha) state.a = parsed.a;
    state.source = "hex";
    return true;
  }

  function render(skipHexField = false) {
    const { r, g, b, a } = state;
    const hex = toHex(r, g, b, a);
    const hexOpaque = toHex(r, g, b, 1);
    const hsl = rgbToHsl(r, g, b);
    const oklch = oklabToOklch(rgbToOklab(r, g, b));

    document.documentElement.style.setProperty("--live", hexOpaque);
    document.documentElement.style.setProperty("--live-a", String(a));
    els.live.style.background = cssRgb(r, g, b, a);
    els.mark.style.background = hexOpaque;
    els.picker.value = hexOpaque.toLowerCase();
    if (!skipHexField && document.activeElement !== els.hexInput) {
      els.hexInput.value = hex;
    }
    els.alpha.value = String(Math.round(a * 100));
    els.alphaLabel.textContent = `${Math.round(a * 100)}%`;

    els.outHex.textContent = hex;
    els.outRgb.textContent = cssRgb(r, g, b, a);
    els.outHsl.textContent = cssHsl(hsl.h, hsl.s, hsl.l, a);
    els.outOklch.textContent = cssOklch(oklch.L, oklch.C, oklch.H, a);

    els.partsHex.innerHTML = hexParts(hex).map((p) => `<div><dt>${p.k}</dt><dd>${p.v}</dd></div>`).join("");

    els.same.innerHTML = [
      ["HEX", hex],
      ["RGB", cssRgb(r, g, b, a)],
      ["HSL", cssHsl(hsl.h, hsl.s, hsl.l, a)],
      ["OKLCH", cssOklch(oklch.L, oklch.C, oklch.H, a)],
    ].map(([k, v]) => `
      <article class="same-card">
        <div class="bar" style="background:${cssRgb(r, g, b, a)}"></div>
        <div class="meta"><div class="k">${k}</div><code>${v}</code></div>
      </article>
    `).join("");

    syncSliders();
  }

  function toast(text) {
    els.toast.textContent = text;
    els.toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { els.toast.hidden = true; }, 1400);
  }

  function buildPresets() {
    els.presets.innerHTML = "";
    presets.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.title = `${p.label} ${p.hex}`;
      btn.style.background = p.hex.length <= 5 ? "#00ff00" : p.hex;
      if (p.hex === "#0f0a") {
        btn.style.background = "#00ff00aa";
      }
      btn.addEventListener("click", () => {
        applyHexString(p.hex);
        render();
      });
      els.presets.append(btn);
    });
  }

  function buildAtlas() {
    els.atlas.innerHTML = atlas.map((item) => `
      <article class="atlas-card${item.rec ? " star" : ""}">
        <div class="atlas-top">
          <h3>${item.title}</h3>
          ${item.rec ? '<span class="tag rec">推荐</span>' : '<span class="tag">补充</span>'}
        </div>
        <div class="sample${item.trans ? " trans" : ""}"><span style="background:${item.sample}"></span></div>
        <p>${item.desc}</p>
        <pre>${item.code}</pre>
      </article>
    `).join("");
  }

  els.picker.addEventListener("input", (e) => {
    applyHexString(e.target.value, true);
    render();
  });

  els.hexInput.addEventListener("input", (e) => {
    if (applyHexString(e.target.value)) render(true);
  });

  els.hexInput.addEventListener("blur", () => render());

  els.alpha.addEventListener("input", (e) => {
    state.a = Number(e.target.value) / 100;
    render();
  });

  document.querySelectorAll(".copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy");
      const text = document.getElementById(id).textContent;
      try {
        await navigator.clipboard.writeText(text);
        toast("已复制 " + text);
      } catch {
        toast("复制失败，请手动选中");
      }
    });
  });

  buildPresets();
  buildAtlas();
  mountSliders();
  render();
})();
