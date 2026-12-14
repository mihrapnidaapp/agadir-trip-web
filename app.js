// Agadir trip web app (PWA). Same features as the iOS app. Data stays on the phone:
// localStorage for checklist / money / notes, IndexedDB for document files.
"use strict";

// ---------- helpers ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf0 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const parseNum = (s) => { const v = parseFloat(String(s).replace(/\s/g, "").replace(",", ".")); return isFinite(v) ? v : null; };
const plain = (v, d) => v.toFixed(d).replace(".", ",");
const pad = (n) => String(n).padStart(2, "0");
const hhmm = (d) => pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes());          // Morocco = GMT
const dayKey = (d) => d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
const shortDate = (d) => d.toLocaleString("tr-TR", { timeZone: "UTC", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const mapsURL = (q) => "https://maps.apple.com/?q=" + encodeURIComponent(q);

// ---------- state ----------
const KEY = "agadir.state.v1";
const S = Object.assign({ checked: [], custom: [], expenses: [], rate: 13.2, rateDate: "9 Aralık 2026", notes: "", booking: "" },
  JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const isChecked = (id) => S.checked.includes(id);
function toggle(id) {
  S.checked = isChecked(id) ? S.checked.filter((x) => x !== id) : [...S.checked, id];
  save();
}
const allIds = () => CHECKLIST.flatMap((s) => s[3].map((i) => i[0])).concat(S.custom.map((c) => "custom." + c.id));
const doneCount = () => { const ids = new Set(allIds()); return S.checked.filter((x) => ids.has(x)).length; };
const gbp = (mad) => (S.rate > 0 ? mad / S.rate : 0);

// ---------- documents (IndexedDB) ----------
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open("agadir-docs", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("docs", { keyPath: "id" });
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction("docs", mode);
      const out = fn(t.objectStore("docs"));
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined);
      t.onerror = () => rej(t.error);
    });
  },
  all() { return this.tx("readonly", (s) => s.getAll()); },
  put(doc) { return this.tx("readwrite", (s) => s.put(doc)); },
  del(id) { return this.tx("readwrite", (s) => s.delete(id)); },
  get(id) { return this.tx("readonly", (s) => s.get(id)); },
};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();

// ---------- prayer times (same maths as the iOS app) ----------
const Prayer = (() => {
  const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
  const fixA = (a) => ((a % 360) + 360) % 360, fixH = (a) => ((a % 24) + 24) % 24;
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
  }
  function sun(jd) {
    const D = jd - 2451545.0, g = fixA(357.529 + 0.98560028 * D), q = fixA(280.459 + 0.98564736 * D);
    const L = fixA(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g))), e = 23.439 - 0.00000036 * D;
    const ra = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
    return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - fixH(ra) };
  }
  function times(date, lat = TRIP.lat, lng = TRIP.lng) {
    const y = date.getUTCFullYear(), m = date.getUTCMonth() + 1, d = date.getUTCDate();
    const jDate = julian(y, m, d) - lng / (15 * 24);
    const mid = (t) => fixH(12 - sun(jDate + t).eqt);
    const at = (angle, t, ccw) => {
      const decl = sun(jDate + t).decl;
      const c = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat)));
      const h = deg(Math.acos(Math.max(-1, Math.min(1, c)))) / 15;
      return mid(t) + (ccw ? -h : h);
    };
    const asr = (t) => { const decl = sun(jDate + t).decl; return at(-deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - decl)))))), t, false); };
    const shift = 0 - lng / 15;
    const hours = [at(19, 5 / 24, true), at(0.833, 6 / 24, true), mid(0.5), asr(13 / 24), at(0.833, 18 / 24, false), at(17, 18 / 24, false)];
    const names = ["Sabah", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"];
    const base = Date.UTC(y, m - 1, d);
    return hours.map((h, i) => ({ name: names[i], time: new Date(base + Math.round((h + shift) * 3600) * 1000) }));
  }
  function qibla(lat = TRIP.lat, lng = TRIP.lng) {
    const kl = rad(21.4225), kg = rad(39.8262), p = rad(lat), dl = kg - rad(lng);
    return fixA(deg(Math.atan2(Math.sin(dl) * Math.cos(kl), Math.cos(p) * Math.sin(kl) - Math.sin(p) * Math.cos(kl) * Math.cos(dl))));
  }
  return { times, qibla };
})();

// ---------- small renderers ----------
function rowsHTML(lines) {
  return '<div class="group">' + lines.map(([label, value, opt]) => {
    if (opt && opt.tel) return `<a class="row link" href="tel:${esc(opt.tel)}"><div class="tx"><div class="lb">${esc(label)}</div><div class="vl">${esc(value)}</div></div><div class="go">📞</div></a>`;
    if (opt && opt.url) return `<a class="row link" href="${esc(opt.url)}" target="_blank" rel="noopener"><div class="tx"><div class="lb">${esc(label)}</div><div class="vl">${esc(value)}</div></div><div class="go">🗺️</div></a>`;
    return `<div class="row"><div class="tx"><div class="lb">${esc(label)}</div><div class="vl">${esc(value)}</div></div></div>`;
  }).join("") + "</div>";
}
const section = (title, html, right = "") => `<div class="sec-title"><span>${esc(title)}</span><span>${right}</span></div>${html}`;
// One phrase card: Turkish on top, French (left) and Arabic (right) side by side, each with how to say it.
// Tapping a card shows it full screen, to show to someone.
const phraseCard = (cat, i, [tr, en, fr, frSay, ar, arSay]) =>
  `<button class="pb" data-show="${cat}:${i}" data-q="${esc(tr + " " + en + " " + fr + " " + ar)}">
    <div class="pb-tr">${esc(tr)}</div>
    <div class="pb-en">🇬🇧 ${esc(en)}</div>
    <div class="pb-cols">
      <div class="pb-col"><span class="pb-tag">🇫🇷 Fransızca</span><div class="pb-txt">${esc(fr)}</div><div class="pb-say">${esc(frSay)}</div></div>
      <div class="pb-col ar"><span class="pb-tag">🇲🇦 Arapça</span><div class="pb-txt" dir="rtl" lang="ar">${esc(ar)}</div><div class="pb-say">${esc(arSay)}</div></div>
    </div></button>`;
