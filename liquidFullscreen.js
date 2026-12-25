(function liquidFullscreen() {
  const S = window.Spicetify;
  if (!S?.Player?.addEventListener || !S.CosmosAsync || !document.body) return setTimeout(liquidFullscreen, 300);
  if (window.__liquidGlassFullscreenLoaded) return;
  window.__liquidGlassFullscreenLoaded = true;

  const css = document.createElement("style");
  css.textContent = `
  #lgfs{position:fixed;inset:0;z-index:99999;display:none;background:#0b0b10;color:#fff;overflow:hidden;animation:lgfs-in .35s cubic-bezier(.32,.72,0,1)}
  #lgfs.open{display:grid;grid-template-columns:1fr 1.2fr;gap:5vw;padding:7vh 6vw;box-sizing:border-box}
  #lgfs canvas{position:absolute;inset:-5%;width:110%;height:110%;opacity:.55}
  #lgfs .left,#lgfs .lyrics{position:relative;min-height:0}
  #lgfs .left{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:14px}
  #lgfs img{width:min(34vw,54vh);aspect-ratio:1;object-fit:cover;border-radius:24px;box-shadow:0 30px 60px rgba(0,0,0,.45);transition:transform .4s cubic-bezier(.32,.72,0,1)}
  #lgfs.paused img{transform:scale(.9)}
  #lgfs h1{font-size:clamp(22px,2.4vw,40px);margin:8px 0 0;color:#fff}
  #lgfs .artist{opacity:.65;font-size:clamp(15px,1.4vw,22px)}
  #lgfs .bar{width:min(34vw,54vh);height:6px;border-radius:3px;background:rgba(255,255,255,.2);cursor:pointer;overflow:hidden}
  #lgfs .fill{height:100%;background:#fff;transform-origin:left;transform:scaleX(0)}
  #lgfs button{border:0;color:#fff;background:rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.25);width:56px;height:56px;border-radius:50%;margin:0 8px;font-size:20px;cursor:pointer;transition:transform .2s}
  #lgfs button:active{transform:scale(.9)}
  #lgfs .close{position:absolute;top:20px;right:20px;width:40px;height:40px;font-size:16px;z-index:1}
  #lgfs .lyrics{overflow-y:auto;scrollbar-width:none;mask-image:linear-gradient(transparent,#000 20%,#000 75%,transparent)}
  #lgfs .lyrics p{font-size:clamp(22px,2.6vw,44px);font-weight:700;line-height:1.25;margin:0;padding:.35em 0;opacity:.3;transform-origin:left;transform:scale(.94);transition:opacity .3s,transform .3s}
  #lgfs .lyrics p.on{opacity:1;transform:none}
  #lgfs .lyrics.plain p{opacity:.85}
  #lgfs .lyrics p:first-child{margin-top:30vh}#lgfs .lyrics p:last-child{margin-bottom:40vh}
  #lgfs::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 70% at 15% 90%,var(--lg-accent,#456),transparent 70%),radial-gradient(50% 60% at 90% 5%,var(--lg-accent2,#645),transparent 70%);opacity:.35}
  #lgfs .left,#lgfs .lyrics,#lgfs .close{z-index:1}
  #lgfs .times{display:flex;justify-content:space-between;width:min(34vw,54vh);margin-top:-8px;font-size:13px;opacity:.6;font-variant-numeric:tabular-nums}
  #lgfs .controls{display:flex;align-items:center;gap:14px}
  #lgfs .controls button{display:grid;place-items:center;margin:0;padding:0}
  #lgfs .controls .play{width:76px;height:76px;background:#fff;color:#111}
  #lgfs .controls .small{width:44px;height:44px;background:transparent;box-shadow:none;opacity:.55}
  #lgfs .controls .small.on{opacity:1;background:rgba(255,255,255,.2)}
  #lgfs button:hover{transform:scale(1.07)}
  #lgfs.solo{grid-template-columns:1fr}#lgfs.solo .lyrics{display:none}
  #lgfs .controls,#lgfs .close{transition:opacity .4s,transform .2s}
  #lgfs.idle{cursor:none}#lgfs.idle .controls,#lgfs.idle .close{opacity:0}
  @media (max-aspect-ratio:1/1){#lgfs.open{grid-template-columns:1fr;grid-template-rows:auto 1fr}#lgfs img{width:30vh}#lgfs .bar,#lgfs .times{width:70vw}}
  #lgfs .lyrics p{opacity:1;color:#92929b}
  #lgfs .lyrics .lg-word,.lg-video-caption .lg-word{position:relative;display:inline-block;color:#92929b;text-shadow:none}
  #lgfs .lyrics .lg-word::after,.lg-video-caption .lg-word::after{content:attr(data-text);position:absolute;inset:-.35em -.45em;padding:.35em .45em;box-sizing:border-box;pointer-events:none;white-space:pre;color:#fff;text-shadow:0 0 7px rgba(255,255,255,.65),0 0 18px rgba(255,255,255,.38);opacity:0;mask-image:linear-gradient(to right,#000 calc((100% - .9em) * var(--fill,0) + .45em - .12em),transparent calc((100% - .9em) * var(--fill,0) + .45em + .12em))}
  #lgfs .lyrics p.past .lg-word::after,#lgfs .lyrics p.on .lg-word.sweeping::after,.lg-video-caption .lg-word.sweeping::after{opacity:1}
  #lgfs .lyrics p.past .lg-word::after,#lgfs .lyrics .lg-word.complete::after,.lg-video-caption .lg-word.complete::after{mask-image:none}
  #lgfs .lyrics p.past{color:#fff;text-shadow:0 0 7px rgba(255,255,255,.65),0 0 18px rgba(255,255,255,.38)}
  #lgfs .lyrics.plain p{color:#fff}
  .lg-video-caption{position:fixed;z-index:2147483646;left:8%;right:8%;bottom:10%;display:flex;justify-content:center;pointer-events:none;text-align:center;color:#fff;font:600 clamp(20px,3vw,48px)/1.3 -apple-system,"Segoe UI",sans-serif;opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .22s cubic-bezier(.32,.72,0,1)}
  .lg-video-caption.visible{opacity:1;transform:none}
  .lg-video-caption .lg-caption-line{white-space:pre-wrap;overflow-wrap:anywhere}
  .lg-video-fullscreen:fullscreen video{width:100%;height:100%;object-fit:contain}
  video.lg-video-fullscreen::cue{color:white;background-color:transparent;font-size:clamp(20px,3vw,48px);font-weight:650;text-shadow:0 0 7px rgba(255,255,255,.65),0 0 18px rgba(255,255,255,.38)}
  video.lg-video-fullscreen::cue(:past){color:white;text-shadow:0 0 7px rgba(255,255,255,.65),0 0 18px rgba(255,255,255,.38)}
  video.lg-video-fullscreen::cue(:future){color:#92929b;text-shadow:none}
  @keyframes lgfs-in{from{opacity:0;transform:scale(1.03)}}
  @media (prefers-reduced-motion:reduce){#lgfs,#lgfs *,.lg-video-caption,.lg-video-caption .lg-word{animation:none!important;transition:none!important}}`;
  document.head.append(css);

  const root = document.createElement("div");
  root.id = "lgfs";
  root.innerHTML = `<canvas width="12" height="12"></canvas>
  <button class="close" aria-label="Schließen">✕</button>
  <div class="left"><img alt=""><h1></h1><div class="artist"></div><div class="bar"><div class="fill"></div></div>
  <div class="times"><span class="now"></span><span class="total"></span></div>
  <div class="controls"><button data-a="toggleShuffle" class="small" aria-label="Zufall"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M3 6h3l9 10h3v-3l4 4-4 4v-3h-4L5 8H3zm0 10h2l3-3 1.3 1.5L6 18H3zm9-7 3-3h3V3l4 4-4 4V8h-2l-2.700 2.500z"/></svg></button><button data-a="back" class="" aria-label="Zurück"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M6 5h2v14H6zm13 0v14L9 12z"/></svg></button><button data-a="togglePlay" class="play" aria-label="Play/Pause"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg></button><button data-a="next" class="" aria-label="Weiter"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M16 5h2v14h-2zM5 5l10 7-10 7z"/></svg></button><button data-a="toggleHeart" class="small" aria-label="Lieblingssong"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 21 4 13C-1 8 6 0 12 6c6-6 13 2 8 7z"/></svg></button></div></div>
  <div class="lyrics"></div>`;
  document.body.append(root);
  const $ = (s) => root.querySelector(s);
  let lines = [], active = -1, timer = null, request = 0;

  const coverUrl = (m = {}) => (m.image_xlarge_url || m.image_url || "").replace("spotify:image:", "https://i.scdn.co/image/");

  function hex(h, s, l) {
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const c = l / 100 - (s / 100) * Math.min(l / 100, 1 - l / 100) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(c * 255).toString(16).padStart(2, "0");
    };
    return f(0) + f(8) + f(4);
  }
  function setColor(name, value) {
    const st = document.documentElement.style;
    st.setProperty(`--spice-${name}`, `#${value}`);
    st.setProperty(`--spice-rgb-${name}`, value.match(/../g).map((x) => parseInt(x, 16)).join(","));
  }
  // Zählt die kräftigsten Farbtöne in einem 32x32-Bild
  function palette(img) {
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, 32, 32);
    const d = x.getImageData(0, 0, 32, 32).data;
    const bins = Array.from({ length: 24 }, (_, i) => ({ w: 0, s: 0, h: i * 15 + 7 }));
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const max = Math.max(r, g, b), diff = max - Math.min(r, g, b);
      if (diff < 0.12 || max < 0.15) continue;
      const h = 60 * (max === r ? ((g - b) / diff + 6) % 6 : max === g ? (b - r) / diff + 2 : (r - g) / diff + 4);
      const bin = bins[Math.floor(h / 15) % 24];
      bin.w += diff * max; bin.s += (diff / max) * diff * max;
    }
    bins.sort((a, b) => b.w - a.w);
    const main = bins[0];
    const second = bins.slice(1).find((b) => b.w > main.w * 0.2 && Math.abs(b.h - main.h) > 30) || main;
    const sat = main.w > 4 ? Math.min(85, Math.max(45, (main.s / main.w) * 100)) : 0;
    return { h: main.h, h2: second.h, s: sat };
  }
  let themeImage = null;
  function releaseThemeImage() {
    if (!themeImage) return;
    themeImage.onload = themeImage.onerror = null;
    themeImage.removeAttribute("src");
    themeImage = null;
  }
  function theme() {
    if (document.hidden) return;
    releaseThemeImage();
    const m = S.Player.data?.item?.metadata;
    if (!m) return;
    const img = themeImage = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (themeImage === img) themeImage = null;
      if (document.hidden) return;
      if (coverUrl(S.Player.data?.item?.metadata) !== coverUrl(m)) return;
      let colors;
      try { colors = palette(img); } catch { return; }
      const { h, h2, s: sat } = colors;
      const text = getComputedStyle(document.documentElement).getPropertyValue("--spice-rgb-text").split(",");
      const dark = Number(text[0]) > 128;
      const bg = Math.min(sat, 35);
      setColor("button", hex(h, sat, dark ? 66 : 36));
      setColor("button-active", hex(h, sat, dark ? 74 : 42));
      for (const [name, d, l] of [["main", 7, 95], ["sidebar", 7, 95], ["player", 12, 98], ["main-elevated", 14, 99], ["card", 17, 99]])
        setColor(name, hex(h, bg, dark ? d : l));
      const st = document.documentElement.style;
      st.setProperty("--lg-accent", `#${hex(h, sat, 55)}`);
      st.setProperty("--lg-accent2", `#${hex(h2, sat, 50)}`);
    };
    img.onerror = () => { if (themeImage === img) themeImage = null; };
    img.src = coverUrl(m);
  }

  // Spotify liefert häufig Zeilenzeiten. Wortzeiten werden dann innerhalb
  // der Zeile anhand der Wortlängen geschätzt.
  function appendWords(element, line, nextTime) {
    const text = line.text || "";
    const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
    const tokens = [...text.matchAll(/\S+|\s+/gu)];
    const words = tokens.filter((m) => !/^\s+$/u.test(m[0]));
    const weights = words.map((m) => Math.max(2, [...m[0]].length));
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    const start = line.time;
    const estimatedEnd = start + Math.max(700, total * 85 + words.length * 25);
    const end = Math.max(start, Math.min(
      Number.isFinite(nextTime) ? nextTime : Infinity,
      Number.isFinite(line.end) && line.end > start ? line.end : estimatedEnd
    ));
    const syllables = Array.isArray(line.syllables) ? line.syllables : [];
    const joined = syllables.map((s) => s.words || "").join("");
    let offset = 0;
    const segments = syllables.map((s) => {
      const segment = { from: offset, to: offset + (s.words || "").length, time: Number(s.startTimeMs) };
      offset = segment.to;
      return segment;
    });
    const result = [];
    let used = 0, index = 0;
    for (const token of tokens) {
      if (/^\s+$/u.test(token[0])) { element.append(token[0]); continue; }
      const segment = joined === text ? segments.find((s) => s.from <= token.index && s.to > token.index) : null;
      const at = Number.isFinite(start)
        ? (Number.isFinite(segment?.time) && segment.time >= start && segment.time <= end
          ? segment.time : start + (used / total) * (end - start))
        : null;
      const span = document.createElement("span");
      span.className = "lg-word";
      span.textContent = token[0];
      span.setAttribute("data-text", token[0]);
      element.append(span);
      const offsets = segmenter ? [...segmenter.segment(token[0])].map((s) => s.index) : [];
      if (!segmenter) {
        let offset = 0;
        for (const ch of token[0]) { offsets.push(offset); offset += ch.length; }
      }
      offsets.push(token[0].length);
      result.push({ el: span, start: at, end: null, fill: 0, offsets, edges: null });
      used += weights[index++];
    }
    result.forEach((word, i) => { word.end = result[i + 1]?.start ?? (Number.isFinite(start) ? end : null); });
    return result;
  }

  function glyphEdges(word) {
    const count = word.offsets.length - 1;
    const fallback = () => Array.from({ length: count + 1 }, (_, i) => i / count);
    try {
      const node = word.el.firstChild, rect = word.el.getBoundingClientRect();
      if (!node || !rect.width) return fallback();
      const range = document.createRange(), edges = [0];
      for (let i = 0; i < count; i++) {
        range.setStart(node, word.offsets[i]);
        range.setEnd(node, word.offsets[i + 1]);
        edges.push(Math.max(edges[i], Math.min(1, (range.getBoundingClientRect().right - rect.left) / rect.width)));
      }
      edges[count] = 1;
      return edges;
    } catch { return fallback(); }
  }

  function lightWords(words, pos) {
    for (const word of words || []) {
      const progress = word.start == null ? 0 : (pos - word.start) / Math.max(1, word.end - word.start);
      const t = Math.max(0, Math.min(1, progress));
      let fill = t;
      if (t > 0 && t < 1) {
        word.edges ||= glyphEdges(word);
        const count = word.offsets.length - 1, cursor = t * count;
        const i = Math.min(count - 1, Math.floor(cursor)), part = cursor - i;
        fill = word.edges[i] + (word.edges[i + 1] - word.edges[i]) * part;
      }
      fill = Math.round(fill * 10000) / 10000;
      if (fill === word.fill) continue;
      word.fill = fill;
      word.el.style.setProperty("--fill", String(fill));
      word.el.classList.toggle("sweeping", fill > 0);
      word.el.classList.toggle("complete", fill >= 1);
    }
  }

  function show(list) {
    lines = list; active = -1;
    root.classList.toggle("solo", list.length === 1 && list[0].none === true);
    const box = $(".lyrics");
    box.classList.toggle("plain", list.every((l) => l.time == null));
    box.replaceChildren(...list.map((l) => {
      const p = document.createElement("p");
      p.textContent = l.text || "\u00a0";
      if (l.time != null) { p.style.cursor = "pointer"; p.onclick = () => S.Player.seek(l.time); }
      return p;
    }));
    box.scrollTop = 0;
  }

  async function fromSpotify(id) {
    const r = await S.CosmosAsync.get(`https://spclient.wg.spotify.com/color-lyrics/v2/track/${id}?format=json&vocalRemoval=false&market=from_token`);
    const synced = /SYNCED/.test(r?.lyrics?.syncType || "") && r.lyrics.syncType !== "UNSYNCED";
    const rows = r?.lyrics?.lines?.map((l) => ({
      text: l.words || "",
      time: synced && l.startTimeMs != null && Number.isFinite(Number(l.startTimeMs)) ? Number(l.startTimeMs) : null,
      end: Number(l.endTimeMs),
      syllables: l.syllables
    })) || [];
    if (!rows.some((l) => l.text.trim())) throw new Error("Keine Lyrics");
    return rows;
  }

  async function fromLrclib(m, signal) {
    const q = new URLSearchParams({ track_name: m.title.replace(/\s+[-(\[].*(remaster|feat|version|edit).*$/i, ""), artist_name: m.artist_name });
    const r = await (await fetch(`https://lrclib.net/api/search?${q}`, { signal })).json();
    const hit = r.find((x) => x.syncedLyrics && Math.abs(x.duration * 1000 - S.Player.getDuration()) < 3000);
    if (!hit) {
      const text = r.find((x) => x.plainLyrics)?.plainLyrics;
      if (!text) throw new Error("keine Lyrics");
      return text.split("\n").map((row) => ({ text: row, time: null }));
    }
    return hit.syncedLyrics.split("\n").map((row) => {
      const t = row.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
      return t && { time: (Number(t[1]) * 60 + Number(t[2])) * 1000, text: t[3].trim() };
    }).filter(Boolean);
  }

  let cachedUri = "", cachedLyrics = null, lyricsGeneration = 0, lyricsAbort = null;
  function boundedLyrics(work, signal, milliseconds) {
    let timer, abort;
    const limit = new Promise((_, reject) => {
      abort = () => reject(new Error("Lyrics-Anfrage abgebrochen"));
      if (signal.aborted) { abort(); return; }
      signal.addEventListener("abort", abort, { once: true });
      timer = setTimeout(() => reject(new Error("Lyrics-Zeitlimit")), milliseconds);
    });
    return Promise.race([work, limit]).finally(() => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    });
  }
  function releaseLyrics() {
    ++lyricsGeneration;
    lyricsAbort?.abort(); lyricsAbort = null;
    cachedUri = ""; cachedLyrics = null;
  }
  function getLyrics(item) {
    if (document.hidden || !item?.metadata || !item.uri) return Promise.resolve([]);
    if (cachedUri === item.uri && cachedLyrics) return cachedLyrics;
    releaseLyrics();
    const generation = lyricsGeneration;
    lyricsAbort = new AbortController();
    const signal = lyricsAbort.signal;
    cachedUri = item.uri;
    cachedLyrics = (async () => {
      let spotify = [];
      try { spotify = await boundedLyrics(fromSpotify(item.uri.split(":")[2]), signal, 8000); } catch {}
      if (document.hidden || generation !== lyricsGeneration) return [];
      if (spotify.some((line) => Number.isFinite(line.time))) return spotify;
      try {
        const fallback = await boundedLyrics(fromLrclib(item.metadata, signal), signal, 8000);
        if (fallback.some((line) => Number.isFinite(line.time))) return fallback;
        return spotify.length ? spotify : fallback;
      } catch { return spotify; }
    })();
    return cachedLyrics;
  }

  async function load() {
    if (document.hidden) return;
    const item = S.Player.data?.item;
    if (!item) return;
    const m = item.metadata, mine = ++request;
    const url = coverUrl(m);
    $("h1").textContent = m.title;
    $(".artist").textContent = m.artist_name;
    const img = $("img");
    // Winziges Canvas, groß skaliert: weicher Hintergrund ohne teuren Blur
    const canvas = $("canvas");
    canvas.width = canvas.height = 12;
    img.onload = () => { if (!document.hidden) canvas.getContext("2d").drawImage(img, 0, 0, 12, 12); };
    img.src = url;
    show([{ text: "Lyrics werden geladen…" }]);
    const result = await getLyrics(item);
    if (mine === request) show(result.length ? result.map((l) => ({ ...l })) : [{ text: "", none: true }]);
  }

  function tick() {
    const pos = S.Player.getProgress();
    $(".fill").style.transform = `scaleX(${pos / S.Player.getDuration() || 0})`;
    root.classList.toggle("paused", !S.Player.isPlaying());
    const fmt = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
    $(".now").textContent = fmt(pos);
    $(".total").textContent = `-${fmt(Math.max(0, S.Player.getDuration() - pos))}`;
    $('[data-a="toggleShuffle"]').classList.toggle("on", S.Player.getShuffle());
    $('[data-a="toggleHeart"]').classList.toggle("on", S.Player.getHeart());
    $(".play path").setAttribute("d", S.Player.isPlaying() ? "M7 5h4v14H7zm6 0h4v14h-4z" : "M8 5l11 7-11 7z");
  }

  // Zwischen seltenen Positionsmeldungen läuft der Verlauf mit der Uhr weiter.
  let lastPosition = null, positionTime = 0;
  function lyricPosition() {
    const raw = S.Player.getProgress();
    const now = performance.now();
    const playing = S.Player.isPlaying();
    if (!Number.isFinite(raw)) { lastPosition = null; return 0; }
    if (raw !== lastPosition || !playing) {
      lastPosition = raw;
      positionTime = now;
    }
    return raw + (playing ? Math.min(1100, now - positionTime) : 0);
  }

  let frame;
  function paint() {
    if (document.hidden) { frame = null; return; }
    frame = requestAnimationFrame(paint);
    const pos = lyricPosition();
    let i = -1;
    lines.forEach((l, n) => { if (l.time != null && l.time <= pos) i = n; });
    const box = $(".lyrics");
    if (i !== active) {
      if (active >= 0 && box.children[active]) {
        box.children[active].textContent = lines[active].text || "\u00a0";
        lines[active].words = null;
      }
      active = i;
      [...box.children].forEach((p, n) => {
        p.classList.toggle("on", n === i);
        p.classList.toggle("past", n < i);
      });
      const p = box.children[i];
      if (p) {
        p.replaceChildren();
        lines[i].words = appendWords(p, lines[i], lines[i + 1]?.time);
        if (!lines[i].text) p.append("\u00a0");
        box.scrollTo({ top: p.offsetTop - box.clientHeight * 0.4,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    }
    lightWords(lines[i]?.words, pos);
  }

  // Spotify kann Videos in einem eigenen Fullscreen-Element anzeigen.
  const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
  const cinemaView = () => new URLSearchParams(location.search).get("viewMode") === "1";
  const videoHost = () => fullscreenElement() || (cinemaView() ? document.documentElement : null);
  const caption = document.createElement("div");
  caption.className = "lg-video-caption";
  caption.setAttribute("aria-hidden", "true");
  const captionText = document.createElement("span");
  captionText.className = "lg-caption-line";
  caption.append(captionText);
  const videoTracks = new WeakMap();
  let nativeHost = null, nativeVideo = null, nativeLines = [], nativeFrame = null;
  let nativeRequest = 0, nativeTrack = null, nativeUri = "", captionIndex = -1, captionWords = [];

  function visibleVideo(scope) {
    if (!scope?.querySelectorAll) return null;
    const videos = scope.matches?.("video") ? [scope] : [...scope.querySelectorAll("video")];
    return videos.find((v) => {
      const r = v.getBoundingClientRect();
      return !root.contains(v) && r.width >= 160 && r.height >= 90 &&
        getComputedStyle(v).visibility !== "hidden" && getComputedStyle(v).display !== "none";
    }) || null;
  }

  function cinemaSurface() {
    if (!cinemaView()) return null;
    return [...document.querySelectorAll("[data-npv-root] [data-canvas-surface]")].find((el) => {
      const r = el.getBoundingClientRect();
      return r.width >= 160 && r.height >= 90 && getComputedStyle(el).visibility !== "hidden";
    }) || null;
  }

  function clearNative() {
    ++nativeRequest;
    cancelAnimationFrame(nativeFrame); nativeFrame = null;
    caption.remove(); caption.classList.remove("visible"); captionText.replaceChildren();
    captionIndex = -1; captionWords = [];
    nativeHost?.classList.remove("lg-video-fullscreen");
    if (nativeTrack) {
      nativeTrack.mode = "hidden";
      for (const cue of [...(nativeTrack.cues || [])]) nativeTrack.removeCue(cue);
      nativeTrack.mode = "disabled";
    }
    nativeHost = nativeVideo = nativeTrack = null;
    nativeLines = []; nativeUri = "";
  }

  function updateCaption() {
    if (!nativeVideo || nativeTrack) return;
    const pos = lyricPosition();
    let i = nativeLines.length - 1;
    while (i >= 0 && nativeLines[i].time > pos) --i;
    const line = nativeLines[i];
    if (!line || pos - line.time >= 8000 || !line.text.trim()) i = -1;
    if (i !== captionIndex) {
      captionIndex = i;
      captionText.replaceChildren();
      captionWords = i < 0 ? [] : appendWords(captionText, nativeLines[i], nativeLines[i + 1]?.time);
    }
    lightWords(captionWords, pos);
    caption.classList.toggle("visible", i >= 0);
  }

  function captionFrame() {
    if (document.hidden) { nativeFrame = null; return; }
    updateCaption();
    nativeFrame = requestAnimationFrame(captionFrame);
  }

  function cueText(line, nextTime, end) {
    const fragment = document.createDocumentFragment();
    const words = appendWords(fragment, line, nextTime);
    const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const stamp = (ms) => {
      const n = Math.round(ms);
      return String(Math.floor(n / 3600000)).padStart(2, "0") + ":" +
        String(Math.floor(n / 60000) % 60).padStart(2, "0") + ":" +
        String(Math.floor(n / 1000) % 60).padStart(2, "0") + "." + String(n % 1000).padStart(3, "0");
    };
    let index = 0, last = line.time, text = "";
    for (const node of fragment.childNodes) {
      if (node.nodeType === 3) { text += escape(node.textContent); continue; }
      const word = words[index++];
      const count = word.offsets.length - 1;
      for (let i = 0; i < count; i++) {
        const at = word.start + (word.end - word.start) * i / count;
        if (Number.isFinite(at) && Math.round(at) > Math.round(last) && at < end) {
          text += "<" + stamp(at) + ">"; last = at;
        }
        text += "<c>" + escape(node.textContent.slice(word.offsets[i], word.offsets[i + 1])) + "</c>";
      }
    }
    return text;
  }

  async function refreshNative() {
    if (document.hidden) { if (nativeHost) clearNative(); return; }
    const host = videoHost();
    const video = !root.classList.contains("open") && (visibleVideo(host) || cinemaSurface());
    if (!host || !video) { if (nativeHost) clearNative(); return; }
    const item = S.Player.data?.item;
    if (nativeHost === host && nativeVideo === video && nativeUri === item?.uri) return;
    clearNative();
    if (!item?.uri) return;
    nativeHost = host; nativeVideo = video; nativeUri = item.uri;
    host.classList.add("lg-video-fullscreen");
    if (host !== video) {
      host.append(caption);
      nativeFrame = requestAnimationFrame(captionFrame);
    }
    const mine = ++nativeRequest;
    const rows = await getLyrics(item);
    if (mine !== nativeRequest || videoHost() !== host) return;
    nativeLines = rows.filter((l) => Number.isFinite(l.time));
    // Bei direktem Video-Fullscreen liegt nur die native Untertitelspur im Vordergrund.
    if (host === video && video.addTextTrack && window.VTTCue) {
      try {
        nativeTrack = videoTracks.get(video) || video.addTextTrack("subtitles", "LiquidGlass Lyrics", "und");
        videoTracks.set(video, nativeTrack);
        nativeTrack.mode = "hidden";
        nativeLines.forEach((l, n) => {
          if (!l.text.trim()) return;
          const end = Math.min(nativeLines[n + 1]?.time ?? l.time + 8000, l.time + 8000);
          if (end > l.time) nativeTrack.addCue(new VTTCue(l.time / 1000, end / 1000, cueText(l, nativeLines[n + 1]?.time, end)));
        });
        nativeTrack.mode = "showing";
      } catch {
        if (nativeTrack) nativeTrack.mode = "disabled";
        nativeTrack = null;
      }
    }
    updateCaption();
  }

  let fullscreenWatch;
  function onFullscreenChange() {
    clearInterval(fullscreenWatch);
    if (!fullscreenElement()) {
      clearNative();
      close();
      return;
    }
    if (document.hidden || root.classList.contains("open")) return;
    refreshNative();
    // Manche Videoansichten werden erst nach dem Fullscreen-Wechsel montiert.
    fullscreenWatch = setInterval(refreshNative, 500);
  }

  let idle;
  const wake = () => {
    root.classList.remove("idle");
    clearTimeout(idle);
    idle = setTimeout(() => root.classList.add("idle"), 3000);
  };
  root.addEventListener("mousemove", wake);

  function open() {
    if (document.hidden || root.classList.contains("open")) return;
    wake();
    root.classList.add("open");
    S.Player.addEventListener("songchange", load);
    timer = setInterval(tick, 250);
    load();
    paint();
    document.documentElement.requestFullscreen?.().catch(() => {});
  }
  function close() {
    if (!root.classList.contains("open")) return;
    root.classList.remove("open");
    S.Player.removeEventListener("songchange", load);
    clearInterval(timer);
    cancelAnimationFrame(frame);
    clearArtwork();
    releaseLyrics();
    if (document.fullscreenElement) document.exitFullscreen();
  }
  function clearArtwork() {
    ++request;
    const img = $("img"), canvas = $("canvas");
    img.onload = null;
    img.removeAttribute("src");
    canvas.width = canvas.height = 1;
    lines = []; active = -1;
    $(".lyrics").replaceChildren();
  }
  const toggle = () => (root.classList.contains("open") ? close() : open());

  document.addEventListener("keydown", (e) => {
    if (e.key === "F11") {
      e.preventDefault(); e.stopPropagation();
      if (e.repeat) return;
      if (fullscreenElement() && !root.classList.contains("open")) {
        (document.exitFullscreen?.() || document.webkitExitFullscreen?.())?.catch?.(() => {});
        return;
      }
      const video = !root.classList.contains("open") && visibleVideo(document);
      const host = video?.parentElement;
      if (host?.requestFullscreen && !fullscreenElement()) {
        host.requestFullscreen().catch(() => open());
      } else toggle();
    }
    else if (e.key === "Escape") close();
  }, true);
  document.addEventListener("fullscreenchange", onFullscreenChange);
  document.addEventListener("webkitfullscreenchange", onFullscreenChange);
  // Die Kinoansicht wird nur im Vordergrund beobachtet.
  let viewWatch = null;
  function startViewWatch() {
    if (viewWatch || document.hidden) return;
    viewWatch = setInterval(() => {
      if (cinemaView() || (nativeHost && !fullscreenElement())) refreshNative();
    }, 1200);
    if (cinemaView()) refreshNative();
  }
  $(".close").onclick = close;
  S.Player.addEventListener("songchange", theme);
  S.Player.addEventListener("songchange", () => { lastPosition = null; });
  theme();
  root.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => S.Player[b.dataset.a]()));
  $(".bar").onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    S.Player.seek(Math.round(((e.clientX - r.left) / r.width) * S.Player.getDuration()));
  };

  // Schmaler Rand zum Öffnen, mit kurzer Verzögerung beim Verlassen.
  const page = document.documentElement.classList;
  page.add("lg-autohide");
  const edge = document.createElement("button");
  edge.className = "lg-library-edge";
  edge.type = "button";
  edge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5v14M10 5v14M15 6l4 12"/></svg>';
  edge.setAttribute("aria-label", "Bibliothek öffnen");
  edge.setAttribute("aria-expanded", "false");
  document.body.append(edge);
  let hide, reveal, panelAnimation;
  const library = () => document.querySelector(".Root__nav-bar");
  function setLibrary(open, animate = true) {
    clearTimeout(hide); clearTimeout(reveal); hide = reveal = null;
    if (page.contains("lg-lib-open") === open) return;
    const panel = library();
    const from = panel && getComputedStyle(panel).transform;
    panelAnimation?.cancel();
    panelAnimation = null;
    if (panel?.animate && animate) panel.style.visibility = "visible";
    else panel?.style.removeProperty("visibility");
    page.toggle("lg-lib-open", open);
    edge.setAttribute("aria-expanded", String(open));
    edge.setAttribute("aria-label", open ? "Bibliothek schließen" : "Bibliothek öffnen");
    if (panel?.animate && animate) {
      const to = getComputedStyle(panel).transform;
      const animation = panel.animate([{ transform: from }, { transform: to }], {
        duration: open ? 520 : 330,
        easing: open ? "cubic-bezier(.35, 0, .2, 1)" : "cubic-bezier(.4, 0, .7, .2)"
      });
      panelAnimation = animation;
      animation.onfinish = () => {
        if (panelAnimation !== animation) return;
        panel.style.removeProperty("visibility");
        panelAnimation = null;
      };
    }
  }
  function scheduleHide() {
    if (hide || !page.contains("lg-lib-open")) return;
    hide = setTimeout(() => {
      hide = null;
      if (document.querySelector(".main-contextMenu-menu") ||
          library()?.contains(document.activeElement) || edge.matches(":focus-visible")) return;
      setLibrary(false);
    }, 230);
  }
  document.addEventListener("pointermove", (e) => {
    if (!["mouse", "pen"].includes(e.pointerType) || e.buttons || root.classList.contains("open") || fullscreenElement()) return;
    const open = page.contains("lg-lib-open");
    const panel = library();
    const r = panel?.getBoundingClientRect();
    const inEdge = e.clientX <= 28 && e.clientY >= 64 && e.clientY <= innerHeight - 104;
    // Die Zielposition bleibt während der Bewegung stabil.
    const inPanel = open && r && e.clientX <= 8 + panel.offsetWidth + 12 &&
      e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8;
    if (!inEdge) { clearTimeout(reveal); reveal = null; }
    if (inEdge || inPanel || document.querySelector(".main-contextMenu-menu")) {
      clearTimeout(hide); hide = null;
      if (inEdge && !open && !reveal) reveal = setTimeout(() => setLibrary(true), 75);
    } else scheduleHide();
  }, { passive: true });
  edge.addEventListener("pointerenter", (e) => {
    if (["mouse", "pen"].includes(e.pointerType) && !page.contains("lg-lib-open") && !reveal) {
      reveal = setTimeout(() => setLibrary(true), 75);
    }
  });
  edge.addEventListener("pointerleave", () => { clearTimeout(reveal); reveal = null; });
  edge.addEventListener("click", () => setLibrary(!page.contains("lg-lib-open")));
  edge.addEventListener("focus", () => { if (edge.matches(":focus-visible")) setLibrary(true); });
  document.addEventListener("focusout", () => setTimeout(() => {
    if (!library()?.contains(document.activeElement) && document.activeElement !== edge) scheduleHide();
  }, 0));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && page.contains("lg-lib-open") && !root.classList.contains("open")) setLibrary(false);
  });
  window.addEventListener("blur", () => setLibrary(false));

  // Spotify bietet den Wechsel nur an, wenn das jeweilige Signal verfügbar ist.
  function createAudioPowerController(getApi, getState, isHidden, isLocal) {
    let busy = false, restoreUri = null, previousUri = null, previousHidden = null, attempted = "";
    async function update() {
      const hidden = isHidden();
      if (hidden !== previousHidden) { previousHidden = hidden; attempted = ""; }
      if (busy || (!hidden && !restoreUri)) return;
      const api = getApi();
      if (!api?.sendSignal || !isLocal()) return;
      const state = api.getState?.() || getState();
      const uri = state?.item?.uri;
      if (uri !== previousUri) {
        previousUri = uri; attempted = "";
        if (restoreUri !== uri) restoreUri = null;
      }
      if (!uri) return;
      const signal = hidden ? "switch-to-audio" : restoreUri === uri ? "switch-to-video" : null;
      if (!signal || !state.signals?.includes(signal) ||
          (api.canSendSignal && !api.canSendSignal(signal))) return;
      const key = uri + ":" + signal;
      if (attempted === key) return;
      attempted = key; busy = true;
      try {
        await api.sendSignal(signal);
        const current = api.getState?.() || getState();
        if (current?.item?.uri === uri) restoreUri = hidden ? uri : null;
      } catch {
        // Die Audiowiedergabe bleibt auch ohne verfügbaren Wechsel unverändert.
      } finally {
        busy = false;
        const current = api.getState?.() || getState();
        if (isHidden() !== hidden || current?.item?.uri !== uri) queueMicrotask(update);
      }
    }
    return update;
  }

  const playerApi = () => S.Platform?.PlayerAPI || S.Player.origin;
  const syncAudio = createAudioPowerController(playerApi, () => S.Player.data,
    () => document.hidden, () => S.Platform?.PlaybackAPI?._isLocal !== false);

  function suspendVisuals() {
    document.documentElement.classList.add("lg-suspended");
    clearInterval(viewWatch); viewWatch = null;
    clearInterval(fullscreenWatch); fullscreenWatch = null;
    clearInterval(timer); timer = null;
    cancelAnimationFrame(frame); frame = null;
    clearTimeout(idle);
    panelAnimation?.cancel(); panelAnimation = null;
    setLibrary(false, false);
    library()?.style.removeProperty("visibility");
    releaseThemeImage();
    clearNative();
    clearArtwork();
    releaseLyrics();
  }
  function resumeVisuals() {
    document.documentElement.classList.remove("lg-suspended");
    theme();
    startViewWatch();
    if (fullscreenElement() && !root.classList.contains("open")) onFullscreenChange();
    if (root.classList.contains("open")) {
      wake(); tick(); timer = setInterval(tick, 250);
      load(); paint();
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) suspendVisuals();
    else resumeVisuals();
    syncAudio();
  });
  S.Player.addEventListener("songchange", () => { syncAudio(); });
  const apiEvents = playerApi()?.getEvents?.();
  apiEvents?.addListener?.("update", () => { syncAudio(); });
  if (document.hidden) suspendVisuals();
  else startViewWatch();
  syncAudio();
})();