const phraseCat = (id) => PHRASEBOOK.find((c) => c[0] === id);
const phraseSection = (id, title) => {
  const [cat, ic, name, list] = phraseCat(id);
  return `<div class="pb-sec" id="pb-${cat}">` + section(title || `${ic} ${name}`, list.map((p, i) => phraseCard(cat, i, p)).join("")) + "</div>";
};
function showPhrase(key) {
  const [cat, i] = key.split(":");
  const [tr, en, fr, frSay, ar, arSay] = phraseCat(cat)[3][+i];
  const v = document.createElement("div");
  v.className = "pbshow";
  v.innerHTML = `<div class="pbs-tr">${esc(tr)}</div><div class="pbs-en">${esc(en)}</div>
    <div class="pbs-fr">${esc(fr)}</div><div class="pbs-say">${esc(frSay)}</div>
    <div class="pbs-ar" dir="rtl" lang="ar">${esc(ar)}</div><div class="pbs-say">${esc(arSay)}</div>
    <button class="btn ghost">Kapat</button>`;
  v.addEventListener("click", () => v.remove());
  document.body.appendChild(v);
}
const navRow = (hash, icon, title) => `<a class="row nav" href="#${hash}"><div class="ic">${icon}</div><div class="tx">${esc(title)}</div><div class="go">›</div></a>`;

// ---------- pages ----------
const PAGES = {
  today() {
    const now = new Date(), dep = new Date(TRIP.departure), home = new Date(TRIP.homeArrival), ret = new Date(TRIP.returnFlight);
    let head;
    if (now < dep) {
      const s = Math.floor((dep - now) / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
      head = d > 0 ? `Uçuşa ${d} gün ${h} saat` : `Uçuşa ${h} saat ${m} dakika`;
    } else if (now < home) {
      const day = Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(2026, 11, 16)) / 86400000) + 1;
      head = now > new Date(ret - 6 * 3600 * 1000) ? "Bugün eve dönüş" : `Tatilin ${day}. günü`;
    } else head = "Hoş geldiniz!";
    const key = dayKey(now);
    const day = PLAN.find((p) => p[0] === key) || PLAN.find((p) => p[0] > key);
    const pr = Prayer.times(now).filter((p) => p.name !== "Güneş");
    const total = allIds().length, done = doneCount();
    return `
      <div class="hero"><small>16 – 23 Aralık 2026</small><b>${esc(head)}</b><small>Amadil Ocean Club · her şey dahil</small></div>
      <div class="grid">
        <a class="tile" style="background:#0d7399" href="#info/docs"><span>📄</span>Belgeler</a>
        <a class="tile" style="background:#2e9e4f" href="#info/places"><span>🗺️</span>Harita</a>
        <a class="tile" style="background:#e8862a" href="#info/taxi"><span>🚕</span>Taksi</a>
        <a class="tile" style="background:#1b1b1f" href="#info/taxicard"><span>🏨</span>Taksi kartı</a>
        <a class="tile" style="background:#5856d6" href="${TRIP.hotelMaps}" target="_blank" rel="noopener"><span>📍</span>Otel haritası</a>
        <a class="tile" style="background:#d33" href="tel:${TRIP.jet2Phone}"><span>📞</span>Jet2'yi ara</a>
        <a class="tile" style="background:#1f7a5a" href="#info/prayer"><span>🕌</span>Namaz</a>
        <a class="tile" style="background:#8a6d1f" href="#info/qibla"><span>🧭</span>Kıble</a>
        <a class="tile" style="background:#a31515" href="#info/emergency"><span>🚑</span>Acil</a>
      </div>
      <div class="card"><h3>📅 ${day ? (day[0] === key ? "Bugün: " + esc(day[2]) : "Sıradaki: " + esc(day[1])) : "Plan"}</h3>
        ${day ? day[3].map(([t, ic, tx]) => `<div class="row" style="padding:6px 0;border:0"><div class="ic">${ic}</div><div class="tx">${t ? `<div class="lb">${esc(t)}</div>` : ""}${esc(tx)}</div></div>`).join("") : "Tatil bitti."}
        <a class="btn ghost" style="margin-top:8px" href="#plan">Tüm plan</a></div>
      <a class="card" style="display:block;color:inherit;text-decoration:none" href="#info/prayer"><h3>🕌 Namaz vakitleri (Agadir, yaklaşık)</h3>
        <div class="prayers">${pr.map((p) => `<div><small>${p.name}</small><b>${hhmm(p.time)}</b></div>`).join("")}</div></a>
      <a class="card" style="display:block;color:inherit;text-decoration:none" href="#list"><h3>✅ Kontrol listesi</h3>
        <div class="bar"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div><div class="muted" style="margin-top:6px">${done} / ${total} tamam</div></a>`;
  },

  plan() {
    const key = dayKey(new Date());
    return PLAN.map(([id, title, sub, events]) => section(`${title} · ${sub}`, '<div class="group">' + events.map(([t, ic, tx]) =>
      `<div class="row"><div class="ic">${ic}</div><div class="tx">${t ? `<div class="lb">${esc(t)}</div>` : ""}${esc(tx)}</div></div>`).join("") + "</div>",
      id === key ? '<span class="badge">BUGÜN</span>' : "")).join("");
  },

  list() {
    const total = allIds().length, done = doneCount();
    const item = (id, text, extra = "") => `<button class="row check ${isChecked(id) ? "done" : ""}" data-toggle="${esc(id)}"><div class="box">${isChecked(id) ? "✓" : ""}</div><div class="tx">${esc(text)}</div>${extra}</button>`;
    return `<div class="card"><div class="bar"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div><div class="muted" style="margin-top:6px">${done} / ${total} tamam</div></div>` +
      CHECKLIST.map(([id, ic, title, items]) => section(`${ic} ${title}`, '<div class="group">' + items.map(([i, t]) => item(i, t)).join("") + "</div>",
        `${items.filter((i) => isChecked(i[0])).length}/${items.length}`)).join("") +
      section("✏️ Kendi maddelerim", '<div class="group">' + S.custom.map((c) => item("custom." + c.id, c.text, `<span class="go" data-delcustom="${c.id}">🗑️</span>`)).join("") +
        `<div class="row"><input id="newItem" placeholder="Yeni madde ekle" enterkeyhint="done"><button class="btn" style="width:auto;padding:10px 14px" data-action="addCustom">+</button></div></div>`) +
      `<button class="btn danger" style="margin-top:14px" data-action="resetChecks">Tüm işaretleri kaldır</button>`;
  },

  money() {
    const exp = [...S.expenses].sort((a, b) => b.date - a.date);
    const total = S.expenses.reduce((s, e) => s + e.mad, 0);
    return section("Çevirici", `<div class="group">
        <div class="conv"><label>Dirhem</label><input id="mad" inputmode="decimal" placeholder="0"><span class="muted">dh</span></div>
        <div class="conv" style="border-top:1px solid var(--line)"><label>Sterlin</label><input id="gbp" inputmode="decimal" placeholder="0"><span class="muted">£</span></div>
        <button class="row" data-action="editRate" style="border-top:1px solid var(--line)"><div class="tx">1 £ = ${nf2.format(S.rate)} dh</div><div class="muted">${esc(S.rateDate)} ✏️</div></button>
      </div>`) +
      `<div class="foot">ATM ve kart makinesinde her zaman MAD seç. Kuru güncellemek için kura dokun.</div>` +
      section("Hızlı tablo", '<div class="group">' + RATES.map(([m, l]) =>
        `<div class="row"><div class="tx"><b>${nf0.format(m)} dh</b> ≈ £${nf2.format(gbp(m))}</div><div class="muted">${esc(l)}</div></div>`).join("") + "</div>") +
      section("Harcamalar", '<div class="group">' + `<button class="row link" data-action="addExpense"><div class="tx vl">➕ Harcama ekle</div></button>` +
        exp.map((e) => `<div class="row"><div class="ic">${{ Yemek: "🍽️", Ulaşım: "🚕", Bahşiş: "👍", Alışveriş: "🛍️", Gezi: "🗺️" }[e.kind] || "•"}</div>
          <div class="tx">${esc(e.note || e.kind)}<div class="muted">${shortDate(new Date(e.date))}</div></div>
          <div style="text-align:right"><b>${nf0.format(e.mad)} dh</b><div class="muted">£${nf2.format(gbp(e.mad))}</div></div>
          <span class="go" data-delexp="${e.id}">🗑️</span></div>`).join("") + "</div>") +
      (S.expenses.length ? `<div class="foot"><b>Toplam: ${nf0.format(total)} dh ≈ £${nf2.format(gbp(total))}</b></div>` : "") +
      section("Kartlar ve ATM", rowsHTML(INFO.cards)) +
      section("Bahşiş (her zaman nakit dirhem)", rowsHTML(INFO.tips));
  },

  info() {
    return section("", '<div class="group">' + navRow("info/docs", "📄", "Belgeler") + navRow("info/flights", "✈️", "Uçuşlar ve biletler") +
        navRow("info/hotel", "🏨", "Otel") + navRow("info/transfer", "🚌", "Havalimanı transferi") + "</div>") +
      section("Agadir", '<div class="group">' + navRow("info/taxi", "🚕", "Taksi ve şehirde ulaşım") + navRow("info/places", "🗺️", "Gezilecek yerler ve harita") +
        navRow("info/marrakech", "🏛️", "Marakeş günübirlik tur") + navRow("info/phrases", "💬", "Kelimeler") + "</div>") +
      section("Günlük", '<div class="group">' + navRow("info/prayer", "🕌", "Namaz vakitleri") + navRow("info/qibla", "🧭", "Kıble pusulası") +
        navRow("info/health", "💊", "Sağlık ve ilaçlar") + navRow("info/phone", "📶", "Telefon ve internet") +
        navRow("info/rules", "📋", "Kurallar (havalimanı, para)") + navRow("info/notes", "📝", "Notlarım") + "</div>") +
      section("", '<div class="group">' + navRow("info/emergency", "🚑", "Acil numaralar") + "</div>") +
      `<div class="foot">Bilgiler 8–14 Aralık 2026'da internetten kontrol edildi. Saat ve fiyatlar yerinde değişebilir.</div>`;
  },

  "info/flights"() {
    return rowsHTML(INFO.flights) + section("Rezervasyon numarası", `<div class="group"><div class="row"><input id="booking" placeholder="Jet2 rezervasyon no." value="${esc(S.booking)}"></div></div>`) +
      `<div class="foot">Sadece bu telefonda saklanır.</div>`;
  },
  "info/hotel"() { return rowsHTML(INFO.hotel); },
  "info/transfer"() { return rowsHTML(INFO.transfer); },
  "info/health"() { return rowsHTML(INFO.health); },
  "info/phone"() { return rowsHTML(INFO.phone); },
  "info/rules"() { return rowsHTML(INFO.rules); },
  "info/marrakech"() { return rowsHTML(INFO.marrakech); },
  "info/phrases"() {
    return `<input id="pbq" type="search" placeholder="Ara (ör. eczane, bilet, helal)">
      <div class="chips">${PHRASEBOOK.map(([c, ic, n]) => `<a href="#info/phrases" data-jump="pb-${c}">${ic} ${esc(n)}</a>`).join("")}</div>
      <div class="foot">Karta dokununca büyük açılır: karşıdakine gösterin.<br>
      <b>Arapça okunuş:</b> Türkçe harflerle, yazıldığı gibi okuyun. "e" harflerini çok kısa söyleyin: Faslılar bu sesleri neredeyse yutar ("tebib" aslında hızlı bir "tbib"). Siz "e" ile söyleseniz de anlaşılır. "Vaş" sorunun başına gelir, "mı?" demektir.</div>` +
      PHRASEBOOK.map(([c]) => phraseSection(c)).join("") +
      `<div class="foot">${esc(PHRASE_NOTE)}</div>`;
  },
  "info/emergency"() {
    return section("Dokun ve ara", rowsHTML(INFO.emergency)) + section("Sağlık", rowsHTML(INFO.health)) +
      phraseSection("health", "Söyle / göster");
  },
  "info/taxicard"() {
    const c = TRIP.hotelCard;
    return `<div class="taxicard">
        <div class="tc-fr">${esc(c.fr)}</div>
        <div class="tc-ar" dir="rtl" lang="ar">${esc(c.ar)}</div>
        <div class="tc-addr">${esc(c.addrFr)}</div>
        <div class="tc-addr" dir="rtl" lang="ar">${esc(c.addrAr)}</div>
        <div class="tc-meter">${esc(c.meterFr)}<br><span dir="rtl" lang="ar">${esc(c.meterAr)}</span></div>
      </div>
      <div class="group" style="margin-top:14px">
        <a class="row link" href="tel:${TRIP.hotelPhone}"><div class="ic">📞</div><div class="tx"><div class="lb">Şoför yolu bilmezse oteli arasın</div><div class="vl">${esc(TRIP.hotelPhoneText)}</div></div></a>
        <a class="row link" href="${TRIP.hotelMaps}" target="_blank" rel="noopener"><div class="ic">📍</div><div class="tx vl">Haritada göster</div></a></div>
      <div class="foot">Telefonu şoföre çevirip gösterin. Ekran parlaklığını artırın.</div>`;
  },
  "info/taxi"() {
    return `<a class="btn" href="#info/taxicard" style="display:block;text-align:center;text-decoration:none">🏨 Taksi kartı: şoföre göster</a>` +
      section("Uygulamalar", `<div class="group">
        <a class="row link" href="https://apps.apple.com/gb/app/id780125801" target="_blank" rel="noopener"><div class="ic">🚗</div><div class="tx vl">inDrive'ı App Store'da aç</div></a>
        <a class="row link" href="https://apps.apple.com/gb/app/id368677368" target="_blank" rel="noopener"><div class="ic">🚘</div><div class="tx vl">Uber'i App Store'da aç</div></a></div>`) +
      `<div class="foot">Evde Wi-Fi'de kur ve telefon numaranla kaydol. Fas'ta internet için e-SIM gerekir.</div>` +
      section("Nasıl gidip gelinir, kazıklanmadan", rowsHTML(INFO.getAround)) +
      phraseSection("taxi", "Taksiciye söyle / göster") +
      `<div class="group" style="margin-top:14px"><a class="row link" href="${TRIP.hotelMaps}" target="_blank" rel="noopener"><div class="ic">📍</div><div class="tx vl">Otele yol tarifi (Apple Haritalar)</div></a></div>` +
      `<div class="foot">${esc(TRIP.offlineMapTip)}</div>`;
  },
  "info/places"() {
    return '<div class="group">' + PLACES.map(([ic, name, note, q]) =>
      `<a class="row" href="${mapsURL(q)}" target="_blank" rel="noopener"><div class="ic">${ic}</div><div class="tx"><b>${esc(name)}</b><div class="muted">${esc(note)}</div></div><div class="go">🗺️</div></a>`).join("") + "</div>" +
      `<div class="foot">Dokununca Apple Haritalar'da açılır. Saat ve fiyatlar 2026 kaynaklarından, yerinde değişebilir.\n\n${esc(TRIP.offlineMapTip)}</div>`;
  },
  "info/prayer"() {
    const days = [];
    for (let i = 0; i < 8; i++) days.push(new Date(Date.UTC(2026, 11, 16 + i, 12)));
    return `<div class="group" style="margin-top:8px">${navRow("info/qibla", "🧭", "Kıble pusulası")}</div>` +
      section("Bildirim", `<div class="group"><a class="row link" href="namaz-agadir.ics"><div class="ic">🔔</div><div class="tx"><div class="vl">Namaz vakitlerini Takvim'e ekle</div>
        <div class="muted">Agadir'e inişten (16 Ara) dönüş uçağına (23 Ara) kadar. Her vakitte telefon uyarı verir.</div></div></a></div>`) +
      `<div class="foot">Dokununca iPhone "Tümünü Ekle" der: Ekle'ye basın. Web uygulaması kendisi bildirim kuramadığı için Takvim kullanılır. Sonra silmek için Takvim'de etkinliğe dokunup "Etkinliği Sil".</div>` +
      section("Agadir, Fas saati (GMT)", '<div class="group">' + days.map((d) =>
        `<div class="row" style="display:block"><div class="lb">${d.toLocaleDateString("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", weekday: "long" })}</div>
        <div class="prayers" style="margin-top:4px">${Prayer.times(d).map((p) => `<div><small>${p.name}</small><b>${hhmm(p.time)}</b></div>`).join("")}</div></div>`).join("") + "</div>") +
      `<div class="foot">Hesaplanmış yaklaşık vakitler (sabah 19°, yatsı 17°). Birkaç dakika fark olabilir; ezana ve otele göre teyit et.</div>`;
  },
  "info/qibla"() {
    const q = Prayer.qibla();
    return `<div class="qibla" id="qbox"><div class="st" id="qst">Pusulayı başlatmak için dokun</div>
      <div class="dialwrap"><div class="pointer"></div>${dialSVG(q)}</div>
      <div class="read"><div><small>Kıble</small><b>${Math.round(q)}°</b></div><div><small>Telefon</small><b id="qh">–</b></div><div><small>Fark</small><b id="qd">–</b></div></div>
      <button class="btn" style="margin:16px auto 0;width:80%" data-action="startCompass">🧭 Pusulayı başlat</button>
      <p>Telefonu yere paralel, düz tut. Metal ve mıknatıstan uzak dur. Sapma olursa telefonla havada 8 çiz.</p></div>`;
  },
  "info/notes"() {
    return `<textarea id="notes" rows="16" placeholder="Rehberin telefonu, oda numarası, tur saati…">${esc(S.notes)}</textarea><div class="foot">Otomatik kaydedilir, sadece bu telefonda.</div>`;
  },
  "info/docs"() {
    return `<button class="btn" data-action="addDoc">➕ Belge ekle (fotoğraf çek, seç veya yapıştır)</button>
      <div class="foot">Pasaport, biniş kartları, sigorta, reçeteler, Jet2 rezervasyon ve transfer belgesi, otel kartı… İnternetsiz açılır, sadece bu telefonda saklanır.<br>Adını veya türünü değiştirmek için belgeyi açıp ✏️ düğmesine dokunun.</div>
      <div id="doclist"><div class="muted">Yükleniyor…</div></div>`;
  },
};

const TITLES = {
  today: "Agadir", plan: "Plan", list: "Kontrol listesi", money: "Para", info: "Bilgi",
  "info/docs": "Belgeler", "info/flights": "Uçuşlar", "info/hotel": "Otel", "info/transfer": "Transfer",
  "info/taxi": "Taksi ve ulaşım", "info/places": "Gezilecek yerler", "info/marrakech": "Marakeş turu",
  "info/phrases": "Kelimeler", "info/taxicard": "Taksi kartı", "info/prayer": "Namaz vakitleri", "info/qibla": "Kıble", "info/health": "Sağlık",
  "info/phone": "Telefon", "info/rules": "Kurallar", "info/notes": "Notlarım", "info/emergency": "Acil",
};

// ---------- Qibla dial ----------
function dialSVG(q) {
  let ticks = "";
  for (let i = 0; i < 72; i++) {
    const major = i % 6 === 0, len = major ? 14 : 7;
    ticks += `<line x1="145" y1="${7}" x2="145" y2="${7 + len}" stroke="rgba(255,255,255,${major ? 0.9 : 0.4})" stroke-width="${major ? 2.5 : 1.2}" transform="rotate(${i * 5} 145 145)"/>`;
  }
  let nums = "";
  for (const a of [30, 60, 120, 150, 210, 240, 300, 330]) {
    nums += `<g transform="rotate(${a} 145 145)"><text x="145" y="44" fill="rgba(255,255,255,.6)" font-size="11" text-anchor="middle" transform="rotate(${-a} 145 40)">${a}</text></g>`;
  }
  const letters = ["K", "D", "G", "B"].map((l, i) =>
    `<g transform="rotate(${i * 90} 145 145)"><text x="145" y="48" fill="${l === "K" ? "#ff4d4d" : "#fff"}" font-size="20" font-weight="900" text-anchor="middle" transform="rotate(${-i * 90} 145 41)">${l}</text></g>`).join("");
  const gold = "#f2c74d";
  return `<svg id="dial" viewBox="0 0 290 290">
    <defs><radialGradient id="rg"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="1" stop-color="rgba(255,255,255,.02)"/></radialGradient>
    <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gold}"/><stop offset="1" stop-color="${gold}" stop-opacity=".1"/></linearGradient></defs>
    <circle cx="145" cy="145" r="143" fill="url(#rg)"/><circle id="ring" cx="145" cy="145" r="142" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    ${ticks}${nums}${letters}
    <g transform="rotate(${q} 145 145)">
      <rect x="142.5" y="53" width="5" height="92" rx="2.5" fill="url(#lg)"/>
      <g transform="rotate(${-q} 145 27)"><rect x="128" y="10" width="34" height="34" rx="4" fill="#000" stroke="#fff" stroke-width="1.2"/>
      <rect x="130" y="17" width="30" height="4.5" fill="${gold}"/><rect x="149" y="27" width="5.5" height="9" rx="1" fill="${gold}"/></g>
    </g>
    <circle cx="145" cy="145" r="6" fill="#fff"/></svg>`;
}

const Compass = {
  angle: 0, started: false, aligned: false,
  handler: null,
  async start() {
    if (this.started) return;
    try {
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== "granted") { setText("qst", "Pusula izni verilmedi"); return; }
      }
    } catch (e) { setText("qst", "Pusula izni alınamadı"); return; }
    this.started = true;
    setText("qst", "Pusula hazırlanıyor…");
    this.handler = (e) => {
      let h = null;
      if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
      else if (e.absolute && typeof e.alpha === "number") h = (360 - e.alpha) % 360;
      if (h !== null) this.update(h);
    };
    window.addEventListener("deviceorientation", this.handler, true);
    window.addEventListener("deviceorientationabsolute", this.handler, true);
  },
  stop() {
    if (!this.handler) return;
    window.removeEventListener("deviceorientation", this.handler, true);
    window.removeEventListener("deviceorientationabsolute", this.handler, true);
    this.handler = null; this.started = false; this.aligned = false;
  },
  update(h) {
    const q = Prayer.qibla();
    let cur = ((this.angle % 360) + 360) % 360, step = h - cur;
    if (step > 180) step -= 360; if (step < -180) step += 360;
    this.angle += step;
    const dial = document.getElementById("dial");
    if (!dial) { this.stop(); return; }
    dial.style.transform = `rotate(${-this.angle}deg)`;
    let d = q - h; d = ((d % 360) + 540) % 360 - 180;
    const ok = Math.abs(d) <= 4;
    document.getElementById("qbox").classList.toggle("ok", ok);
    const ring = document.getElementById("ring");
    ring.setAttribute("stroke", ok ? "#3ddc84" : "rgba(255,255,255,.35)");
    ring.setAttribute("stroke-width", ok ? "6" : "2");
    setText("qh", Math.round(h) + "°");
    setText("qd", Math.round(Math.abs(d)) + "°");
    setText("qst", ok ? "✅ Kıbleye dönüksünüz" : d > 0 ? `↱ Sağa ${Math.round(Math.abs(d))}° dön` : `↰ Sola ${Math.round(Math.abs(d))}° dön`);
    if (ok && !this.aligned && navigator.vibrate) navigator.vibrate(60);
    this.aligned = ok;
  },
};
const setText = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };

// ---------- documents UI ----------
async function renderDocs() {
  const box = document.getElementById("doclist");
  if (!box) return;
  let docs = [];
  try { docs = await DB.all(); } catch (e) { box.innerHTML = '<div class="muted">Belgeler okunamadı.</div>'; return; }
  if (!docs.length) { box.innerHTML = '<div class="card"><b>Henüz belge yok.</b></div>'; return; }
  box.innerHTML = DOC_KINDS.map(([k, ic, name]) => {
    const items = docs.filter((d) => d.kind === k).sort((a, b) => a.added - b.added);
    if (!items.length) return "";
    return section(`${ic} ${name}`, '<div class="group">' + items.map((d) => {
      const isImg = d.type.startsWith("image/");
      return `<button class="row nav" data-opendoc="${d.id}">${isImg ? `<img class="thumb" data-thumb="${d.id}" alt="">` : `<div class="thumb">📄</div>`}
        <div class="tx">${esc(d.title)}<div class="muted">${isImg ? "Fotoğraf" : "PDF"}</div></div><div class="go">›</div></button>`;
    }).join("") + "</div>");
  }).join("");
  for (const d of docs) {
    const img = box.querySelector(`[data-thumb="${d.id}"]`);
    if (img) { const u = URL.createObjectURL(d.blob); img.src = u; img.onload = () => URL.revokeObjectURL(u); }
  }
}

function addDocSheet() {
  const sh = document.createElement("div");
  sh.className = "sheet";
  sh.innerHTML = `<div class="in"><b style="font-size:18px">Belge ekle</b>
    <select id="dkind">${DOC_KINDS.map(([k, ic, n]) => `<option value="${k}">${ic} ${n}</option>`).join("")}</select>
    <input id="dtitle" placeholder="Ad (ör. Dönüş biniş kartı - Eşim)">
    <label class="btn" style="cursor:pointer">📷 Fotoğraf çek<input class="dfile" type="file" accept="image/*" capture="environment" hidden></label>
    <label class="btn" style="cursor:pointer">🖼️ Fotoğraflardan seç<input class="dfile" type="file" accept="image/*" multiple hidden></label>
    <label class="btn" style="cursor:pointer">📄 Dosyalardan seç (PDF)<input class="dfile" type="file" accept="application/pdf,image/*" multiple hidden></label>
    <button class="btn" data-paste>📋 Panodan yapıştır</button>
    <div class="muted" id="dmsg">Ekran görüntüsü veya bir yerden "Kopyala" dediğin fotoğraf "Panodan yapıştır" ile eklenir. Jet2 e-postasındaki PDF'i önce Dosyalar'a kaydet, sonra "Dosyalardan seç".</div>
    <button class="btn ghost" data-close>Kapat</button></div>`;
  document.body.appendChild(sh);
  const close = () => { document.removeEventListener("paste", onPaste); sh.remove(); };
  async function saveFiles(files) {
    if (!files.length) return;
    const kind = sh.querySelector("#dkind").value, title = sh.querySelector("#dtitle").value.trim();
    const kindName = DOC_KINDS.find((k) => k[0] === kind)[2];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const fileName = (f.name || "").replace(/\.[^.]+$/, "");
      const name = title ? (files.length > 1 ? `${title} ${i + 1}` : title) : (fileName && fileName !== "image" ? fileName : kindName);
      await DB.put({ id: Date.now() + "-" + i, title: name, kind, type: f.type || "application/octet-stream", blob: f, added: Date.now() + i });
    }
    close();
    renderDocs();
  }
  // Paste: the "paste" event (keyboard / long press) and the button (Clipboard API, iOS shows a "Yapıştır" bubble).
  function onPaste(e) {
    const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith("image/") || f.type === "application/pdf");
    if (files.length) { e.preventDefault(); saveFiles(files); }
  }
  document.addEventListener("paste", onPaste);
  sh.querySelector("[data-paste]").addEventListener("click", async () => {
    const msg = sh.querySelector("#dmsg");
    try {
      const items = await navigator.clipboard.read();
      const files = [];
      for (const it of items) {
        const t = it.types.find((x) => x.startsWith("image/") || x === "application/pdf");
        if (t) files.push(new File([await it.getType(t)], "", { type: t }));
      }
      if (files.length) saveFiles(files);
      else msg.textContent = "Panoda fotoğraf veya PDF yok. Önce fotoğrafa uzun basıp \"Kopyala\" de.";
    } catch (err) {
      msg.textContent = "Pano okunamadı. Fotoğrafı kopyala, sonra tekrar dene (iPhone \"Yapıştır\" balonu çıkarırsa ona dokun).";
    }
  });
  sh.addEventListener("click", (e) => { if (e.target === sh || e.target.hasAttribute("data-close")) close(); });
  sh.querySelectorAll(".dfile").forEach((inp) => inp.addEventListener("change", (e) => saveFiles([...e.target.files])));
}

// Change a document's name and kind. The file itself stays the same.
function editDocSheet(d, onSaved) {
  const sh = document.createElement("div");
  sh.className = "sheet";
  sh.style.zIndex = 40;                       // above the document viewer
  sh.innerHTML = `<div class="in"><b style="font-size:18px">Belgeyi düzenle</b>
    <input id="etitle" value="${esc(d.title)}" placeholder="Belge adı">
    <select id="ekind">${DOC_KINDS.map(([k, ic, n]) => `<option value="${k}"${k === d.kind ? " selected" : ""}>${ic} ${n}</option>`).join("")}</select>
    <button class="btn" data-ok>Kaydet</button><button class="btn ghost" data-close>Vazgeç</button></div>`;
  document.body.appendChild(sh);
  const input = sh.querySelector("#etitle");
  input.focus();
  input.select();
  const saveIt = async () => {
    const title = input.value.trim() || d.title, kind = sh.querySelector("#ekind").value;
    await DB.put({ ...d, title, kind });
    sh.remove();
    onSaved({ title, kind });
  };
  sh.querySelector("[data-ok]").onclick = saveIt;
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") saveIt(); });
  sh.addEventListener("click", (e) => { if (e.target === sh || e.target.hasAttribute("data-close")) sh.remove(); });
}

async function openDoc(id) {
  const d = await DB.get(id);
  if (!d) return;
  const url = URL.createObjectURL(d.blob);
  const v = document.createElement("div");
  v.className = "viewer";
  const isImg = d.type.startsWith("image/");
  v.innerHTML = `<div class="vbar"><button data-close>Kapat</button><b>${esc(d.title)}</b>
      <button data-edit aria-label="Adı değiştir">✏️</button>${isImg ? "" : "<button data-full>Aç</button>"}<button data-share>Paylaş</button><button data-del aria-label="Sil">🗑️</button></div>
    <div class="vbody">${isImg ? `<img src="${url}" alt="">` : `<iframe src="${url}"></iframe>`}</div>`;
  document.body.appendChild(v);
  const close = () => { URL.revokeObjectURL(url); v.remove(); };
  v.querySelector("[data-close]").onclick = close;
  // iOS shows only the first PDF page inside an iframe: open it in the full PDF viewer.
  if (!isImg) v.querySelector("[data-full]").onclick = () => window.open(url, "_blank");
  v.querySelector("[data-del]").onclick = async () => { if (confirm("Bu belge silinsin mi?")) { await DB.del(id); close(); renderDocs(); } };
  v.querySelector("[data-edit]").onclick = () => editDocSheet(d, (saved) => {
    d.title = saved.title; d.kind = saved.kind;
    v.querySelector(".vbar b").textContent = saved.title;
    renderDocs();
  });
  v.querySelector("[data-share]").onclick = async () => {
    const ext = isImg ? (d.type.split("/")[1] || "jpg") : "pdf";
    const file = new File([d.blob], d.title + "." + ext, { type: d.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: d.title }); } catch (e) { /* cancelled */ } }
    else window.open(url, "_blank");
  };
}

// ---------- money sheets ----------
function addExpenseSheet() {
  const sh = document.createElement("div");
  sh.className = "sheet";
  const kinds = ["Yemek", "Ulaşım", "Bahşiş", "Alışveriş", "Gezi", "Diğer"];
  sh.innerHTML = `<div class="in"><b style="font-size:18px">Harcama</b>
    <input id="eam" inputmode="decimal" placeholder="Tutar (dirhem)"><div class="muted" id="egbp"></div>
    <select id="ekind">${kinds.map((k) => `<option>${k}</option>`).join("")}</select>
    <input id="enote" placeholder="Not (isteğe bağlı)">
    <button class="btn" data-ok>Ekle</button><button class="btn ghost" data-close>Vazgeç</button></div>`;
  document.body.appendChild(sh);
  const am = sh.querySelector("#eam");
  am.focus();
  am.oninput = () => { const v = parseNum(am.value); sh.querySelector("#egbp").textContent = v ? "≈ £" + nf2.format(gbp(v)) : ""; };
  sh.addEventListener("click", (e) => { if (e.target === sh || e.target.hasAttribute("data-close")) sh.remove(); });
  sh.querySelector("[data-ok]").onclick = () => {
    const v = parseNum(am.value);
    if (v && v > 0) {
      S.expenses.push({ id: String(Date.now()), date: Date.now(), mad: v, note: sh.querySelector("#enote").value.trim(), kind: sh.querySelector("#ekind").value });
      save();
    }
    sh.remove();
    render();
  };
}

// ---------- router ----------
function route() { return (location.hash || "#today").slice(1); }
function render() {
  const r = PAGES[route()] ? route() : "today";
  if (r !== "info/qibla") Compass.stop();
  const tab = r.split("/")[0];
  document.querySelectorAll("#tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
  $("#title").textContent = TITLES[r] || "Agadir";
  const sub = r.includes("/");
  $("#top").classList.toggle("sub", sub);
  $("#back").hidden = !sub;
  $("#main").innerHTML = PAGES[r]();
  if (r === "info/docs") renderDocs();
  if (r === "money") wireConverter();
  if (r === "info/notes") $("#notes").addEventListener("input", (e) => { S.notes = e.target.value; save(); });
  if (r === "info/flights") $("#booking").addEventListener("input", (e) => { S.booking = e.target.value; save(); });
  if (r === "info/phrases") $("#pbq").addEventListener("input", (e) => filterPhrases(e.target.value));
  if (r === "list") $("#newItem").addEventListener("keydown", (e) => { if (e.key === "Enter") addCustom(); });
}
// Search in the phrase book: hide cards that do not match, and sections with no cards left.
// Simple text for search: lower case, Turkish letters to plain (ı→i, ş→s, ç→c …), so any typing matches.
const plainText = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "");
function filterPhrases(text) {
  const q = plainText(text.trim());
  document.querySelectorAll(".pb").forEach((card) => { card.hidden = q !== "" && !plainText(card.dataset.q).includes(q); });
  document.querySelectorAll(".pb-sec").forEach((s) => { s.hidden = !s.querySelector(".pb:not([hidden])"); });
  $(".chips").hidden = q !== "";
}
function wireConverter() {
  const mad = $("#mad"), g = $("#gbp");
  mad.addEventListener("input", () => { const v = parseNum(mad.value); g.value = v === null ? "" : plain(gbp(v), 2); });
  g.addEventListener("input", () => { const v = parseNum(g.value); mad.value = v === null ? "" : plain(v * S.rate, 0); });
}
function addCustom() {
  const t = ($("#newItem").value || "").trim();
  if (!t) return;
  S.custom.push({ id: String(Date.now()), text: t });
  save(); render();
}

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
$("#back").addEventListener("click", () => { location.hash = "#" + route().split("/")[0]; });

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-toggle],[data-delcustom],[data-delexp],[data-action],[data-opendoc],[data-show],[data-jump]");
  if (!t) return;
  if (t.dataset.show) { showPhrase(t.dataset.show); return; }
  if (t.dataset.jump) {
    e.preventDefault();
    const el = document.getElementById(t.dataset.jump);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 60, behavior: "smooth" });
    return;
  }
  if (t.dataset.delcustom) { e.stopPropagation(); S.custom = S.custom.filter((c) => c.id !== t.dataset.delcustom); S.checked = S.checked.filter((x) => x !== "custom." + t.dataset.delcustom); save(); render(); return; }
  if (t.dataset.delexp) { if (confirm("Bu harcama silinsin mi?")) { S.expenses = S.expenses.filter((x) => x.id !== t.dataset.delexp); save(); render(); } return; }
  if (t.dataset.toggle) { toggle(t.dataset.toggle); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (t.dataset.opendoc) { openDoc(t.dataset.opendoc); return; }
  const a = t.dataset.action;
  if (a === "addCustom") addCustom();
  else if (a === "resetChecks") { if (confirm("Tüm işaretler kaldırılsın mı?")) { S.checked = []; save(); render(); } }
  else if (a === "editRate") {
    const v = parseNum(prompt("Kur: 1 £ = ? dirhem (Monzo veya Revolut'taki güncel kur)", plain(S.rate, 2)) || "");
    if (v && v > 0) { S.rate = v; S.rateDate = shortDate(new Date()); save(); render(); }
  }
  else if (a === "addExpense") addExpenseSheet();
  else if (a === "addDoc") addDocSheet();
  else if (a === "startCompass") { t.remove(); Compass.start(); }
});

setInterval(() => { if (route() === "today") render(); }, 60000);
render();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
