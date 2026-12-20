/* ตารางเรียน · เว็บแอปสำหรับ iPhone / iPad (ใช้ข้อมูลชุดเดียวกับแอป Android) */
(function () {
  "use strict";
  var C = window.TT_CONFIG || {};
  var WEB_VERSION = "web-18";
  var app = document.getElementById("app");
  var SKINS = ["normal", "glass", "glass-clear", "glass-blur", "halloween", "christmas", "newyear", "cny"];
  /** ธีมที่ใช้จริง: ช่วงเทศกาลเปลี่ยนให้เอง (ปิดได้ในตั้งค่า) แล้วกลับเป็นธีมเดิมเมื่อหมดเทศกาล */
  function effSkin() {
    var base = null;
    try { base = localStorage.getItem("tt_skin"); } catch (e) {}
    base = SKINS.indexOf(base) >= 0 ? base : "normal";
    var auto = true, skip = "";
    try { auto = localStorage.getItem("tt_auto") !== "0"; skip = localStorage.getItem("tt_autoskip") || ""; } catch (e) {}
    var f = auto && window.Festival ? window.Festival.current(new Date()) : null;
    if (f && skip !== f.key && base !== f.mode) return { v: f.mode, auto: true, base: base };
    return { v: base, auto: false, base: base };
  }
  var skinNow = "";
  function applySkin(v) {
    v = SKINS.indexOf(v) >= 0 ? v : "normal";
    skinNow = v;
    var k = v.indexOf("glass") === 0 ? "glass" : v;
    var de = document.documentElement;
    de.setAttribute("data-skin", k);
    de.setAttribute("data-glass", v === "glass-clear" ? "clear" : v === "glass-blur" ? "blur" : "frosted");
    var gm = "dark";
    try { gm = localStorage.getItem("tt_gmode") === "light" ? "light" : "dark"; } catch (e) {}
    de.setAttribute("data-gmode", gm);
    if (window.FestBG) window.FestBG.set(k);
    if (window.FestFX && window.Festival) window.FestFX.set(k === "newyear" || k === "cny" ? k : "", window.Festival.special(new Date()));
    if (window.SnowFX) { if (k === "christmas") { if (document.body) window.SnowFX.start(); else document.addEventListener("DOMContentLoaded", function () { if (de.getAttribute("data-skin") === "christmas") window.SnowFX.start(); }); } else window.SnowFX.stop(); }
    var tc = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < tc.length; i++) {
      if (!tc[i].getAttribute("data-orig")) tc[i].setAttribute("data-orig", tc[i].getAttribute("content"));
      tc[i].setAttribute("content", k === "halloween" ? "#0E0620" : k === "christmas" ? "#061224" : k === "newyear" ? "#05061A" : k === "cny" ? "#3D0508" : k === "glass" ? (gm === "light" ? "#F1EDFC" : "#170B36") : tc[i].getAttribute("data-orig"));
    }
  }
  applySkin(effSkin().v);

  // ---------------- เครื่องมือ ----------------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function hm(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function parseTime(s) {
    var p = String(s || "").trim().split(/[:.]/);
    if (p.length !== 2) return null;
    var h = parseInt(p[0], 10), m = parseInt(p[1], 10);
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function dow(d) { var x = d.getDay(); return x === 0 ? 7 : x; } // 1 = จันทร์ ... 7 = อาทิตย์
  function minsOf(d) { return d.getHours() * 60 + d.getMinutes(); }

  var DAY_FULL = ["", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์", "อาทิตย์"];
  var DAY_SHORT = ["", "จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"];
  var MON_S = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  var MON_F = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  function dShort(d) { return d.getDate() + " " + MON_S[d.getMonth()] + " " + ((d.getFullYear() + 543) % 100); }
  function dLong(d) { return d.getDate() + " " + MON_F[d.getMonth()] + " " + (d.getFullYear() + 543); }
  function dWithDay(d) { return DAY_SHORT[dow(d)] + ". " + dShort(d); }
  function duration(m) {
    if (m < 1) return "ไม่ถึง 1 นาที";
    var h = Math.floor(m / 60), r = m % 60;
    return h === 0 ? r + " นาที" : r === 0 ? h + " ชม." : h + " ชม. " + r + " นาที";
  }
  function relative(d) {
    var t = dayStart(new Date());
    if (sameDay(d, t)) return "วันนี้";
    if (sameDay(d, addDays(t, -1))) return "เมื่อวาน";
    return DAY_FULL[dow(d)] + " " + dLong(d);
  }
  function color(code) {
    var m = { "ว": "#14B8A6", "ค": "#6366F1", "ท": "#F97316", "อ": "#EC4899", "ส": "#EAB308", "ศ": "#A855F7", "พ": "#22C55E", "ง": "#B45309", "I": "#0EA5E9" };
    return m[String(code || "").charAt(0)] || "#64748B";
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function toast(msg, ms) {
    var old = document.querySelector(".toast");
    if (old) old.remove();
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || 2600);
  }

  // ---------------- ตารางเริ่มต้น (เหมือนในแอป Android) ----------------
  var NAMES = {
    "ค22104": "คณิตศาสตร์", "ค22204": "คณิตศาสตร์เพิ่มเติม", "ท22102": "ภาษาไทย", "อ22102": "ภาษาอังกฤษ",
    "อ22204": "ภาษาอังกฤษเพิ่มเติม", "ส22102": "สังคมศึกษาฯ", "ส22104": "ประวัติศาสตร์", "ศ22102": "ศิลปะ",
    "พ22102": "สุขศึกษาและพลศึกษา", "ง22102": "การงานอาชีพ", "ว22104": "วิทยาศาสตร์และเทคโนโลยี",
    "ว22211": "วิทยาศาสตร์เพิ่มเติม", "ว22213": "วิทยาศาสตร์เพิ่มเติม", "ว22205": "วิทยาศาสตร์เพิ่มเติม",
    "I20202": "การสื่อสารและการนำเสนอ (IS2)", "ก22904": "กิจกรรม", "ก22902": "กิจกรรมพัฒนาผู้เรียน",
    "ก22906": "กิจกรรมพัฒนาผู้เรียน", "ชุมนุม": "ชุมนุม"
  };
  function c(code, t, r) { return { c: code, n: NAMES[code] || code, t: t, r: r }; }
  var L = { l: 1 };
  function defaultConfig() {
    var S = [520, 570, 620, 670, 720, 770, 820, 870, 920], E = [570, 620, 670, 720, 770, 820, 870, 920, 970];
    return {
      school: "โรงเรียนนารีนุกูล", level: "ม.2/1", room: "1223", year: "2569", term: "2",
      termStart: "2026-11-02", termEnd: "2027-03-31",
      periods: S.map(function (s, i) { return { s: hm(s), e: hm(E[i]) }; }),
      days: [
        [c("ว22211", "ครูธงชัย", "814"), c("ว22211", "ครูธงชัย", "814"), c("ค22104", "ครูธนวรรณ", "1223"), L, c("ศ22102", "ครูธนภัทร", "532"), c("ท22102", "ครูนุชนาถ", "1223"), c("ว22104", "ครูเสวย", "1223"), c("ส22102", "ครูศศินันท์", "1223"), c("ง22102", "ครูวิลาวัลย์", "810")],
        [c("ก22906", "ครูวัชราภรณ์", "1223"), c("อ22102", "ครูวัชราภรณ์", "1223"), c("ว22104", "ครูเสวย", "1223"), c("ว22104", "ครูเสวย", "1223"), L, c("ค22204", "ครูสวราชย์", "1223"), c("ท22102", "ครูนุชนาถ", "1223"), c("อ22204", "ครูกุลธิดา", "1223"), null],
        [c("ค22104", "ครูธนวรรณ", "1223"), c("ว22213", "ครูปิยพัทธดน", "1228"), c("ก22902", "ครูธิดารัตน์", "1223"), L, c("พ22102", "ครูพิกุล", "1223"), c("ส22102", "ครูศศินันท์", "1223"), c("อ22102", "ครูวัชราภรณ์", "1223"), c("ก22904", "", ""), null],
        [c("ว22213", "ครูปิยพัทธดน", "1228"), c("ว22213", "ครูปิยพัทธดน", "1228"), c("I20202", "ครูราวี", "1223"), L, c("ท22102", "ครูนุชนาถ", "1223"), c("ศ22102", "ครูธนภัทร", "532"), c("ค22204", "ครูสวราชย์", "1223"), c("ส22104", "ครูวรวิทย์", "1223"), c("ชุมนุม", "", "")],
        [c("ค22104", "ครูธนวรรณ", "1223"), c("I20202", "ครูราวี", "1223"), c("อ22102", "ครูวัชราภรณ์", "1223"), L, c("ว22205", "ครูณฐรัช", "525"), c("ว22205", "ครูณฐรัช", "525"), c("ส22102", "ครูศศินันท์", "1223"), c("อ22204", "ครูกุลธิดา", "1223"), null]
      ],
      holidays: [
        { n: "หยุดชดเชยวันพ่อแห่งชาติ", s: "2026-12-07", e: "2026-12-07" },
        { n: "วันรัฐธรรมนูญ", s: "2026-12-10", e: "2026-12-10" },
        { n: "วันสิ้นปี", s: "2026-12-31", e: "2026-12-31" },
        { n: "วันขึ้นปีใหม่", s: "2027-01-01", e: "2027-01-01" },
        { n: "หยุดชดเชยวันมาฆบูชา", s: "2027-02-22", e: "2027-02-22" }
      ]
    };
  }

  /** แปลงข้อมูลจากเซิร์ฟเวอร์เป็นรูปแบบที่ใช้งาน (ช่องไหนไม่มีใช้ค่าเริ่มต้น) */
  function parseConfig(o) {
    var d = defaultConfig();
    o = o || {};
    var periods = (o.periods || []).map(function (p) {
      var s = parseTime(p && p.s), e = parseTime(p && p.e);
      return s == null || e == null ? null : { start: s, end: e };
    }).filter(Boolean);
    if (!periods.length) periods = d.periods.map(function (p) { return { start: parseTime(p.s), end: parseTime(p.e) }; });
    var days = Array.isArray(o.days) ? o.days : d.days;
    var cells = [];
    for (var i = 0; i < 5; i++) {
      var row = Array.isArray(days[i]) ? days[i] : [];
      cells.push(periods.map(function (_, p) {
        var x = row[p];
        if (!x) return null;
        if (x.l === 1) return { lunch: true, code: "", name: "พักกลางวัน", teacher: "", room: "" };
        return { lunch: false, code: x.c || "", name: x.n || "", teacher: x.t || "", room: x.r || "" };
      }));
    }
    var hol = (Array.isArray(o.holidays) ? o.holidays : d.holidays).map(function (h) {
      var s = parseDate(h.s), e = parseDate(h.e);
      return s && e ? { name: h.n || "วันหยุด", start: s, end: e } : null;
    }).filter(Boolean);
    var special = (Array.isArray(o.special) ? o.special : []).map(function (x) {
      var s = parseDate(x && x.s), e = parseDate(x && x.e);
      var ps = ((x && x.periods) || []).map(function (p) {
        var a = parseTime(p && p.s), b = parseTime(p && p.e);
        return a == null || b == null ? null : { start: a, end: b };
      }).filter(Boolean);
      if (!(s && e && ps.length)) return null;
      var mins = x.m || (ps[0].end - ps[0].start);
      var uniform = ps.every(function (p) { return p.end - p.start === mins; });
      return { name: x.n || "ลดเวลาเรียน", start: s, end: e, minutes: mins, periods: ps, label: uniform ? "คาบละ " + mins + " นาที" : "ปรับเวลาบางคาบ" };
    }).filter(Boolean);
    var prep = {};
    if (o.prep && typeof o.prep === "object") Object.keys(o.prep).forEach(function (k) { if (String(o.prep[k] || "").trim()) prep[k] = String(o.prep[k]); });
    var events = (Array.isArray(o.events) ? o.events : []).map(function (x) {
      var d2 = parseDate(x && x.d);
      return d2 ? { name: x.n || "วันสำคัญ", date: d2, type: x.t || "other" } : null;
    }).filter(Boolean);
    var exams = (Array.isArray(o.exams) ? o.exams : []).map(function (x) {
      var d3 = parseDate(x && x.d), s3 = parseTime(x && x.s), e3 = parseTime(x && x.e);
      if (!d3 || s3 == null) return null;
      if (e3 == null) e3 = s3 + 60;
      var nm = String(x.n || ""), cd = String(x.c || "");
      return { date: d3, start: s3, end: Math.max(e3, s3 + 5), name: nm, code: cd, room: String(x.r || ""), note: String(x.x || ""), title: nm || cd || "สอบ" };
    }).filter(Boolean).sort(function (a, b) { return a.date - b.date || a.start - b.start; });
    var examTable = null;
    if (o.examTable && Array.isArray(o.examTable.items)) {
      var et = o.examTable;
      var items = et.items.map(function (x) {
        var d4 = parseDate(x && x.d), s4 = parseTime(x && x.s), e4 = parseTime(x && x.e);
        if (!d4 || s4 == null) return null;
        if (e4 == null) e4 = s4 + 60;
        return { date: d4, start: s4, end: Math.max(e4, s4 + 5), code: String(x.c || ""), name: String(x.n || ""), groups: Array.isArray(x.g) ? x.g.map(String) : [], note: String(x.x || ""), title: String(x.n || x.c || "สอบ") };
      }).filter(Boolean).sort(function (a, b) { return a.date - b.date || a.start - b.start || (a.code < b.code ? -1 : 1); });
      var classes = Array.isArray(et.classes) && et.classes.length ? et.classes.map(String) : [];
      if (!classes.length) {
        var seenC = {};
        items.forEach(function (x) { x.groups.forEach(function (g) { seenC[g] = 1; }); });
        classes = Object.keys(seenC).sort(function (a, b) { return (+a.split("/")[1]) - (+b.split("/")[1]); });
      }
      examTable = { title: String(et.title || "ตารางสอบ"), show: et.show !== false, classes: classes, rooms: et.rooms || {}, seats: et.seats || {}, items: items };
    }
    var motd = o.motd && o.motd.text && parseDate(o.motd.s) && parseDate(o.motd.e) ? { text: o.motd.text, start: parseDate(o.motd.s), end: parseDate(o.motd.e) } : null;
    function str(k) { return (o[k] && String(o[k]).trim()) || d[k]; }
    return {
      school: str("school"), level: str("level"), room: str("room"), year: str("year"), term: str("term"),
      termStart: parseDate(o.termStart) || parseDate(d.termStart),
      termEnd: parseDate(o.termEnd) || parseDate(d.termEnd),
      periods: periods, cells: cells, holidays: hol, special: special, prep: prep, events: events, exams: exams, examTable: examTable, motd: motd
    };
  }

  /** รวมคาบติดกันที่เป็นวิชาเดียวกัน */
  function buildBlocks(cfg, periods) {
    var out = [];
    for (var day = 1; day <= 5; day++) {
      var row = cfg.cells[day - 1], list = [], i = 0, n = Math.min(row.length, periods.length);
      while (i < n) {
        var x = row[i];
        if (!x) { i++; continue; }
        var j = i;
        while (j + 1 < n && row[j + 1] && JSON.stringify(row[j + 1]) === JSON.stringify(x)) j++;
        list.push({
          day: day, from: i + 1, to: j + 1, code: x.code, name: x.name, teacher: x.teacher, room: x.room,
          lunch: x.lunch, start: periods[i].start, end: periods[j].end,
          title: x.name || x.code || "ไม่มีชื่อวิชา", label: i === j ? String(i + 1) : (i + 1) + "–" + (j + 1)
        });
        i = j + 1;
      }
      out.push(list);
    }
    return out;
  }

  // ---------------- สถานะ ----------------
  var S = {
    cfg: null, blocks: null, posts: [], day: 1, offline: false,
    prefs: JSON.parse(store("tt_prefs") || "{}")
  };
  if (S.prefs.lead == null) S.prefs.lead = 15;
  if (S.prefs.atStart == null) S.prefs.atStart = true;
  if (S.prefs.posts == null) S.prefs.posts = true;

  function setConfig(raw) {
    S.cfg = parseConfig(raw);
    S.blocks = buildBlocks(S.cfg, S.cfg.periods);
    S.cfg.special.forEach(function (sp) { sp.blocks = buildBlocks(S.cfg, sp.periods); });
    // สลับวันเรียน: วันที่นี้เรียนตามตารางของวันอื่น
    S.cfg.swaps = ((raw && raw.swaps) || []).map(function (x) {
      var d = parseDate(x.d), w = +x.w;
      return d && w >= 1 && w <= 5 ? { date: d, day: w, note: x.n || "" } : null;
    }).filter(Boolean);
  }
  function swapOn(d) {
    return (S.cfg.swaps || []).filter(function (x) { return sameDay(x.date, d); })[0] || null;
  }
  try { setConfig(JSON.parse(store("tt_cfg") || "null")); } catch (e) { setConfig(null); }
  try { S.posts = JSON.parse(store("tt_posts") || "[]"); } catch (e) { S.posts = []; }
  try { S.reacts = JSON.parse(store("tt_reacts") || "[]"); } catch (e) { S.reacts = []; }
  if (S.prefs.prep == null) S.prefs.prep = true;
  var td = dow(new Date());
  S.day = td <= 5 ? td : 1;

  function blocks(day) { return (S.blocks && S.blocks[day - 1]) || []; }
  /** วันลดเวลาเรียนของวันที่นี้ (null = เวลาปกติ) */
  function specialOn(d) {
    var t = dayStart(d);
    return S.cfg.special.filter(function (x) { return t >= dayStart(x.start) && t <= dayStart(x.end); })[0] || null;
  }
  /** ตารางของวันที่นั้นจริงๆ (ใช้เวลาลดถ้าเป็นวันลดเวลาเรียน) */
  function blocksOn(d) {
    var sw = swapOn(d), k = sw ? sw.day : dow(d);
    if (k > 5) return [];
    var sp = specialOn(d);
    return sp ? (sp.blocks[k - 1] || []) : blocks(k);
  }
  function dayOff(d) {
    var cfg = S.cfg;
    for (var i = 0; i < cfg.holidays.length; i++) {
      var h = cfg.holidays[i];
      if (d >= dayStart(h.start) && d <= dayStart(h.end)) return h.name;
    }
    if (d < cfg.termStart || d > cfg.termEnd) return "ปิดภาคเรียน";
    if (dow(d) >= 6 && !swapOn(d)) return "วันหยุดสุดสัปดาห์";
    return null;
  }
  function bkey(b) { return b.code || b.name; }
  function prepFor(b) { return b.lunch ? "" : (S.cfg.prep[bkey(b)] || ""); }
  function prepList(d) {
    var seen = {}, out = [];
    blocksOn(d).forEach(function (b) {
      var p = prepFor(b);
      if (p && !seen[bkey(b)]) { seen[bkey(b)] = 1; out.push({ title: b.title, item: p }); }
    });
    return out;
  }
  // ---------------- ตารางสอบรวมทุกห้อง ----------------
  // ระดับชั้นในตั้งค่าเป็นแบบ "ม.2/1" → "2/1"
  function appClass() { var mm = /(\d+)\s*\/\s*(\d+)/.exec(String(S.cfg.level || "")); return mm ? mm[1] + "/" + mm[2] : "2/1"; }
  function myClass() { return store("tt_exroom") || appClass(); }
  function tableFor(cls) { var t = S.cfg.examTable; return t ? t.items.filter(function (x) { return x.groups.indexOf(cls) >= 0; }) : []; }
  /** สอบของเรา: ที่แอดมินเพิ่มเอง + จากตารางสอบรวมของห้องที่เลือก */
  function myExams() {
    var t = S.cfg.examTable, own = S.cfg.exams || [];
    if (!t) return own;
    var cls = myClass(), room = (t.rooms && t.rooms[cls]) || "";
    var fromT = tableFor(cls).map(function (x) { return { date: x.date, start: x.start, end: x.end, name: x.name, code: x.code, room: room, note: x.note, title: x.title }; });
    return own.filter(function (o) { return !fromT.some(function (f) { return sameDay(f.date, o.date) && f.start === o.start; }); })
      .concat(fromT).sort(function (a, b) { return a.date - b.date || a.start - b.start; });
  }
  function examsOn(d) { return myExams().filter(function (x) { return sameDay(x.date, d); }); }
  function eventsOn(d) { return S.cfg.events.filter(function (e) { return sameDay(e.date, d); }); }
  function motdOn(d) { var m = S.cfg.motd; return m && d >= dayStart(m.start) && d <= dayStart(m.end) ? m.text : null; }
  var EV_ICON = { exam: "📝", sport: "🏅", trip: "🚌", party: "🎉", holiday: "🏖️", term: "🎒", other: "📌" };
  function countdowns(today) {
    var out = S.cfg.events.filter(function (e) { return e.date >= today; }).slice();
    if (S.cfg.termEnd >= today) out.push({ name: "ปิดภาคเรียน", date: addDays(S.cfg.termEnd, 1), type: "term" });
    var nh = S.cfg.holidays.filter(function (h) { return h.start > today; }).sort(function (a, b) { return a.start - b.start; })[0];
    if (nh) out.push({ name: nh.name, date: dayStart(nh.start), type: "holiday" });
    return out.sort(function (a, b) { return a.date - b.date; }).slice(0, 8);
  }
  function deviceId() {
    var id = store("tt_dev");
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
      store("tt_dev", id);
    }
    return id;
  }
  function current(now) {
    if (dayOff(dayStart(now))) return null;
    var m = minsOf(now);
    return blocksOn(now).filter(function (b) { return m >= b.start && m < b.end; })[0] || null;
  }
  function nextClass(now) {
    var base = dayStart(now);
    for (var i = 0; i < 400; i++) {
      var d = addDays(base, i);
      if (dayOff(d)) continue;
      var list = blocksOn(d);
      for (var k = 0; k < list.length; k++) {
        var b = list[k];
        if (b.lunch) continue;
        var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(b.start / 60), b.start % 60);
        if (t > now) return { date: d, block: b, time: t };
      }
    }
    return null;
  }
  function weekDates() {
    var t = dayStart(new Date()), w = dow(t);
    var mon = w <= 5 ? addDays(t, 1 - w) : addDays(t, 8 - w);
    return [0, 1, 2, 3, 4].map(function (i) { return addDays(mon, i); });
  }
  function info(b) {
    var p = [];
    if (b.room) p.push("ห้อง " + b.room);
    if (b.teacher) p.push(b.teacher);
    if (!p.length && b.code) p.push(b.code);
    return p.join(" · ");
  }
  function noteKey(b) { return "tt_note_" + (b.code || b.name); }

  // ---------------- เซิร์ฟเวอร์ ----------------
  function api(path, opts) {
    opts = opts || {};
    var h = { apikey: C.key, "Content-Type": "application/json" };
    return fetch(C.url + path, { method: opts.method || "GET", headers: h, body: opts.body, cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
      });
  }
  function sync() {
    if (!C.url || !C.key) return Promise.resolve(false);
    var a = api("/rest/v1/config?id=eq.1&select=data").then(function (rows) {
      var d = rows && rows[0] && rows[0].data;
      if (d && Object.keys(d).length) {
        store("tt_cfg", JSON.stringify(d));
        setConfig(d);
      }
    });
    var b = api("/rest/v1/posts?select=*&order=id.desc&limit=60").then(function (rows) {
      S.posts = rows || [];
      store("tt_posts", JSON.stringify(S.posts));
    });
    var c2 = api("/rest/v1/post_reaction_counts?select=*").then(function (rows) {
      S.reacts = rows || [];
      store("tt_reacts", JSON.stringify(S.reacts));
    }).catch(function () {});
    return Promise.all([a, b, c2]).then(function () { S.offline = false; store("tt_sync", String(Date.now())); return true; })
      .catch(function () { S.offline = true; return false; });
  }
  function postTime(p) { var d = new Date(p.created_at); return isNaN(d) ? null : d; }
  function lastSeen() { return +(store("tt_seen") || 0); }

  // ---------------- ไอคอน ----------------
  var IC = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 17h16"/><circle cx="9.1" cy="7" r="2.6" fill="currentColor"/><circle cx="14.9" cy="17" r="2.6" fill="currentColor"/></svg>',
    feed: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M5 17l4.5-4.5 3.5 3.5 2.5-2.5 4 4"/><circle cx="15.6" cy="8.5" r="1.4" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5L19 12 8 18.5z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M12 6.5C10.2 5 7.6 4.6 4 5v12.5c3.6-.4 6.2 0 8 1.5 1.8-1.5 4.4-1.9 8-1.5V5c-3.6-.4-6.2 0-8 1.5zM12 6.5V19"/></svg>'
  };

  // ---------------- รูป/วิดีโอของโพสต์ ----------------
  function mediaHtml(p, maxH) {
    var isVideo = p.media_type === "video";
    var img = isVideo ? p.thumb_url : p.media_url;
    var h = '<div class="media" data-media="' + p.id + '">';
    if (img) {
      h += '<div class="blur" style="background-image:url(\'' + esc(img) + '\')"></div><div class="shade"></div>' +
        '<img loading="lazy" src="' + esc(img) + '" alt="" style="max-height:' + maxH + 'px">';
    } else {
      h += '<div style="height:' + Math.round(maxH * 0.8) + 'px"></div>';
    }
    if (isVideo) h += '<div class="play">' + IC.play + '</div>';
    return h + '</div>';
  }
  // ดูรูปแบบซูมได้: จีบนิ้ว · แตะสองครั้ง · ลากดูส่วนอื่น · ล้อเมาส์ · ปัดลงเพื่อปิด
  function zoomable(box, img) {
    var s = 1, tx = 0, ty = 0, pts = {}, start = null, lastTap = 0, dragY = 0, MAX = 5;
    img.style.touchAction = "none"; box.style.touchAction = "none";
    function bounds() {
      var w = img.offsetWidth * s, h = img.offsetHeight * s, W = box.clientWidth, H = box.clientHeight;
      var mx = Math.max(0, (w - W) / 2), my = Math.max(0, (h - H) / 2);
      tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
    }
    function apply(anim) {
      img.style.transition = anim ? "transform .24s ease-out" : "none";
      img.style.transform = "translate(" + tx + "px," + (ty + dragY) + "px) scale(" + s + ")";
      box.style.background = "rgba(0,0,0," + Math.max(0.2, 1 - Math.abs(dragY) / (box.clientHeight * 0.6)) + ")";
    }
    // ซูมรอบจุด (cx, cy) ในพิกัดจอ
    function zoomAt(ns, cx, cy) {
      ns = Math.max(1, Math.min(MAX, ns));
      var r = box.getBoundingClientRect(), ox = cx - r.left - r.width / 2, oy = cy - r.top - r.height / 2;
      tx = ox - (ox - tx) * ns / s; ty = oy - (oy - ty) * ns / s; s = ns;
      if (s === 1) { tx = 0; ty = 0; }
      bounds();
    }
    function list() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    box.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".close")) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { box.setPointerCapture(e.pointerId); } catch (er) {}
      var L = list();
      if (L.length === 2) start = { d: Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y), s: s, cx: (L[0].x + L[1].x) / 2, cy: (L[0].y + L[1].y) / 2, tx: tx, ty: ty };
      else if (L.length === 1) {
        var now = Date.now();
        if (now - lastTap < 300) { zoomAt(s > 1.05 ? 1 : 2.6, e.clientX, e.clientY); apply(true); lastTap = 0; start = null; return; }
        lastTap = now;
        start = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, one: true };
      }
    });
    box.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId] || !start) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var L = list();
      if (L.length >= 2 && start.d) {
        var d = Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y), cx = (L[0].x + L[1].x) / 2, cy = (L[0].y + L[1].y) / 2;
        s = start.s; tx = start.tx + (cx - start.cx); ty = start.ty + (cy - start.cy);
        zoomAt(start.s * d / start.d, cx, cy); apply(false);
      } else if (L.length === 1 && start.one) {
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 8) lastTap = 0;
        if (s > 1.01) { tx = start.tx + dx; ty = start.ty + dy; bounds(); }
        else dragY = dy > 0 ? dy : dy * 0.4;
        apply(false);
      }
    });
    function up(e) {
      delete pts[e.pointerId];
      var L = list();
      if (L.length === 1) { start = { x: L[0].x, y: L[0].y, tx: tx, ty: ty, one: true }; return; }
      if (L.length) return;
      start = null;
      if (dragY > box.clientHeight * 0.18) { box.style.transition = "opacity .18s"; box.style.opacity = "0"; dragY = box.clientHeight; apply(true); setTimeout(function () { box.remove(); }, 180); return; }
      if (dragY) { dragY = 0; apply(true); }
    }
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("wheel", function (e) { e.preventDefault(); zoomAt(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); apply(false); }, { passive: false });
    window.addEventListener("resize", function () { bounds(); apply(false); });
  }
  function openViewer(p) {
    var v = document.createElement("div");
    v.className = "viewer";
    v.innerHTML = (p.media_type === "video"
      ? '<video src="' + esc(p.media_url) + '" controls autoplay playsinline preload="auto"' + (p.thumb_url ? ' poster="' + esc(p.thumb_url) + '"' : '') + '></video>' +
        '<div class="vmsg">กำลังโหลดวิดีโอ…</div>'
      : '<img src="' + esc(p.media_url) + '" alt="" draggable="false"><div class="zhint">จีบนิ้วหรือแตะสองครั้งเพื่อซูม · ปัดลงเพื่อปิด</div>') + '<button class="close" aria-label="ปิด">✕</button>';
    v.querySelector(".close").onclick = function () { v.remove(); };
    var zimg = v.querySelector("img");
    if (zimg) zoomable(v, zimg);
    var vid = v.querySelector("video"), msg = v.querySelector(".vmsg");
    if (vid) {
      var hide = function () { msg.style.display = "none"; };
      vid.addEventListener("playing", hide);
      vid.addEventListener("canplay", hide);
      vid.addEventListener("waiting", function () { msg.textContent = "กำลังโหลดวิดีโอ…"; msg.style.display = ""; });
      vid.addEventListener("progress", function () {
        try {
          if (vid.duration && vid.buffered.length) msg.textContent = "กำลังโหลดวิดีโอ " + Math.min(100, Math.round(vid.buffered.end(vid.buffered.length - 1) / vid.duration * 100)) + "%";
        } catch (e) {}
      });
      vid.addEventListener("error", function () {
        msg.innerHTML = 'เล่นวิดีโอไม่ได้ · <a href="' + esc(p.media_url) + '" target="_blank" rel="noopener" style="color:#fff;text-decoration:underline">เปิดไฟล์โดยตรง</a>';
        msg.style.display = ""; msg.style.pointerEvents = "auto";
      });
      var p0 = vid.play && vid.play();
      if (p0 && p0.catch) p0.catch(function () { msg.textContent = "แตะปุ่มเล่นเพื่อดูวิดีโอ"; });
    }
    document.body.appendChild(v);
  }
  function postById(id) { return S.posts.filter(function (p) { return String(p.id) === String(id); })[0]; }

  // ---------------- หน้าแรก ----------------
  var slideTimer = null, slidePause = 0;

  function renderHome() {
    var now = new Date(), today = dayStart(now), cfg = S.cfg;
    var off = dayOff(today), m = minsOf(now), cur = current(now), nx = nextClass(now);
    var tag, title, sub = "", when = "", target = null, prog = -1, leftTxt = "";
    if (cur && !cur.lunch) {
      tag = "กำลังเรียน · คาบ " + cur.label; title = cur.title; sub = info(cur);
      when = hm(cur.start) + "–" + hm(cur.end) + " น.";
      leftTxt = "เหลือ " + duration(cur.end - m);
      target = cur; prog = (m - cur.start) / (cur.end - cur.start);
    } else if (nx) {
      var b = nx.block, mins = Math.floor((nx.time - now) / 60000);
      tag = cur && cur.lunch ? "พักกลางวัน · คาบถัดไป"
        : sameDay(nx.date, today) ? "คาบถัดไป"
        : off && off !== "วันหยุดสุดสัปดาห์" ? "วันนี้หยุด · " + off
        : off ? "วันหยุดสุดสัปดาห์ · เรียนครั้งถัดไป" : "เลิกเรียนแล้ว · เรียนครั้งถัดไป";
      title = b.title; sub = info(b);
      when = sameDay(nx.date, today) ? "เริ่ม " + hm(b.start) + " · อีก " + duration(mins)
        : sameDay(nx.date, addDays(today, 1)) ? "พรุ่งนี้ " + hm(b.start) + " น."
        : DAY_FULL[dow(nx.date)] + " " + dShort(nx.date) + " · " + hm(b.start) + " น.";
      target = b;
    } else {
      tag = "ปิดภาคเรียน"; title = "ยังไม่มีตารางเรียนเทอมถัดไป"; sub = "รอแอดมินอัปเดตวันเปิดเทอม";
    }

    // ตารางสอบวันนี้มาก่อนตารางเรียน
    var exNow = examsOn(today).filter(function (x) { return m < x.end; })[0];
    if (exNow && (!cur || cur.lunch || m >= exNow.start || exNow.start <= cur.end)) {
      var ong = m >= exNow.start;
      tag = ong ? "📝 กำลังสอบ" : "📝 สอบถัดไป"; title = exNow.title;
      sub = [exNow.room ? "ห้องสอบ " + exNow.room : "", exNow.note].filter(Boolean).join(" · ");
      when = ong ? hm(exNow.start) + "–" + hm(exNow.end) + " น." : "เริ่ม " + hm(exNow.start) + " · อีก " + duration(exNow.start - m);
      prog = ong ? (m - exNow.start) / (exNow.end - exNow.start) : -1;
      leftTxt = ong ? "เหลือ " + duration(exNow.end - m) : "";
      target = null;
    }

    // ตารางอ่านหนังสือของเรา (ตอนไม่มีเรียนและไม่มีสอบ)
    var stNow = null;
    if ((!cur || cur.lunch) && !(exNow && m >= exNow.start)) {
      stNow = studyOn(today).filter(function (x) { return m >= x.start && m < x.end; })[0] || null;
      if (stNow) {
        tag = "📖 กำลังอ่านหนังสือ"; title = stNow.title; sub = stNow.note || "";
        when = hm(stNow.start) + "–" + hm(stNow.end) + " น.";
        prog = (m - stNow.start) / (stNow.end - stNow.start); leftTxt = "เหลือ " + duration(stNow.end - m); target = null;
      }
    }

    var newest = S.posts.reduce(function (a, p) { return Math.max(a, p.id); }, 0);
    var unread = newest > lastSeen();
    var h = '<div class="row top"><div class="grow"><div class="title">ตารางเรียน</div>' +
      '<div class="muted small subtitle">' + esc(cfg.level + " · ห้อง " + cfg.room + " · ภาคเรียนที่ " + cfg.term + "/" + cfg.year) + '</div></div>' +
      '<button class="icon-btn" data-go="#study" aria-label="ตารางอ่านหนังสือ">' + IC.book + '</button>' +
      '<button class="icon-btn" data-go="#feed" aria-label="กิจกรรม">' + IC.feed + (unread ? '<span class="dot"></span>' : '') + '</button>' +
      '<button class="icon-btn" data-go="#settings" aria-label="ตั้งค่า">' + IC.gear + '</button></div>';

    // น้องติ๊ก: ท่าทางและคำพูดตามช่วงเวลา
    var tb = off ? [] : blocksOn(today).filter(function (x) { return !x.lunch; });
    function nextTxt() {
      if (!nx) return "";
      return sameDay(nx.date, today) ? nx.block.title + " · เริ่ม " + hm(nx.block.start)
        : sameDay(nx.date, addDays(today, 1)) ? "พรุ่งนี้ " + hm(nx.block.start) + " น. · " + nx.block.title
        : DAY_FULL[dow(nx.date)] + " " + dShort(nx.date) + " · " + hm(nx.block.start) + " น.";
    }
    var mood, say, saySub;
    if (off === "ปิดภาคเรียน") { mood = "sleep"; say = "ปิดเทอมแล้ว พักผ่อนให้เต็มที่นะ"; saySub = nx ? "เปิดเรียน " + dWithDay(nx.date) : "รอแอดมินอัปเดตวันเปิดเทอม"; }
    else if (off === "วันหยุดสุดสัปดาห์") { mood = "sleep"; say = "วันหยุดสุดสัปดาห์ พักผ่อนเยอะๆ นะ"; saySub = nextTxt(); }
    else if (off) { mood = "sleep"; say = "วันนี้หยุด · " + off; saySub = nextTxt(); }
    else if (cur && !cur.lunch) { mood = "study"; say = "ตั้งใจเรียนนะ!"; saySub = cur.title + " · " + hm(cur.start) + "–" + hm(cur.end) + " น."; }
    else if (cur) { mood = "eat"; say = "กินข้าวให้อร่อยนะ!"; saySub = nx && sameDay(nx.date, today) ? "อีก " + duration(Math.floor((nx.time - now) / 60000)) + " เข้าเรียน " + nx.block.title : ""; }
    else if (tb.length && m < tb[0].start) { mood = "morning"; say = "อรุณสวัสดิ์! วันนี้เรียน " + tb.length + " วิชา"; saySub = "คาบแรก " + tb[0].title + " · " + hm(tb[0].start); }
    else if (now.getHours() >= 21 || now.getHours() < 5) { mood = "sleep"; say = "ดึกแล้ว นอนหลับฝันดีนะ"; saySub = nextTxt(); }
    else if (nx && sameDay(nx.date, today)) { mood = "study"; say = "เตรียมตัวเข้าเรียนนะ"; saySub = nx.block.title + " · อีก " + duration(Math.floor((nx.time - now) / 60000)); }
    else { mood = "bye"; say = "เลิกเรียนแล้ว เดินทางปลอดภัยครับ"; saySub = "พรุ่งนี้เจอกันใหม่นะ"; }
    var evT = eventsOn(today), exTom = eventsOn(addDays(today, 1)).filter(function (e) { return e.type === "exam"; })[0];
    var lunchNow = cur && cur.lunch;
    evT.forEach(function (e) {
      if (e.type === "sport") { mood = "sport"; say = "วันนี้" + e.name + " สู้ๆ! 🏅"; }
      else if (e.type === "party" || e.type === "trip") { mood = "party"; say = "วันนี้" + e.name + " สนุกๆ นะ! 🎉"; }
      else if (e.type === "exam" && !lunchNow) { mood = "exam"; say = "วันนี้" + e.name + " ตั้งสติ ทำได้แน่นอน!"; }
    });
    if (exTom && !evT.length && (mood === "bye" || mood === "sleep" || mood === "morning")) { mood = "exam"; say = "พรุ่งนี้" + exTom.name + " อ่านหนังสือด้วยนะ 📚"; }
    if ((mood === "bye" || (mood === "sleep" && !off)) && nx && sameDay(nx.date, addDays(today, 1))) {
      var pl = prepList(nx.date);
      if (pl.length) saySub = "🎒 พรุ่งนี้เตรียม: " + pl.map(function (x) { return x.item; }).join(", ");
    }
    // วันสำคัญ: น้องติ๊กอวยพร (ตอนไม่ได้เรียน)
    var spDay = window.Festival ? window.Festival.special(today) : null;
    if (spDay && (mood === "morning" || mood === "bye" || (mood === "sleep" && now.getHours() >= 7 && now.getHours() <= 20))) {
      if (mood === "sleep") mood = "morning";
      if (!saySub) saySub = say;
      say = window.Festival.SPECIAL[spDay].greet;
    }
    var fg = window.Festival ? window.Festival.greetFor(today) : null;
    if (fg && (fg.kind === "newyear" || fg.kind === "cny") && (mood === "morning" || mood === "bye" || (mood === "sleep" && now.getHours() >= 7 && now.getHours() <= 20))) {
      if (mood === "sleep") mood = "morning";
      if (!saySub) saySub = say;
      say = fg.kind === "newyear" ? "สวัสดีปีใหม่ " + today.getFullYear() + "! 🎆" : "ซินเจียยู่อี่ ซินนี้ฮวดใช้! 🧧";
    }
    var nyEve = today.getMonth() === 11 && today.getDate() === 31;
    if (nyEve && (mood === "bye" || mood === "sleep" || mood === "morning")) { if (mood === "sleep") mood = "morning"; say = "คืนนี้ข้ามปีแล้ว! นับถอยหลังด้วยกันนะ 🎆"; }
    if (stNow) { mood = "study"; say = "อ่าน" + stNow.title + "อยู่ สู้ๆ นะ! 📖"; saySub = stNow.title + " · " + hm(stNow.start) + "–" + hm(stNow.end) + " น."; }
    var md = motdOn(today);
    if (md) { if (!saySub) saySub = say; say = "📣 " + md; }
    if (exNow) {
      mood = "exam";
      say = m >= exNow.start ? "ตั้งสติ ค่อยๆ ทำนะ ทำได้แน่นอน!" : "สอบ" + exNow.title + " สู้ๆ นะ! 📝";
      saySub = exNow.title + " · " + hm(exNow.start) + "–" + hm(exNow.end) + " น." + (exNow.room ? " · ห้องสอบ " + exNow.room : "");
    }
    if (Date.now() < tapUntil) say = tapPhrase;
    var heroPrep = target ? prepFor(target) : "";

    var spToday = off ? null : specialOn(today);
    var spPill = spToday ? '<span class="pill warn-pill">⏱ ' + esc(spToday.name) + ' · ' + spToday.label + '</span>' : '';
    var swToday = off ? null : swapOn(today);
    if (swToday) spPill = '<span class="pill warn-pill">🔄 เรียนตามตารางวัน' + DAY_FULL[swToday.day] + '</span>' + spPill;
    if (spDay) spPill += '<span class="pill">' + window.Festival.SPECIAL[spDay].pill + '</span>';
    var cdHtml = nyEve ? '<div class="nycd"><span class="grow">🎆 นับถอยหลังสู่ปีใหม่ ' + (today.getFullYear() + 1) + '</span><b id="nycd">' + nyLeft() + '</b></div>' : '';
    var who = { halloween: "👻 น้องติ๊กผีน้อย", christmas: "🎅 น้องติ๊กซานต้า", newyear: "🎉 น้องติ๊กปาร์ตี้ปีใหม่", cny: "🧧 น้องติ๊กชุดจีน" }[skinNow] || (spDay === "child" ? "🎈 น้องติ๊กวันเด็ก" : "น้องติ๊ก");
    getMascot().special = spDay;
    var heroMascot = store("tt_hero") === "mascot";
    var tDate = target ? (cur && !cur.lunch ? today : nx ? nx.date : today) : null;
    var tStr = tDate ? tDate.getFullYear() + "-" + pad(tDate.getMonth() + 1) + "-" + pad(tDate.getDate()) : "";
    var progHtml = prog >= 0 ? '<div class="prog"><div class="bar"><i style="width:' + Math.max(2, Math.min(100, prog * 100)) + '%"></i></div>' +
      (leftTxt ? '<span class="left">' + esc(leftTxt) + '</span>' : '') + '</div>' : '';
    if (heroMascot) {
      getMascot().setMood(mood);
      h += '<div class="hero" id="hero"><div class="row"><div class="grow soft small">' + DAY_FULL[dow(today)] + " " + dLong(today) + '</div></div>' +
        '<div class="tik"><div id="mascot-slot" class="mascot-slot"></div>' +
        '<div class="grow"><span class="pill tik-name">' + who + '</span>' +
        '<div class="bubble">' + esc(say) + '</div></div></div>' +
        (saySub ? '<div class="tik-info">' + esc(saySub) + '</div>' : '') +
        (spPill ? '<div class="pills">' + spPill + '</div>' : '') + progHtml + cdHtml +
        '<div class="hint">แตะเพื่อเล่นกับน้องติ๊ก · กดค้างเพื่อกลับไปดูวิชา</div></div>';
    } else {
      h += '<div class="hero" id="hero"' + (target ? ' data-go="#d/' + target.day + '/' + target.from + '/' + tStr + '"' : '') + '>' +
        '<div class="row"><div class="grow soft small">' + DAY_FULL[dow(today)] + " " + dLong(today) + '</div>' +
        (target ? '<span style="width:10px;height:10px;border-radius:50%;background:' + color(target.code) + '"></span>' : '') + '</div>' +
        '<div class="pills"><span class="pill">' + esc(tag) + '</span>' + spPill + '</div><h2 class="clamp2">' + esc(title) + '</h2>' +
        (sub ? '<div class="soft">' + esc(sub) + '</div>' : '') +
        (when ? '<div class="when">' + esc(when) + '</div>' : '') +
        (heroPrep ? '<div class="hero-prep">🎒 ' + esc(heroPrep) + '</div>' : '') + progHtml + cdHtml +
        (store("tt_hint") ? '' : '<div class="hint">กดค้างเพื่อดูน้องติ๊ก ✨</div>') + '</div>';
    }

    h += statusHtml();
    var lastSync = +(store("tt_sync") || 0);
    if (lastSync && Date.now() - lastSync > 3 * 86400000) {
      h += '<div class="status warn" style="margin-top:10px">⚠ ไม่ได้อัปเดตข้อมูลมา ' + Math.floor((Date.now() - lastSync) / 86400000) + ' วัน · ตรวจสอบอินเทอร์เน็ต แล้วเปิดแอปใหม่</div>';
    }
    var cds = [];
    if (cds.length) {
      h += '<div class="b" style="font-size:18px;margin:18px 4px 10px">นับถอยหลัง</div><div class="cd-row">' + cds.map(function (e) {
        var days = Math.round((dayStart(e.date) - today) / 86400000);
        return '<div class="cd"><div class="row" style="gap:6px"><span>' + (EV_ICON[e.type] || "📌") + '</span>' +
          (days === 0 ? '<span class="cd-n" style="font-size:22px">วันนี้!</span>' : '<span class="cd-n">' + days + '</span><span class="small muted">วัน</span>') +
          '</div><div class="b small ellipsis" style="max-width:150px">' + esc(e.name) + '</div><div class="muted" style="font-size:11px">' + dWithDay(e.date) + '</div></div>';
      }).join("") + '</div>';
    }

    // สไลด์กิจกรรม
    var posts = S.posts.slice(0, 10), exSlide = examSlideHtml();
    if (posts.length || exSlide) {
      h += '<div class="row" style="margin:18px 4px 10px"><div class="b" style="font-size:18px">ประกาศ · กิจกรรม</div>' +
        (unread ? '<span class="pill red-pill">ใหม่</span>' : '') + '<div class="grow"></div>' +
        '<button class="b" style="color:var(--accent)" data-go="#feed">ดูทั้งหมด ›</button></div>';
      h += '<div class="slider" id="slider">' + exSlide + posts.map(function (p) {
        var t = postTime(p);
        var meta = (t ? relative(t) + " · " + hm(minsOf(t)) + " น." : "") + (p.media_type === "video" ? "  ·  แตะเพื่อเล่นวิดีโอ" : "");
        return '<div class="slide" data-post="' + p.id + '">' +
          (p.media_url ? mediaHtml(p, 190) : '<div class="textpost" data-go="#feed">' + esc(p.body) + '</div>') +
          '<div class="cap" data-go="#feed">' + (p.media_url && p.body ? '<div class="b clamp2">' + esc(p.body) + '</div>' : '') +
          '<div class="small muted ellipsis">' + esc(meta) + '</div></div></div>';
      }).join("") + '</div>';
      var nSl = posts.length + (exSlide ? 1 : 0);
      if (nSl > 1) h += '<div class="dots" id="dots">' + new Array(nSl).join(",").split(",").map(function (_, i) { return '<i class="' + (i === 0 ? "on" : "") + '"></i>'; }).join("") + '</div>';
    }

    // แถบวัน
    var dates = weekDates();
    h += '<div class="chips">' + dates.map(function (d, i) {
      var k = i + 1, o = dayOff(d), red = !o && specialOn(d), sw = !o && swapOn(d), ex = examsOn(d).length > 0;
      return '<button class="chip' + (k === S.day ? " sel" : "") + (sameDay(d, today) ? " today" : "") + '" data-day="' + k + '">' +
        '<div class="d">' + DAY_SHORT[k] + '</div><div class="n' + (ex ? " red" : o ? " off" : (red || sw) ? " red" : "") + '">' + (ex ? "📝 สอบ" : o ? "หยุด" : sw ? "ตาราง " + DAY_SHORT[sw.day] : red ? "ลดเวลา" : d.getDate()) + '</div></button>';
    }).join("") + '</div>';
    h += '<div id="list">' + listHtml() + '</div>';

    var keep = document.getElementById("slider");
    var keepLeft = keep ? keep.scrollLeft : 0;
    app.innerHTML = h;
    var sl = document.getElementById("slider");
    if (sl) sl.scrollLeft = keepLeft;
    var slot = document.getElementById("mascot-slot");
    if (slot) slot.appendChild(getMascot().canvas);
    bindSlider();
    bindHero();
    startNyTimer(nyEve);
  }

  // ---------------- 31 ธ.ค.: นับถอยหลังทุกวินาที + คำอวยพรเต็มจอ ----------------
  function nyLeft() {
    var n = new Date(), mid = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
    var s = Math.max(0, Math.floor((mid - n) / 1000));
    return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }
  var nyTimer = null;
  function startNyTimer(on) {
    clearInterval(nyTimer); nyTimer = null;
    if (!on) return;
    nyTimer = setInterval(function () {
      var el = document.getElementById("nycd"), n = new Date();
      if (n.getMonth() !== 11 || n.getDate() !== 31) {
        clearInterval(nyTimer); nyTimer = null;
        applySkin(effSkin().v);
        showGreetIfNew(true);
        if (!location.hash || location.hash === "#") renderHome();
        return;
      }
      if (el) el.textContent = nyLeft();
    }, 1000);
  }
  function showGreetIfNew(force) {
    if (!window.Festival || !window.FestFX) return;
    var g = window.Festival.greetFor(new Date());
    if (!g) return;
    var done = (store("tt_greeted") || "").split(",").filter(Boolean);
    if (done.indexOf(g.key) >= 0 && !force) return;
    if (done.indexOf(g.key) < 0) store("tt_greeted", done.slice(-20).concat([g.key]).join(","));
    window.FestFX.showGreet(g);
  }

  // ---------------- น้องติ๊ก + กดค้าง ----------------
  var mascotObj = null;
  var tapPhrase = "", tapUntil = 0;
  var SPOOKY = ["Trick or Treat! 🎃", "ขอขนมหน่อยน้า~ 🍬", "บู้ววว~ ตกใจไหม 👻", "ไม่ให้ขนม หลอกนะ! 😈", "ชุดผีน่ารักไหม? 👻", "ถังขนมยังไม่เต็มเลย 🍭", "แฮปปี้ฮาโลวีน! 🦇", "ผีน้อยตั้งใจเรียนนะ 📚"];
  var XMAS = ["Merry Christmas! 🎄", "ปั้นตุ๊กตาหิมะกัน ⛄", "ระวังลูกหิมะ! ❄️", "โฮ่ โฮ่ โฮ่ 🎅", "ขอของขวัญได้ไหม 🎁", "หนาวจัง~ 🧣", "ตั้งใจเรียนนะ เดี๋ยวซานต้ามา!", "Happy New Year 2027! ✨"];
  var NY = ["สวัสดีปีใหม่ 2027! 🎆", "ปู้นๆ~ 🎉", "ปีใหม่นี้ตั้งใจเรียนนะ 📚", "ขอให้ได้เกรด 4 ทุกวิชา! ✨", "นับถอยหลังกัน 3…2…1… 🥳", "ดูพลุสวยมั้ย 🎇", "ปีนี้ขอให้แข็งแรงนะ 💪", "แว่นดาวเท่มั้ย 😎"];
  var CNYP = ["ซินเจียยู่อี่ ซินนี้ฮวดใช้! 🧧", "เฮง เฮง รวย รวย 💰", "ขออั่งเปาหน่อยน้า~ 🧧", "กงสี่ฟาไฉ่! 🏮", "ตุ้งแช่ ตุ้งแช่ 🦁", "ขอให้เรียนเก่ง เฮงๆ ตลอดปี ✨", "ส้มมงคลมาแล้ว 🍊", "ปีมะแมนี้ต้องปัง! 🐐"];
  var PHRASES = ["สู้ๆ นะ! 💪", "เก่งมากเลย!", "อย่าลืมดื่มน้ำนะ 💧", "ง่วงจัง~ 😪", "ติ๊กๆ ต็อกๆ ⏰", "วันนี้ก็สู้ต่อไป!", "ยิ้มหน่อย 😊", "เดี๋ยวเตือนให้เองนะ!", "จั๊กจี้! 🤭"];
  function getMascot() {
    if (!mascotObj) {
      mascotObj = window.Mascot ? new window.Mascot() : { canvas: document.createElement("div"), setMood: function () {}, jump: function () {}, throwNow: function () {} };
      // ลูกหิมะลอยออกจากมือน้องติ๊กไปแตกบนจอ
      mascotObj.onThrow = function () {
        var cv = mascotObj.canvas;
        if (!cv.isConnected) return;
        var r = cv.getBoundingClientRect();
        if (skinNow === "christmas" && window.SnowFX) window.SnowFX.splat(r.left + r.width * 0.75, r.top + r.height * 0.45);
        else if (skinNow === "newyear" && window.FestFX) window.FestFX.launch(r.left + r.width * 0.8, r.top + r.height * 0.35);
        else if (skinNow === "cny" && window.FestFX) window.FestFX.angpao(r.left + r.width * 0.8, r.top + r.height * 0.35);
      };
    }
    return mascotObj;
  }
  var suppressClick = false;
  function bindHero() {
    var el = document.getElementById("hero");
    if (!el) return;
    var timer = null, sx = 0, sy = 0;
    function cancel() {
      clearTimeout(timer); timer = null;
      el.classList.remove("pressing");
    }
    el.addEventListener("pointerdown", function (e) {
      sx = e.clientX; sy = e.clientY;
      el.classList.add("pressing");
      clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        suppressClick = true;
        el.classList.remove("pressing");
        toggleHero(el);
      }, 520);
    });
    el.addEventListener("pointermove", function (e) {
      if (timer && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) cancel();
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { el.addEventListener(ev, cancel); });
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    if (store("tt_hero") === "mascot") {
      el.addEventListener("click", function () {
        if (suppressClick) return;
        getMascot().jump();
        var sk = skinNow, spd = window.Festival ? window.Festival.special(new Date()) : null;
        if ((sk === "christmas" || sk === "newyear" || sk === "cny") && getMascot().throwNow) getMascot().throwNow();
        var opts = (sk === "halloween" ? SPOOKY : sk === "christmas" ? XMAS : sk === "newyear" ? NY : sk === "cny" ? CNYP : spd ? window.Festival.SPECIAL[spd].phrases : PHRASES).filter(function (p) { return p !== tapPhrase; });
        tapPhrase = opts[Math.floor(Math.random() * opts.length)];
        tapUntil = Date.now() + 2600;
        renderHome();
        setTimeout(function () { if (!location.hash || location.hash === "#") renderHome(); }, 2700);
      });
    }
  }
  function toggleHero(el) {
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
    store("tt_hint", "1");
    el.classList.add("swap-out");
    setTimeout(function () {
      store("tt_hero", store("tt_hero") === "mascot" ? "subject" : "mascot");
      renderHome();
      var n = document.getElementById("hero");
      if (n) n.classList.add("swap-in");
      var cv = document.querySelector("#mascot-slot canvas");
      if (cv) cv.classList.add("pop");
    }, 240);
  }

  function statusHtml() {
    var p = pushState();
    var text, warn = false;
    if (p === "on") text = "แจ้งเตือนเปิดอยู่ · ก่อนเรียน " + S.prefs.lead + " นาที" + (S.prefs.atStart ? " และตอนเริ่มคาบ" : "");
    else if (p === "install") { text = "เพิ่มแอปไปที่หน้าจอโฮมก่อน จึงจะเปิดการแจ้งเตือนได้"; warn = true; }
    else if (p === "unsupported") text = "เครื่องนี้ยังไม่รองรับการแจ้งเตือน (ต้องเป็น iOS 16.4 ขึ้นไป)";
    else { text = "ยังไม่ได้เปิดการแจ้งเตือน"; warn = true; }
    return '<div class="status' + (warn ? " warn" : "") + '" data-go="#settings"><span class="sdot"></span><span class="grow">' + esc(text) + '</span>' +
      (S.offline ? '<span class="off-tag">ออฟไลน์</span>' : '') + '<span class="chev" aria-hidden="true">›</span></div>';
  }

  function listHtml() {
    var date = weekDates()[S.day - 1], now = new Date(), isToday = sameDay(date, now), m = minsOf(now);
    var off = dayOff(date), list = blocksOn(date), sp = off ? null : specialOn(date);
    var h = '<div class="row list-head"><div class="grow b" style="font-size:18px">' + DAY_FULL[S.day] + " " + dShort(date) + '</div>';
    if (list.length) h += '<div class="small muted">' + list.filter(function (b) { return !b.lunch; }).length + " วิชา · " + hm(list[0].start) + "–" + hm(list[list.length - 1].end) + '</div>';
    h += '</div>';
    var exs = examsOn(date);
    if (exs.length) h += '<div class="banner examb"><div class="b">📝 ตารางสอบวัน' + DAY_FULL[dow(date)] + '</div>' + exs.map(function (x) {
      var meta = [x.code, x.room ? "ห้องสอบ " + x.room : "", x.note].filter(Boolean).join(" · ");
      return '<div class="ex-row"><div class="time"><div class="s">' + hm(x.start) + '</div><div class="e">' + hm(x.end) + '</div></div>' +
        '<div class="grow"><div class="b">' + esc(x.title) + '</div>' + (meta ? '<div class="small muted">' + esc(meta) + '</div>' : '') + '</div></div>';
    }).join("") + '</div>';
    if (off) h += '<div class="banner"><div class="b">วันหยุด · ' + esc(off) + '</div><div class="small muted">วันนี้จะไม่มีการแจ้งเตือน</div></div>';
    var swp = off ? null : swapOn(date);
    if (swp) h += '<div class="banner warnb"><div class="b">🔄 วัน' + DAY_FULL[dow(date)] + 'นี้เรียนตามตารางวัน' + DAY_FULL[swp.day] + '</div>' +
      '<div class="small muted">' + (swp.note ? esc(swp.note) + ' · ' : '') + 'การแจ้งเตือนเปลี่ยนตามให้แล้ว</div></div>';
    if (sp && list.length) h += '<div class="banner warnb"><div class="b">⏱ ' + esc(sp.name) + ' · ' + sp.label + '</div>' +
      '<div class="small muted">เวลาเรียนวันนี้ไม่เหมือนปกติ เลิกเรียน ' + hm(list[list.length - 1].end) + ' น. · การแจ้งเตือนใช้เวลาใหม่ให้แล้ว</div></div>';
    var ds = date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
    var pt = off ? [] : prepList(date);
    if (pt.length) h += '<div class="banner prepb"><div class="b">🎒 ของที่ต้องเตรียม</div><div class="small muted">' +
      pt.map(function (x) { return "• " + esc(x.title) + ": " + esc(x.item); }).join("<br>") + '</div></div>';
    if (!list.length) h += '<div class="center muted" style="padding:24px">ไม่มีคาบเรียนในวันนี้</div>';
    list.forEach(function (b) {
      var st = !isToday || off ? 0 : m >= b.end ? -1 : m >= b.start ? 1 : 0;
      var dim = st === -1 || off;
      if (b.lunch) {
        h += '<div class="lunch"' + (dim ? ' style="opacity:.5"' : '') + '><div class="time"><div class="s">' + hm(b.start) + '</div><div class="e">' + hm(b.end) + '</div></div>' +
          '<div style="margin-left:16px">' + esc(b.name || "พักกลางวัน") + '</div></div>';
        return;
      }
      var line2 = [b.code, "คาบ " + b.label].concat(b.room ? ["ห้อง " + b.room] : []).filter(Boolean).join(" · ");
      var note = store(noteKey(b));
      h += '<button class="cls' + (st === 1 ? " now" : "") + (dim ? " past" : "") + '" data-go="#d/' + b.day + '/' + b.from + '/' + ds + '">' +
        '<div class="time"><div class="s">' + hm(b.start) + '</div><div class="e">' + hm(b.end) + '</div></div>' +
        '<div class="vbar" style="background:' + color(b.code) + '"></div>' +
        '<div class="grow"><div class="b clamp2 cls-title">' + esc(b.title) + '</div>' +
        '<div class="small muted meta">' + esc(line2) + '</div>' +
        (b.teacher ? '<div class="small muted ellipsis">' + esc(b.teacher) + '</div>' : '') +
        (prepFor(b) ? '<div class="small b ellipsis" style="color:var(--accent)">🎒 ' + esc(prepFor(b)) + '</div>' : '') + '</div>' +
        (st === 1 ? '<span class="pill accent-pill">ตอนนี้</span>' : note ? '<span class="pill soft-pill">โน้ต</span>' : '') + '</button>';
    });
    if (list.length) h += '<div class="center small muted" style="margin-top:6px">เลิกเรียน ' + hm(list[list.length - 1].end) + ' น. · แตะวิชาเพื่อดูรายละเอียด</div>';
    return h;
  }

  function bindSlider() {
    var sl = document.getElementById("slider");
    clearInterval(slideTimer);
    if (!sl) return;
    var dots = document.getElementById("dots");
    function idx() { return Math.round(sl.scrollLeft / (sl.clientWidth + 12)); }
    sl.addEventListener("scroll", function () {
      if (!dots) return;
      var i = idx();
      Array.prototype.forEach.call(dots.children, function (d, k) { d.className = k === i ? "on" : ""; });
    }, { passive: true });
    ["touchstart", "pointerdown", "wheel"].forEach(function (ev) {
      sl.addEventListener(ev, function () { slidePause = Date.now() + 5000; }, { passive: true });
    });
    var n = sl.children.length;
    if (n < 2) return;
    slideTimer = setInterval(function () {
      if (Date.now() < slidePause || document.hidden) return;
      var i = (idx() + 1) % n;
      sl.scrollTo({ left: i * (sl.clientWidth + 12), behavior: "smooth" });
    }, 5000);
  }

  // ---------------- รายละเอียดวิชา ----------------
  function renderDetail(day, from, dateStr) {
    var b = blocks(day).filter(function (x) { return x.from === from; })[0];
    if (!b) { location.hash = ""; return; }
    var onDate = parseDate(dateStr), sp = onDate ? specialOn(onDate) : null;
    var shown = sp ? (blocksOn(onDate).filter(function (x) { return x.from === from; })[0] || b) : b;
    var col = color(b.code);
    var all = [];
    for (var d = 1; d <= 5; d++) blocks(d).forEach(function (x) {
      if (!x.lunch && (b.code ? x.code === b.code : x.name === b.name)) all.push(x);
    });
    var h = '<div class="row sub-top"><button class="icon-btn" data-back>' + IC.back + '</button><div class="t" style="margin-left:4px">รายละเอียดวิชา</div></div>';
    h += '<div class="subject-head" style="background:linear-gradient(135deg,' + col + ',' + col + 'aa)">' +
      (b.code ? '<span class="pill">' + esc(b.code) + '</span>' : '') + '<h2>' + esc(b.title) + '</h2>' +
      (b.teacher ? '<div style="opacity:.9;margin-top:4px">' + esc(b.teacher) + '</div>' : '') + '</div>';
    h += '<div class="tiles"><div class="tile"><div class="small muted">วัน</div><div class="v">' + DAY_FULL[b.day] + '</div></div>' +
      '<div class="tile"><div class="small muted">เวลา</div><div class="v">' + hm(shown.start) + "–" + hm(shown.end) + '</div></div>' +
      '<div class="tile"><div class="small muted">ห้องเรียน</div><div class="v">' + esc(b.room || "-") + '</div></div>' +
      '<div class="tile"><div class="small muted">คาบที่</div><div class="v">' + b.label + '</div></div></div>';
    if (sp) h += '<div class="banner warnb" style="margin-top:10px"><div class="b">⏱ ' + esc(sp.name) + ' · ' + dWithDay(onDate) + '</div>' +
      '<div class="small muted">วันนั้นเรียน ' + hm(shown.start) + '–' + hm(shown.end) + ' (ปกติ ' + hm(b.start) + '–' + hm(b.end) + ') · ' + sp.label + '</div></div>';
    if (prepFor(b)) h += '<div class="banner prepb" style="margin-top:10px"><div class="b">🎒 ต้องเตรียม</div><div class="small muted">' + esc(prepFor(b)) + '</div></div>';
    h += '<div class="section">เรียนวิชานี้ในสัปดาห์</div><div class="card">' + all.map(function (x) {
      var me = x.day === b.day && x.from === b.from;
      return '<div class="lrow"><div class="grow' + (me ? " b" : "") + '">' + DAY_FULL[x.day] + '</div>' +
        '<div class="' + (me ? "b" : "muted") + '" style="' + (me ? "color:var(--accent)" : "") + '">' + hm(x.start) + "–" + hm(x.end) + (x.room ? "  ·  " + esc(x.room) : "") + '</div></div>';
    }).join("") + '</div>';
    h += '<div class="section">โน้ต / การบ้าน (เห็นแค่ในเครื่องนี้)</div>' +
      '<textarea id="note" placeholder="เช่น ส่งการบ้านหน้า 24, เอาสมุดมาด้วย">' + esc(store(noteKey(b)) || "") + '</textarea>' +
      '<div class="small muted" style="margin:8px 4px 0">บันทึกอัตโนมัติ</div>';
    app.innerHTML = '<div class="fade">' + h + '</div>';
    document.getElementById("note").addEventListener("input", function (e) { store(noteKey(b), e.target.value); });
  }

  // ---------------- ปฏิกิริยา ----------------
  var EMOJIS = ["❤️", "😂", "👍", "😮", "🎉"];
  var adj = {};
  function myReacts() { try { return JSON.parse(store("tt_myreacts") || "{}"); } catch (e) { return {}; } }
  function reactsHtml(pid) {
    var mine = myReacts();
    return EMOJIS.map(function (e) {
      var k = pid + "|" + e;
      var n = 0;
      S.reacts.forEach(function (r) { if (String(r.post_id) === String(pid) && r.emoji === e) n = r.n; });
      n = Math.max(0, n + (adj[k] || 0));
      return '<button class="re' + (mine[k] ? " on" : "") + '" data-react="' + pid + '" data-emoji="' + e + '">' + e + (n ? " " + n : "") + '</button>';
    }).join("");
  }
  function toggleReact(pid, e) {
    var k = pid + "|" + e, mine = myReacts(), on = !mine[k];
    if (on) mine[k] = 1; else delete mine[k];
    store("tt_myreacts", JSON.stringify(mine));
    adj[k] = (adj[k] || 0) + (on ? 1 : -1);
    function redraw() {
      var box = document.querySelector('[data-reacts="' + pid + '"]');
      if (box) box.innerHTML = reactsHtml(pid);
    }
    redraw();
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (x) {} }
    api("/rest/v1/rpc/toggle_reaction", { method: "POST", body: JSON.stringify({ p_post: +pid, p_device: deviceId(), p_emoji: e }) })
      .then(function (serverOn) {
        var m = myReacts();
        if (serverOn) m[k] = 1; else delete m[k];
        store("tt_myreacts", JSON.stringify(m));
        return api("/rest/v1/post_reaction_counts?select=*");
      })
      .then(function (rows) { S.reacts = rows || []; store("tt_reacts", JSON.stringify(S.reacts)); delete adj[k]; redraw(); })
      .catch(function () {
        var m = myReacts();
        if (on) delete m[k]; else m[k] = 1;
        store("tt_myreacts", JSON.stringify(m));
        adj[k] = (adj[k] || 0) + (on ? -1 : 1);
        redraw();
        toast("กดไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต");
      });
  }

  // ---------------- หน้ากิจกรรม ----------------
  function renderFeed() {
    var newest = S.posts.reduce(function (a, p) { return Math.max(a, p.id); }, 0);
    if (newest > lastSeen()) store("tt_seen", String(newest));
    var h = '<div class="row sub-top"><button class="icon-btn" data-back>' + IC.back + '</button><div class="t" style="margin-left:4px">กิจกรรม</div></div>';
    if (S.offline) h += '<div class="center small muted" style="margin-bottom:8px">ออฟไลน์ · แสดงข้อมูลที่โหลดไว้ล่าสุด</div>';
    h += examPinHtml();
    if (!S.posts.length) h += '<div class="center muted" style="padding:40px 0">ยังไม่มีกิจกรรม</div>';
    var last = "";
    S.posts.forEach(function (p) {
      var t = postTime(p);
      var key = t ? dayStart(t).toDateString() : "";
      if (t && key !== last) { h += '<div class="section">' + relative(t) + '</div>'; last = key; }
      h += '<div class="card post"><div class="head small muted">' + (t ? hm(minsOf(t)) + " น." : "") + '</div>' +
        (p.body ? '<div class="body">' + esc(p.body) + '</div>' : '<div style="height:8px"></div>') +
        (p.media_url ? '<div data-post="' + p.id + '">' + mediaHtml(p, 260) + '</div>' : '') +
        '<div class="reacts" data-reacts="' + p.id + '">' + reactsHtml(p.id) + '</div></div>';
    });
    app.innerHTML = '<div class="fade">' + h + '</div>';
  }

  // ================= ตารางสอบรวม (ดูได้ทุกห้อง) =================
  function clsName(c) { return "ม." + c; }
  function dWeekShort(d) { return DAY_SHORT[dow(d)] + ". " + dShort(d); }
  function examPinHtml() {
    var t = S.cfg.examTable;
    if (!t || !t.show || !t.items.length) return "";
    var today = dayStart(new Date()), last = t.items[t.items.length - 1].date;
    if (last < today) return "";
    var dates = [], seen = {};
    t.items.forEach(function (x) { var k = x.date.toDateString(); if (!seen[k]) { seen[k] = 1; dates.push(x.date); } });
    var now = new Date(), m = minsOf(now), cls = myClass();
    var nx = tableFor(cls).filter(function (x) { return x.date > today || (sameDay(x.date, today) && x.end > m); })[0];
    var line = "";
    if (nx) {
      var ong = sameDay(nx.date, today) && m >= nx.start;
      line = (ong ? "กำลังสอบ" : "ถัดไป") + " (" + clsName(cls) + "): " + nx.title + " · " + (sameDay(nx.date, today) ? "วันนี้" : dWeekShort(nx.date)) +
        " " + hm(nx.start) + "–" + hm(nx.end) + " น." + (t.rooms[cls] ? " · ห้อง " + t.rooms[cls] : "");
    }
    return '<button class="exam-pin" data-go="#exams"><div class="small b">📌 ประกาศ</div>' +
      '<div class="ep-t">📝 ' + esc(t.title) + '</div>' +
      '<div class="small">' + dates.map(dWeekShort).join(" · ") + '</div>' +
      (line ? '<div class="ep-next small">' + esc(line) + '</div>' : '') +
      '<div class="small b" style="margin-top:10px">แตะเพื่อดูตารางสอบทุกห้อง ›</div></button>';
  }
  var exView = "";
  function groupsText(g) {
    var t = S.cfg.examTable;
    if (!t) return g.join(", ");
    if (g.length === t.classes.length) return "ทุกห้อง";
    var idx = g.map(function (c) { return t.classes.indexOf(c); }).filter(function (i) { return i >= 0; }).sort(function (a, b) { return a - b; });
    var parts = [], i = 0;
    while (i < idx.length) { var j = i; while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++; parts.push(j > i ? t.classes[idx[i]] + "–" + t.classes[idx[j]] : t.classes[idx[i]]); i = j + 1; }
    return "ม." + parts.join(", ");
  }
  function examActive() {
    var t = S.cfg.examTable;
    return !!(t && t.show && t.items.length && t.items[t.items.length - 1].date >= dayStart(new Date()));
  }
  function examSlideHtml() {
    if (!examActive()) return "";
    var t = S.cfg.examTable, dates = [], seen = {};
    t.items.forEach(function (x) { var k = x.date.toDateString(); if (!seen[k]) { seen[k] = 1; dates.push(x.date); } });
    var now = new Date(), today = dayStart(now), m = minsOf(now), cls = myClass();
    var nx = tableFor(cls).filter(function (x) { return x.date > today || (sameDay(x.date, today) && x.end > m); })[0];
    var line = nx ? ((sameDay(nx.date, today) && m >= nx.start) ? "กำลังสอบ: " : "ถัดไป: ") + nx.title + " · " + (sameDay(nx.date, today) ? "วันนี้" : dWeekShort(nx.date)) + " " + hm(nx.start) + " น." : "";
    return '<div class="slide exam-slide" data-go="#exams"><span class="pill es-pill">📌 ประกาศ · ใหม่</span>' +
      '<div class="es-t">📝 ' + esc(t.title) + '</div>' +
      '<div class="es-d">' + dates.map(function (d) { return DAY_FULL[dow(d)] + " " + dShort(d); }).join(" · ") + '</div>' +
      (line ? '<div class="es-n">' + esc(line) + '</div>' : '') +
      '<span class="es-btn">ดูตารางสอบ ›</span></div>';
  }
  var exDate = null;
  /** หน้าตารางสอบ (หน้าตาแบบหน้าตารางเรียน) */
  function renderExams() {
    var t = S.cfg.examTable;
    if (!t) {
      app.innerHTML = '<div class="fade"><div class="row sub-top"><button class="icon-btn" data-back>' + IC.back + '</button><div class="t" style="margin-left:4px">ตารางสอบ</div></div><div class="center muted" style="padding:40px 0">ยังไม่มีตารางสอบ</div></div>';
      return;
    }
    if (!exView || t.classes.indexOf(exView) < 0) exView = t.classes.indexOf(myClass()) >= 0 ? myClass() : t.classes[0];
    var mine = myClass(), list = tableFor(exView), now = new Date(), today = dayStart(now), m = minsOf(now);
    var room = t.rooms[exView] || "", seat = t.seats[exView] || "";
    var h = '<div class="row top"><button class="icon-btn" data-back aria-label="กลับ">' + IC.back + '</button><div class="grow" style="margin-left:12px"><div class="title">ตารางสอบ</div>' +
      '<div class="muted small subtitle">' + esc([clsName(exView), room ? "ห้องสอบ " + room : "", seat ? "เลขที่ " + seat : ""].filter(Boolean).join(" · ")) + '</div></div></div>' +
      '<div class="small muted" style="margin:-8px 4px 14px">' + esc(t.title) + '</div>';
    // การ์ดหลัก
    var cur = list.filter(function (x) { return sameDay(x.date, today) && m >= x.start && m < x.end; })[0];
    var nx = list.filter(function (x) { return x.date > today || (sameDay(x.date, today) && x.start > m); })[0];
    var x0 = cur || nx;
    h += '<div class="hero ex-hero"><div class="soft small">' + DAY_FULL[dow(today)] + " " + dLong(today) + '</div>';
    if (!x0) {
      h += '<div class="pills"><span class="pill">' + (list.length ? "สอบครบทุกวิชาแล้ว 🎉" : "ไม่มีวิชาสอบ") + '</span></div><h2 class="clamp2">' + (list.length ? "เก่งมาก! พักผ่อนได้เลย" : clsName(exView) + " ไม่มีสอบในตารางนี้") + '</h2>';
    } else {
      var wt = cur ? hm(x0.start) + "–" + hm(x0.end) + " น."
        : sameDay(x0.date, today) ? "วันนี้ " + hm(x0.start) + " น. · อีก " + duration(x0.start - m)
        : sameDay(x0.date, addDays(today, 1)) ? "พรุ่งนี้ " + hm(x0.start) + "–" + hm(x0.end) + " น."
        : DAY_FULL[dow(x0.date)] + " " + dShort(x0.date) + " · " + hm(x0.start) + " น.";
      h += '<div class="pills"><span class="pill">' + (cur ? "📝 กำลังสอบ" : "📝 สอบถัดไป") + '</span></div>' +
        '<h2 class="clamp2">' + esc(x0.title) + '</h2>' +
        '<div class="soft">' + esc([x0.code, (x0.end - x0.start) + " นาที", room ? "ห้องสอบ " + room : "", x0.note].filter(Boolean).join(" · ")) + '</div>' +
        '<div class="when">' + wt + '</div>';
      if (cur) {
        var pg = Math.max(0.02, Math.min(1, (m - cur.start) / (cur.end - cur.start)));
        h += '<div class="prog"><div class="bar"><i style="width:' + (pg * 100).toFixed(1) + '%"></i></div><span class="left">เหลือ ' + duration(cur.end - m) + '</span></div>';
      }
    }
    h += '</div>';
    // เลือกห้อง
    h += '<div class="row" style="margin:18px 4px 10px"><div class="b grow" style="font-size:18px">ห้อง</div>' +
      (exView === mine ? '<span class="pill soft-pill">🔔 แจ้งเตือนห้องนี้</span>' : '<button class="pill accent-pill" data-exmine="' + esc(exView) + '">🔔 ใช้ห้องนี้แจ้งเตือน</button>') + '</div>';
    h += '<div class="ex-chips" id="exchips">' + t.classes.map(function (c) {
      return '<button class="ex-chip' + (c === exView ? " on" : "") + '" data-excls="' + esc(c) + '">' + (c === mine ? "★ " : "") + clsName(c) + '</button>';
    }).join("") + '</div>';
    // แถบวันสอบ
    var dates = [], seen = {};
    t.items.forEach(function (x) { var k = x.date.toDateString(); if (!seen[k]) { seen[k] = 1; dates.push(x.date); } });
    if (!exDate || !dates.some(function (d) { return sameDay(d, exDate); })) exDate = dates.filter(function (d) { return d >= today; })[0] || dates[dates.length - 1];
    h += '<div class="chips" style="grid-template-columns:repeat(' + Math.min(5, Math.max(dates.length, 2)) + ',1fr)">' + dates.map(function (d) {
      var has = list.some(function (x) { return sameDay(x.date, d); });
      return '<button class="chip' + (sameDay(d, exDate) ? " sel" : "") + (sameDay(d, today) ? " today" : "") + '" data-exdate="' + isoDate(d) + '">' +
        '<div class="d">' + DAY_SHORT[dow(d)] + '</div><div class="n">' + d.getDate() + " " + MON_S[d.getMonth()] + (has ? "" : " · ไม่สอบ") + '</div></button>';
    }).join("") + '</div>';
    // รายการสอบ
    var dl = list.filter(function (x) { return sameDay(x.date, exDate); });
    h += '<div class="row" style="margin:14px 4px 10px"><div class="b grow" style="font-size:18px">' + DAY_FULL[dow(exDate)] + " " + dShort(exDate) + '</div>' +
      (dl.length ? '<span class="small muted">' + dl.length + " วิชา · " + hm(dl[0].start) + "–" + hm(Math.max.apply(null, dl.map(function (x) { return x.end; }))) + '</span>' : '') + '</div>';
    if (!dl.length) h += '<div class="center muted" style="padding:24px 0">' + clsName(exView) + ' ไม่มีสอบวันนี้</div>';
    var lunch = false;
    dl.forEach(function (x, i) {
      if (!lunch && i > 0 && x.start >= 12 * 60 && dl[i - 1].end <= 13 * 60) {
        lunch = true;
        h += '<div class="lunch"><div class="time"><div class="s">12:00</div><div class="e">13:00</div></div><div style="margin-left:16px">พักกลางวัน</div></div>';
      }
      var ong = sameDay(exDate, today) && m >= x.start && m < x.end;
      var done = exDate < today || (sameDay(exDate, today) && m >= x.end);
      h += '<div class="cls' + (ong ? " now" : "") + (done ? " past" : "") + '">' +
        '<div class="time"><div class="s">' + hm(x.start) + '</div><div class="e">' + hm(x.end) + '</div></div>' +
        '<div class="vbar" style="background:' + color(x.code) + '"></div>' +
        '<div class="grow"><div class="b clamp2 cls-title">' + esc(x.title) + '</div><div class="small muted meta">' + esc([x.code, (x.end - x.start) + " นาที", room ? "ห้องสอบ " + room : ""].filter(Boolean).join(" · ")) + '</div>' +
        (x.note ? '<div class="small b" style="color:var(--accent)">📝 ' + esc(x.note) + '</div>' : '') + '</div>' +
        (ong ? '<span class="pill accent-pill">กำลังสอบ</span>' : x === nx ? '<span class="pill soft-pill">ถัดไป</span>' : '') + '</div>';
    });
    if (dl.length) h += '<div class="center small muted" style="margin-top:6px">สอบเสร็จ ' + hm(Math.max.apply(null, dl.map(function (x) { return x.end; }))) + ' น. · ตรวจสอบกับประกาศของโรงเรียนอีกครั้ง</div>';
    app.innerHTML = '<div class="fade">' + h + '</div>';
    var chips = document.getElementById("exchips"), on = chips && chips.querySelector(".on");
    if (on) chips.scrollLeft = Math.max(0, on.offsetLeft - 40);
  }
  function setExamClass(c) {
    store("tt_exroom", c === appClass() ? "" : c);
    syncExtra();
    toast("แจ้งเตือนสอบตาม " + clsName(c) + " แล้ว");
    render();
  }

  // ================= ตารางอ่านหนังสือของเรา (เก็บในเครื่อง) =================
  function studyList() {
    var a; try { a = JSON.parse(store("tt_study") || "[]"); } catch (e) { a = []; }
    return (Array.isArray(a) ? a : []).map(function (x) {
      var s0 = parseTime(x && x.s), e0 = parseTime(x && x.e), d0 = x && x.d ? parseDate(x.d) : null;
      var w = Array.isArray(x && x.w) ? x.w.map(Number).filter(function (n) { return n >= 1 && n <= 7; }) : [];
      if (s0 == null || (!d0 && !w.length)) return null;
      if (e0 == null || e0 <= s0) e0 = s0 + 45;
      return { id: x.id || Date.now(), title: String(x.n || "อ่านหนังสือ"), start: s0, end: e0, days: w, date: d0, note: String(x.x || "") };
    }).filter(Boolean);
  }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function studyRaw(list) {
    return list.map(function (x) { return { id: x.id, n: x.title, s: hm(x.start), e: hm(x.end), w: x.date ? [] : x.days, d: x.date ? isoDate(x.date) : "", x: x.note }; });
  }
  function studySave(list) { store("tt_study", JSON.stringify(studyRaw(list))); syncExtra(); }
  function studyOn(d) {
    return studyList().filter(function (x) { return x.date ? sameDay(x.date, d) : x.days.indexOf(dow(d)) >= 0; }).sort(function (a, b) { return a.start - b.start; });
  }
  function studyRepeat(x) {
    if (x.date) return dShort(x.date);
    var d = x.days.slice().sort();
    if (d.length === 7) return "ทุกวัน";
    if (d.join() === "1,2,3,4,5") return "ทุกวันจันทร์–ศุกร์";
    return "ทุก " + d.map(function (k) { return DAY_SHORT[k]; }).join(" ");
  }
  function studySuggest() {
    var today = dayStart(new Date()), seen = {}, out = [];
    myExams().filter(function (x) { return x.date >= today; }).map(function (x) { return x.title; })
      .concat(blocks(1).concat(blocks(2), blocks(3), blocks(4), blocks(5)).filter(function (b) { return !b.lunch; }).map(function (b) { return b.title; }))
      .forEach(function (t) { if (t && !seen[t]) { seen[t] = 1; out.push(t); } });
    return out;
  }
  function studyRow(x, d, m) {
    var ong = d && m >= x.start && m < x.end, done = d && m >= x.end;
    var meta = [d ? "" : studyRepeat(x), (x.end - x.start) + " นาที", x.note].filter(Boolean).join(" · ");
    return '<button class="cls' + (ong ? " now" : "") + (done ? " past" : "") + '" data-st-edit="' + x.id + '">' +
      '<div class="time"><div class="s">' + hm(x.start) + '</div><div class="e">' + hm(x.end) + '</div></div>' +
      '<div class="vbar" style="background:var(--accent)"></div>' +
      '<div class="grow"><div class="b clamp2 cls-title">' + esc(x.title) + '</div><div class="small muted meta">' + esc(meta) + '</div></div>' +
      (ong ? '<span class="pill accent-pill">ตอนนี้</span>' : done ? '<span class="b" style="color:var(--accent)">✓</span>' : '') + '</button>';
  }
  function renderStudy() {
    var list = studyList(), now = new Date(), today = dayStart(now), m = minsOf(now);
    var h = '<div class="row sub-top"><button class="icon-btn" data-back>' + IC.back + '</button><div class="t" style="margin-left:4px">📖 ตารางอ่านหนังสือ</div></div>';
    var tl = studyOn(today), cur = tl.filter(function (x) { return m >= x.start && m < x.end; })[0], nx = tl.filter(function (x) { return x.start > m; })[0];
    var s0 = cur || nx;
    if (s0) {
      h += '<div class="study-now"><div class="small b">' + (cur ? "📖 กำลังอ่าน" : "⏰ คาบอ่านถัดไป") + '</div><div class="sn-t">' + esc(s0.title) + '</div>' +
        '<div>' + hm(s0.start) + "–" + hm(s0.end) + " น. · " + (cur ? "เหลือ " + duration(s0.end - m) : "อีก " + duration(s0.start - m)) + '</div>' +
        (s0.note ? '<div class="small" style="margin-top:6px">📝 ' + esc(s0.note) + '</div>' : '') + '</div>';
    }
    h += '<div class="st-btns"><button class="btn" data-st-add>+ เพิ่มคาบอ่าน</button><button class="btn soft" data-st-gen>⚡ จัดตารางอ่านสอบ</button></div>';
    var pushOn = pushState() === "on";
    h += '<div class="card"><div class="lrow"><div class="grow"><div>แจ้งเตือนเมื่อถึงเวลาอ่าน</div><div class="small muted">' +
      (pushOn ? "มีเสียงเตือนตอนเริ่มแต่ละคาบ เหมือนเตือนคาบเรียน" : "เปิดการแจ้งเตือนในหน้าตั้งค่าก่อน แล้วจะเตือนทุกคาบ") + '</div></div>' +
      (pushOn ? '<span class="pill soft-pill">เปิดอยู่</span>' : '<button class="pill accent-pill" data-go="#settings">ไปเปิด</button>') + '</div></div>';
    if (!list.length) {
      h += '<div class="center muted" style="padding:36px 0">ยังไม่มีตารางอ่านหนังสือ<br>กด "+ เพิ่มคาบอ่าน" หรือ "⚡ จัดตารางอ่านสอบ" เพื่อเริ่ม</div>';
    } else {
      h += '<div class="section">วันนี้ · ' + DAY_FULL[dow(today)] + ' ' + dShort(today) + '</div>';
      h += tl.length ? tl.map(function (x) { return studyRow(x, today, m); }).join("") : '<div class="small muted" style="margin:0 4px 8px">วันนี้ไม่มีคาบอ่าน</div>';
      var dated = list.filter(function (x) { return x.date && x.date > today; }).sort(function (a, b) { return a.date - b.date || a.start - b.start; });
      var last = "";
      dated.forEach(function (x) {
        var k = x.date.toDateString();
        if (k !== last) { last = k; h += '<div class="section">' + DAY_FULL[dow(x.date)] + ' ' + dShort(x.date) + '</div>'; }
        h += studyRow(x, null, 0);
      });
      var wk = list.filter(function (x) { return !x.date; }).sort(function (a, b) { return Math.min.apply(null, a.days) - Math.min.apply(null, b.days) || a.start - b.start; });
      if (wk.length) h += '<div class="section">ทุกสัปดาห์</div>' + wk.map(function (x) { return studyRow(x, null, 0); }).join("");
      var past = list.filter(function (x) { return x.date && x.date < today; });
      if (past.length) h += '<button class="center b" data-st-clean style="color:var(--danger);display:block;width:100%;padding:14px">ลบคาบที่ผ่านไปแล้ว (' + past.length + ')</button>';
    }
    app.innerHTML = '<div class="fade">' + h + '</div>';
  }
  function dlg(title, inner, okText, onOk, delText, onDel) {
    var old = document.querySelector(".pick"); if (old) old.remove();
    var el = document.createElement("div");
    el.className = "pick";
    el.innerHTML = '<div class="pick-card form-card" role="dialog" aria-label="' + esc(title) + '"><h3>' + esc(title) + '</h3><div class="fbody">' + inner + '</div>' +
      '<div class="fbtns">' + (delText ? '<button class="fdel">' + delText + '</button>' : '') + '<span class="grow"></span><button class="fcancel">ยกเลิก</button><button class="fok">' + okText + '</button></div></div>';
    function close() { el.remove(); }
    el.onclick = function (e) { if (e.target === el) close(); };
    el.querySelector(".fcancel").onclick = close;
    el.querySelector(".fok").onclick = function () { if (onOk(el) !== false) close(); };
    if (delText) el.querySelector(".fdel").onclick = function () { onDel(); close(); };
    document.body.appendChild(el);
    return el;
  }
  function chipsHtml(list, cls) { return '<div class="fchips">' + list.slice(0, 30).map(function (s) { return '<button type="button" class="fchip ' + cls + '">' + esc(s) + '</button>'; }).join("") + '</div>'; }
  function editStudy(old) {
    var now = new Date(), st = old ? old.start : Math.min(22, now.getHours() + 1) * 60, en = old ? old.end : st + 45;
    var weekly = !!(old && !old.date), d0 = old && old.date ? old.date : dayStart(now), days = old && !old.date ? old.days.slice() : [dow(now)];
    var inner = '<label class="flabel">อ่านวิชาอะไร</label><input class="fin" id="st-t" placeholder="เช่น คณิตศาสตร์" value="' + esc(old ? old.title : "") + '">' +
      chipsHtml(studySuggest(), "st-sug") +
      '<label class="flabel">เวลา</label><div class="frow"><input class="fin" type="time" id="st-s" value="' + hm(st) + '"><span class="muted">ถึง</span><input class="fin" type="time" id="st-e" value="' + hm(en) + '"></div>' +
      '<label class="flabel">วันที่อ่าน</label><div class="frow"><button type="button" class="fseg' + (weekly ? "" : " on") + '" id="st-one">วันเดียว</button><button type="button" class="fseg' + (weekly ? " on" : "") + '" id="st-wk">ทุกสัปดาห์</button></div>' +
      '<input class="fin" type="date" id="st-d" value="' + isoDate(d0) + '"' + (weekly ? ' hidden' : '') + '>' +
      '<div class="frow wdays" id="st-days"' + (weekly ? '' : ' hidden') + '>' + [1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<button type="button" class="wd' + (days.indexOf(k) >= 0 ? " on" : "") + '" data-wd="' + k + '">' + DAY_SHORT[k] + '</button>'; }).join("") + '</div>' +
      '<label class="flabel">โน้ต (ไม่ใส่ก็ได้)</label><input class="fin" id="st-x" placeholder="เช่น บทที่ 3 · ทำแบบฝึกหัด" value="' + esc(old ? old.note : "") + '">';
    var el = dlg(old ? "แก้คาบอ่าน" : "เพิ่มคาบอ่าน", inner, "บันทึก", function (el) {
      var t = el.querySelector("#st-t").value.trim(), s1 = parseTime(el.querySelector("#st-s").value), e1 = parseTime(el.querySelector("#st-e").value);
      if (!t) { toast("ใส่ชื่อวิชาก่อนนะ"); return false; }
      if (s1 == null || e1 == null || e1 <= s1) { toast("เวลาจบต้องหลังเวลาเริ่ม"); return false; }
      if (weekly && !days.length) { toast("เลือกวันอย่างน้อย 1 วัน"); return false; }
      var dd = parseDate(el.querySelector("#st-d").value) || dayStart(new Date());
      var x = { id: old ? old.id : Date.now(), title: t, start: s1, end: e1, days: weekly ? days : [], date: weekly ? null : dd, note: el.querySelector("#st-x").value.trim() };
      studySave(studyList().filter(function (y) { return y.id !== x.id; }).concat([x]));
      toast("บันทึกแล้ว · จะเตือนตอน " + hm(s1) + " น.");
      render();
    }, old ? "ลบ" : null, function () { studySave(studyList().filter(function (y) { return y.id !== old.id; })); render(); });
    Array.prototype.forEach.call(el.querySelectorAll(".st-sug"), function (b) { b.onclick = function () { el.querySelector("#st-t").value = b.textContent; }; });
    el.querySelector("#st-s").onchange = function () {
      var a = parseTime(this.value), len = (parseTime(el.querySelector("#st-e").value) || 0) - st;
      if (a != null) { st = a; el.querySelector("#st-e").value = hm(Math.min(a + Math.max(len, 5), 23 * 60 + 59)); }
    };
    function mode(w) {
      weekly = w;
      el.querySelector("#st-one").classList.toggle("on", !w); el.querySelector("#st-wk").classList.toggle("on", w);
      el.querySelector("#st-d").hidden = w; el.querySelector("#st-days").hidden = !w;
    }
    el.querySelector("#st-one").onclick = function () { mode(false); };
    el.querySelector("#st-wk").onclick = function () { mode(true); };
    Array.prototype.forEach.call(el.querySelectorAll("[data-wd]"), function (b) {
      b.onclick = function () { var k = +b.getAttribute("data-wd"), i = days.indexOf(k); if (i >= 0) days.splice(i, 1); else days.push(k); b.classList.toggle("on", i < 0); };
    });
  }
  function genStudy() {
    var today = dayStart(new Date()), ex = myExams().filter(function (x) { return x.date >= today; });
    var date = addDays(today, 1), picked = [];
    if (ex.length) {
      ex.filter(function (x) { return sameDay(x.date, ex[0].date); }).forEach(function (x) { if (picked.indexOf(x.title) < 0) picked.push(x.title); });
      if (ex[0].date > today) date = addDays(ex[0].date, -1);
    }
    var sug = studySuggest(), len = 45, rest = 10;
    var inner = '<label class="flabel">อ่านวันไหน</label><input class="fin" type="date" id="g-d" value="' + isoDate(date) + '">' +
      '<label class="flabel">เริ่มกี่โมง</label><input class="fin" type="time" id="g-s" value="19:00">' +
      '<label class="flabel">อ่านคาบละ</label><div class="frow" id="g-len">' + [25, 30, 45, 60].map(function (v) { return '<button type="button" class="fseg' + (v === len ? " on" : "") + '" data-v="' + v + '">' + v + ' นาที</button>'; }).join("") + '</div>' +
      '<label class="flabel">พักระหว่างคาบ</label><div class="frow" id="g-rest">' + [0, 5, 10, 15].map(function (v) { return '<button type="button" class="fseg' + (v === rest ? " on" : "") + '" data-v="' + v + '">' + v + ' นาที</button>'; }).join("") + '</div>' +
      '<label class="flabel">วิชา (แตะตามลำดับ · แตะซ้ำเพื่อเอาออก)</label><div class="gsubj">' + sug.slice(0, 24).map(function (s) { return '<button type="button" class="fseg" data-sub="' + esc(s) + '">' + esc(s) + '</button>'; }).join("") + '</div>' +
      '<label class="flabel">ตัวอย่าง</label><div class="gprev" id="g-prev"></div>';
    var el = dlg("⚡ จัดตารางอ่านสอบ", inner, "สร้างตาราง", function (el) {
      if (!picked.length) { toast("เลือกวิชาอย่างน้อย 1 วิชา"); return false; }
      var s1 = parseTime(el.querySelector("#g-s").value), d1 = parseDate(el.querySelector("#g-d").value);
      if (s1 == null || !d1) { toast("ใส่วันและเวลาให้ครบ"); return false; }
      if (s1 + picked.length * len + (picked.length - 1) * rest > 24 * 60) { toast("เลยเที่ยงคืนแล้ว ลองเริ่มเร็วขึ้น"); return false; }
      var t = s1, base = Date.now();
      var made = picked.map(function (s, i) { var x = { id: base + i, title: s, start: t, end: t + len, days: [], date: d1, note: "" }; t += len + rest; return x; });
      studySave(studyList().concat(made));
      toast("สร้าง " + made.length + " คาบแล้ว");
      render();
    });
    function prev() {
      var s1 = parseTime(el.querySelector("#g-s").value) || 19 * 60, t = s1;
      Array.prototype.forEach.call(el.querySelectorAll("[data-sub]"), function (b) {
        var i = picked.indexOf(b.getAttribute("data-sub"));
        b.classList.toggle("on", i >= 0); b.textContent = (i >= 0 ? (i + 1) + ". " : "") + b.getAttribute("data-sub");
      });
      el.querySelector("#g-prev").textContent = picked.length ? picked.map(function (s) { var l = hm(t) + "–" + hm(t + len) + "  " + s; t += len + rest; return l; }).join("\n") +
        "\n\nรวม " + picked.length + " คาบ · จบ " + hm(s1 + picked.length * len + (picked.length - 1) * rest) + " น." : "แตะเลือกวิชาตามลำดับที่อยากอ่าน";
    }
    function segs(id, set) {
      Array.prototype.forEach.call(el.querySelectorAll("#" + id + " .fseg"), function (b) {
        b.onclick = function () { set(+b.getAttribute("data-v")); Array.prototype.forEach.call(el.querySelectorAll("#" + id + " .fseg"), function (o) { o.classList.toggle("on", o === b); }); prev(); };
      });
    }
    segs("g-len", function (v) { len = v; }); segs("g-rest", function (v) { rest = v; });
    Array.prototype.forEach.call(el.querySelectorAll("[data-sub]"), function (b) {
      b.onclick = function () { var s = b.getAttribute("data-sub"), i = picked.indexOf(s); if (i >= 0) picked.splice(i, 1); else picked.push(s); prev(); };
    });
    el.querySelector("#g-s").onchange = prev;
    prev();
  }
  // ส่งห้องสอบที่เลือก + ตารางอ่านหนังสือ ไปให้เซิร์ฟเวอร์ (iPhone/เว็บ ใช้แจ้งเตือนตอนปิดแอป)
  function syncExtra() {
    if (pushState() !== "on") return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      return api("/rest/v1/rpc/save_push_extra", { method: "POST", body: JSON.stringify({ p_endpoint: sub.endpoint, p_exam_room: store("tt_exroom") || "", p_study: studyRaw(studyList()) }) });
    }).catch(function () {});
  }
  // เปิดแอปค้างไว้: เตือนในหน้าจอด้วย
  var studyToasted = "";
  setInterval(function () {
    var now = new Date(), m = minsOf(now), x = studyOn(dayStart(now)).filter(function (s) { return s.start === m; })[0];
    if (x && studyToasted !== x.id + "|" + m) { studyToasted = x.id + "|" + m; toast("📖 ได้เวลาอ่าน · " + x.title, 6000); }
  }, 15000);

  // ---------------- การแจ้งเตือน ----------------
  function isStandalone() { return window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches; }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function pushState() {
    if (isIOS() && !isStandalone()) return "install";
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
    return store("tt_push") === "1" && Notification.permission === "granted" ? "on" : "off";
  }
  function b64ToBytes(s) {
    var pad = "=".repeat((4 - (s.length % 4)) % 4);
    var raw = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function saveSub(sub) {
    var j = sub.toJSON();
    var base = {
      p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
      p_lead: S.prefs.lead, p_at_start: !!S.prefs.atStart, p_posts: !!S.prefs.posts
    };
    var withPrep = JSON.parse(JSON.stringify(base));
    withPrep.p_prep = !!S.prefs.prep;
    return api("/rest/v1/rpc/save_push_sub", { method: "POST", body: JSON.stringify(withPrep) })
      .catch(function () { return api("/rest/v1/rpc/save_push_sub", { method: "POST", body: JSON.stringify(base) }); })
      .then(function (r) {
        // ห้องสอบที่เลือก + ตารางอ่านหนังสือ (ต้องรัน setup-v11.sql ก่อน · ไม่สำเร็จก็ไม่เป็นไร)
        api("/rest/v1/rpc/save_push_extra", { method: "POST", body: JSON.stringify({ p_endpoint: j.endpoint, p_exam_room: store("tt_exroom") || "", p_study: studyRaw(studyList()) }) }).catch(function () {});
        return r;
      });
  }
  function enablePush() {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") throw new Error("ไม่ได้รับอนุญาตให้แจ้งเตือน ไปเปิดได้ที่ ตั้งค่า → การแจ้งเตือน → ตารางเรียน");
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(C.vapid) });
      });
    }).then(function (sub) {
      return saveSub(sub).then(function () { store("tt_push", "1"); });
    });
  }
  function disablePush() {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) {
        store("tt_push", "0");
        if (!sub) return;
        var ep = sub.endpoint;
        return sub.unsubscribe().then(function () {
          return api("/rest/v1/rpc/delete_push_sub", { method: "POST", body: JSON.stringify({ p_endpoint: ep }) });
        });
      });
  }
  function resavePrefs() {
    store("tt_prefs", JSON.stringify(S.prefs));
    if (pushState() !== "on") return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) { if (sub) return saveSub(sub); })
      .then(function () { toast("บันทึกแล้ว"); })
      .catch(function () { toast("บันทึกไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต"); });
  }

  // ---------------- ทดสอบการแจ้งเตือน ----------------
  function callTest(sub, delay, retried) {
    return fetch(C.url + "/functions/v1/" + (C.pushFn || "class-push") + "?test=1", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: sub.endpoint, delay: delay })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j._http = r.status; return j; });
    }).then(function (j) {
      if (j._http === 404 && j.error === "not_registered" && !retried) {
        return saveSub(sub).then(function () { return callTest(sub, delay, true); });
      }
      return j;
    });
  }
  function testPush(delay) {
    if (pushState() !== "on") { toast("เปิดการแจ้งเตือนก่อนนะ"); return; }
    toast(delay ? "กำลังส่ง…" : "กำลังทดสอบ…", 8000);
    navigator.serviceWorker.ready.then(function (reg) {
      if (!delay) {
        reg.showNotification("ทดลองแจ้งเตือน (ในเครื่อง)", {
          body: "ถ้าเห็นข้อความนี้ แปลว่าเครื่องอนุญาตการแจ้งเตือนแล้ว", icon: "icon-192.png", tag: "local-test"
        }).catch(function () {});
      }
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      if (!sub) throw new Error("nosub");
      return callTest(sub, delay);
    }).then(function (j) {
      var msg;
      if (j.ok && delay) msg = "ส่งแล้ว! ล็อกจอได้เลย ภายใน " + delay + " วินาทีจะมีแจ้งเตือนเด้ง";
      else if (j.ok) msg = "เซิร์ฟเวอร์ส่งแจ้งเตือนสำเร็จ ✅";
      else if (j._http === 401) msg = "เซิร์ฟเวอร์ยังตั้งค่าไม่ครบ (แอดมิน: ปิด Verify JWT ของ class-push)";
      else if (j._http === 404 && j.error !== "not_registered") msg = "ยังไม่มีตัวส่งแจ้งเตือนบนเซิร์ฟเวอร์ (แอดมิน: สร้าง function class-push)";
      else if (j.status === 403 || j.status === 400) msg = "คีย์แจ้งเตือนไม่ตรงกัน ลองปิดแล้วเปิดการแจ้งเตือนใหม่";
      else if (j.status === 404 || j.status === 410) msg = "การลงทะเบียนหมดอายุ ลองปิดแล้วเปิดการแจ้งเตือนใหม่";
      else msg = "ส่งไม่สำเร็จ (" + (j.status || j._http) + ") " + (j.error || "");
      toast(msg, 6000);
    }).catch(function (e) {
      if (e && e.message === "nosub") { toast("ยังไม่ได้ลงทะเบียน ลองปิดแล้วเปิดการแจ้งเตือนใหม่", 6000); return; }
      // เช็กว่าเน็ตปกติไหม ถ้าปกติแปลว่าตัวส่งแจ้งเตือนบนเซิร์ฟเวอร์ยังตั้งค่าไม่ครบ
      api("/rest/v1/config?select=id").then(function () {
        toast("อินเทอร์เน็ตปกติ แต่เรียกตัวส่งแจ้งเตือนไม่ได้ · แอดมิน: ปิด Verify JWT ของ class-push ใน Supabase แล้ว Deploy ใหม่", 9000);
      }).catch(function () {
        toast("ติดต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ต", 6000);
      });
    });
  }

  // ---------------- ตั้งค่า ----------------
  var SKIN_NAME = { normal: "ปกติ", glass: "กระจกฝ้า", "glass-clear": "กระจกใส", "glass-blur": "กระจกเบลอ" };
  function skinName(k) { return SKIN_NAME[k] || (window.Festival ? window.Festival.themeName(k) : k); }
  /** เลือกโหมดของธีมกระจก */
  function pickGlassMode(cur) {
    var old = document.querySelector(".pick");
    if (old) old.remove();
    var el = document.createElement("div");
    el.className = "pick";
    var opts = [["dark", "มืด", "ไล่สีม่วงกับดำ"], ["light", "สว่าง", "ม่วงอ่อนพาสเทล"]];
    el.innerHTML = '<div class="pick-card" role="dialog" aria-label="โหมดกระจก"><h3>โหมดกระจก</h3>' +
      opts.map(function (o) {
        return '<button class="pick-opt' + (o[0] === cur ? " on" : "") + '" data-v="' + o[0] + '"><span class="radio"></span>' +
          '<span class="grow"><span class="b">' + o[1] + '</span> — <span class="muted">' + o[2] + '</span></span></button>';
      }).join("") + '</div>';
    el.onclick = function (e) { if (e.target === el) el.remove(); };
    Array.prototype.forEach.call(el.querySelectorAll(".pick-opt"), function (b) {
      b.onclick = function () {
        el.remove();
        store("tt_gmode", b.getAttribute("data-v"));
        applySkin(effSkin().v);
        renderSettings();
      };
    });
    document.body.appendChild(el);
  }
  var SKIN_OPTS = [
    ["normal", "ปกติ", "เรียบง่าย ประหยัดแบต"],
    ["glass", "กระจกฝ้า", "ขุ่นนุ่ม อ่านง่ายที่สุด"],
    ["glass-clear", "กระจกใส", "เห็นภาพด้านหลังชัด ขอบสะท้อนแสง"],
    ["glass-blur", "กระจกเบลอ", "เบลอกลางๆ โทนเข้มนุ่ม"],
    ["halloween", "", "คืนพระจันทร์เต็มดวง น้องติ๊กแต่งชุดผี"],
    ["christmas", "", "หิมะตก น้องติ๊กปั้นตุ๊กตาหิมะ ปาลูกหิมะใส่จอ"],
    ["newyear", "", "พลุเต็มฟ้า น้องติ๊กใส่หมวกปาร์ตี้ เป่าแตร จุดไฟเย็น"],
    ["cny", "", "แดงทองมงคล น้องติ๊กชุดจีน แจกอั่งเปา เชิดสิงโต"]
  ];
  /** หน้าต่างเลือกรูปแบบการตกแต่ง */
  function pickSkin(cur) {
    var old = document.querySelector(".pick");
    if (old) old.remove();
    var el = document.createElement("div");
    el.className = "pick";
    el.innerHTML = '<div class="pick-card" role="dialog" aria-label="รูปแบบการตกแต่ง"><h3>รูปแบบการตกแต่ง</h3>' +
      SKIN_OPTS.map(function (o) {
        return '<button class="pick-opt' + (o[0] === cur ? " on" : "") + '" data-v="' + o[0] + '"><span class="radio"></span>' +
          '<span class="grow"><span class="b">' + (o[1] || skinName(o[0])) + '</span> — <span class="muted">' + o[2] + '</span></span></button>';
      }).join("") +
      '<div class="small muted pick-note">เสียงแจ้งเตือนบน iPhone เป็นเสียงมาตรฐานของเครื่อง เปลี่ยนไม่ได้</div></div>';
    function close() { el.remove(); }
    el.onclick = function (e) { if (e.target === el) close(); };
    Array.prototype.forEach.call(el.querySelectorAll(".pick-opt"), function (b) {
      b.onclick = function () {
        var v = b.getAttribute("data-v");
        close();
        if (v !== cur) {
          store("tt_skin", v);
          // อยู่ในช่วงเทศกาลแต่เลือกธีมอื่น = ไม่เอาธีมเทศกาลนี้
          var f = window.Festival ? window.Festival.current(new Date()) : null;
          store("tt_autoskip", f && v !== f.mode ? f.key : "");
          applySkin(effSkin().v); renderSettings();
        }
      };
    });
    document.body.appendChild(el);
  }

  function renderSettings() {
    var cfg = S.cfg, ps = pushState();
    var h = '<div class="row sub-top"><button class="icon-btn" data-back>' + IC.back + '</button><div class="t" style="margin-left:4px">ตั้งค่า</div></div>';
    h += '<div class="section">การแจ้งเตือน</div>';
    if (ps === "install") {
      h += '<div class="card"><div style="padding:14px 16px 4px" class="b">เพิ่มแอปไปที่หน้าจอโฮมก่อน</div>' +
        '<ol class="steps"><li>เปิดหน้านี้ใน <b>Safari</b></li><li>กดปุ่ม <b>แชร์</b> (สี่เหลี่ยมมีลูกศรชี้ขึ้น)</li>' +
        '<li>เลือก <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วกด <b>เพิ่ม</b></li><li>เปิดแอปจากไอคอนบนหน้าจอโฮม แล้วกลับมาที่หน้านี้เพื่อเปิดการแจ้งเตือน</li></ol>' +
        '<div class="small muted" style="padding:0 16px 14px">ต้องเป็น iOS / iPadOS 16.4 ขึ้นไป</div></div>';
    } else if (ps === "unsupported") {
      h += '<div class="card"><div style="padding:16px" class="muted">เบราว์เซอร์นี้ยังไม่รองรับการแจ้งเตือน ถ้าเป็น iPhone ให้อัปเดตเป็น iOS 16.4 ขึ้นไป แล้วเปิดผ่าน Safari</div></div>';
    } else {
      h += '<div class="card">' +
        '<div class="lrow"><div class="grow"><div>เปิดการแจ้งเตือน</div><div class="small muted">เตือนตามตารางเรียน ยกเว้นวันหยุด</div></div>' +
        '<label class="switch"><input type="checkbox" id="sw-push"' + (ps === "on" ? " checked" : "") + '><span></span></label></div>' +
        '<div class="lrow"><div class="grow">เตือนล่วงหน้า</div><select id="sel-lead">' + [0, 5, 10, 15, 20, 30].map(function (v) {
          return '<option value="' + v + '"' + (v === S.prefs.lead ? " selected" : "") + '>' + (v ? v + " นาที" : "ไม่เตือน") + '</option>';
        }).join("") + '</select></div>' +
        '<div class="lrow"><div class="grow"><div>เตือนอีกครั้งตอนเริ่มคาบ</div></div><label class="switch"><input type="checkbox" id="sw-start"' + (S.prefs.atStart ? " checked" : "") + '><span></span></label></div>' +
        '<div class="lrow"><div class="grow"><div>แจ้งเตือนกิจกรรมใหม่</div><div class="small muted">เมื่อแอดมินโพสต์รูปหรือวิดีโอ</div></div><label class="switch"><input type="checkbox" id="sw-posts"' + (S.prefs.posts ? " checked" : "") + '><span></span></label></div>' +
        '<div class="lrow"><div class="grow"><div>เตือนของที่ต้องเตรียม</div><div class="small muted">20:00 น. ก่อนวันที่ต้องเตรียมของ</div></div><label class="switch"><input type="checkbox" id="sw-prep"' + (S.prefs.prep ? " checked" : "") + '><span></span></label></div>' +
        '<button class="lrow" id="btn-test"><div class="grow"><div>ทดลองแจ้งเตือนตอนนี้</div><div class="small muted">เช็กว่าเครื่องและเซิร์ฟเวอร์ส่งได้</div></div><div class="val">ลองเลย</div></button>' +
        '<button class="lrow" id="btn-test-lock"><div class="grow"><div>ทดลองตอนล็อกจอ</div><div class="small muted">กดแล้วล็อกจอทันที ภายใน 10 วินาทีจะเด้ง</div></div><div class="val">ส่งใน 10 วิ</div></button>' +
        '</div><div class="small muted" style="margin:8px 4px 0">แจ้งเตือนส่งจากเซิร์ฟเวอร์ อาจช้ากว่ากำหนดได้ไม่เกินประมาณ 1 นาที · เสียงแจ้งเตือนเป็นเสียงมาตรฐานของเครื่อง</div>';
    }
    var t = dayStart(new Date());
    var up = cfg.holidays.filter(function (x) { return x.end >= t; }).sort(function (a, b) { return a.start - b.start; });
    var skin = skinNow || "normal", autoOn = store("tt_auto") !== "0";
    var gmNow = store("tt_gmode") === "light" ? "light" : "dark";
    h += '<div class="section">การตกแต่ง</div><div class="card"><button class="lrow" id="btn-skin"><div class="grow">รูปแบบ</div>' +
      '<div class="val">' + skinName(skin) + (effSkin().auto ? " (เทศกาล)" : "") + ' ›</div></button>' +
      (skin.indexOf("glass") === 0 ? '<button class="lrow" id="btn-gmode"><div class="grow">โหมดกระจก</div><div class="val">' + (gmNow === "light" ? "สว่าง" : "มืด") + ' ›</div></button>' : '') +
      '<div class="lrow"><div class="grow"><div>เปลี่ยนธีมตามเทศกาลอัตโนมัติ</div><div class="small muted">ฮาโลวีน · คริสต์มาส · ปีใหม่ · ตรุษจีน แล้วกลับเป็นธีมเดิมเมื่อหมดเทศกาล</div></div>' +
      '<label class="switch"><input type="checkbox" id="sw-auto"' + (autoOn ? " checked" : "") + '><span></span></label></div>' +
      '</div>';
    h += '<div class="section">ข้อมูลจากแอดมิน</div><div class="card">' +
      '<button class="lrow" id="btn-sync"><div class="grow">อัปเดตข้อมูลตอนนี้</div><div class="val">' + (S.offline ? "ออฟไลน์" : "อัปเดต") + '</div></button>' +
      '<div class="lrow"><div class="grow">ภาคเรียน</div><div class="val">' + dShort(cfg.termStart) + " – " + dShort(cfg.termEnd) + '</div></div></div>';
    h += '<div class="section">วันหยุดที่จะถึง</div><div class="card">' + (up.length ? up.map(function (x) {
      var n = Math.round((x.end - x.start) / 86400000) + 1;
      return '<div class="lrow"><div class="grow"><div class="b ellipsis">' + esc(x.name) + '</div><div class="small muted">' +
        (n > 1 ? dShort(x.start) + " – " + dShort(x.end) + " · " + n + " วัน" : dWithDay(x.start)) + '</div></div>' +
        (x.start <= t ? '<span class="pill" style="background:var(--danger-soft);color:var(--danger)">ตอนนี้</span>' : '') + '</div>';
    }).join("") : '<div class="lrow muted">ไม่มีวันหยุดที่จะถึง</div>') + '</div>';
    h += '<div class="section">เกี่ยวกับ</div><div class="card"><div class="lrow"><div class="grow">ตารางเรียน ' + esc(cfg.level) + '</div><div class="val">เว็บแอป</div></div>' +
      '<div class="lrow"><div class="grow">' + esc(cfg.school) + '</div><div class="val">ภาคเรียนที่ ' + esc(cfg.term + "/" + cfg.year) + '</div></div>' +
      '<div class="lrow"><div class="grow">รหัสเครื่องนี้</div><div class="val">' + shortCode() + '</div></div></div>' +
      '<div class="small muted" style="margin:8px 4px 0">แอดมินแก้ไขข้อมูลได้จากแอป Android</div>';
    app.innerHTML = '<div class="fade">' + h + '</div>';

    var sw = document.getElementById("sw-push");
    if (sw) sw.onchange = function () {
      sw.disabled = true;
      (sw.checked ? enablePush() : disablePush()).then(function () {
        toast(sw.checked ? "เปิดการแจ้งเตือนแล้ว" : "ปิดการแจ้งเตือนแล้ว");
      }).catch(function (e) {
        sw.checked = !sw.checked;
        toast(e && e.message ? e.message : "ทำไม่สำเร็จ");
      }).then(function () { sw.disabled = false; });
    };
    var sel = document.getElementById("sel-lead");
    if (sel) sel.onchange = function () { S.prefs.lead = +sel.value; resavePrefs(); };
    var st = document.getElementById("sw-start");
    if (st) st.onchange = function () { S.prefs.atStart = st.checked; resavePrefs(); };
    var sp = document.getElementById("sw-posts");
    if (sp) sp.onchange = function () { S.prefs.posts = sp.checked; resavePrefs(); };
    var spp = document.getElementById("sw-prep");
    if (spp) spp.onchange = function () { S.prefs.prep = spp.checked; resavePrefs(); };
    var bt = document.getElementById("btn-test");
    if (bt) bt.onclick = function () { testPush(0); };
    var btl = document.getElementById("btn-test-lock");
    if (btl) btl.onclick = function () { testPush(10); };
    var bs = document.getElementById("btn-skin");
    if (bs) bs.onclick = function () { pickSkin(skin); };
    var sa = document.getElementById("sw-auto");
    if (sa) sa.onchange = function () { store("tt_auto", sa.checked ? "1" : "0"); store("tt_autoskip", ""); applySkin(effSkin().v); renderSettings(); };
    var bg = document.getElementById("btn-gmode");
    if (bg) bg.onclick = function () { pickGlassMode(gmNow); };
    document.getElementById("btn-sync").onclick = function () {
      toast("กำลังอัปเดต…");
      sync().then(function (ok) { toast(ok ? "อัปเดตแล้ว" : "อัปเดตไม่ได้ ตรวจสอบอินเทอร์เน็ต"); render(); });
    };
  }

  // ---------------- เปลี่ยนหน้า ----------------
  function render() {
    var hsh = location.hash;
    var m = /^#d\/(\d)\/(\d+)(?:\/(\d{4}-\d{2}-\d{2}))?$/.exec(hsh);
    if (hsh !== "" && hsh !== "#") clearInterval(slideTimer);
    if (m) renderDetail(+m[1], +m[2], m[3]);
    else if (hsh === "#feed") renderFeed();
    else if (hsh === "#settings") renderSettings();
    else if (hsh === "#exams") renderExams();
    else if (hsh === "#study") renderStudy();
    else renderHome();
  }

  document.addEventListener("click", function (e) {
    if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }
    var rb = e.target.closest("[data-react]");
    if (rb) { toggleReact(rb.getAttribute("data-react"), rb.getAttribute("data-emoji")); return; }
    var el = e.target.closest("[data-media]");
    if (el) { var p = postById(el.getAttribute("data-media")); if (p && p.media_url) { openViewer(p); return; } }
    var dayBtn = e.target.closest("[data-day]");
    if (dayBtn) {
      S.day = +dayBtn.getAttribute("data-day");
      Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
        c.classList.toggle("sel", +c.getAttribute("data-day") === S.day);
      });
      var list = document.getElementById("list");
      list.innerHTML = listHtml();
      list.classList.remove("fade"); void list.offsetWidth; list.classList.add("fade");
      return;
    }
    var edt = e.target.closest("[data-exdate]");
    if (edt) { exDate = parseDate(edt.getAttribute("data-exdate")); renderExams(); return; }
    var ec = e.target.closest("[data-excls]");
    if (ec) { exView = ec.getAttribute("data-excls"); renderExams(); return; }
    var em = e.target.closest("[data-exmine]");
    if (em) { var c0 = em.getAttribute("data-exmine"); if (confirm("แจ้งเตือนสอบตาม " + clsName(c0) + "?\nหน้าแรกและการแจ้งเตือนสอบจะใช้ตารางสอบของห้องนี้ (ตารางเรียนยังเหมือนเดิม)")) setExamClass(c0); return; }
    var se = e.target.closest("[data-st-edit]");
    if (se) { var id0 = se.getAttribute("data-st-edit"); editStudy(studyList().filter(function (x) { return String(x.id) === id0; })[0]); return; }
    if (e.target.closest("[data-st-add]")) { editStudy(null); return; }
    if (e.target.closest("[data-st-gen]")) { genStudy(); return; }
    if (e.target.closest("[data-st-clean]")) { var td0 = dayStart(new Date()); studySave(studyList().filter(function (x) { return !(x.date && x.date < td0); })); render(); return; }
    if (e.target.closest("[data-back]")) {
      location.hash = "";
      return;
    }
    var go = e.target.closest("[data-go]");
    if (go) {
      location.hash = go.getAttribute("data-go");
    }
  });
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });
  document.addEventListener("pointerdown", function (e) { if (!e.target.closest("#hero")) suppressClick = false; }, true);

  // เปิดจากการแจ้งเตือน (?d=วัน&f=คาบ หรือ ?feed)
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get("d") && q.get("f")) location.hash = "#d/" + q.get("d") + "/" + q.get("f") + (q.get("dt") ? "/" + q.get("dt") : "");
    else if (q.has("feed")) location.hash = "#feed";
    if (location.search) history.replaceState(null, "", location.pathname + location.hash);
  })();

  // ---------------- รายงานตัวเครื่อง (ไม่มีข้อมูลส่วนตัว) ----------------
  function shortCode() { return deviceId().replace(/-/g, "").slice(0, 4).toUpperCase(); }
  function deviceInfo() {
    var ua = navigator.userAgent || "";
    var ios = isIOS(), android = /Android/i.test(ua);
    var model = /iPad/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : android ? "Android" : "คอมพิวเตอร์";
    var os = "";
    var m1 = /OS (\d+)[_.](\d+)/.exec(ua);
    var m2 = /Android (\d+(?:\.\d+)?)/.exec(ua);
    if (ios && m1) os = (model === "iPad" ? "iPadOS " : "iOS ") + m1[1] + "." + m1[2];
    else if (ios) os = "iOS";
    else if (m2) os = "Android " + m2[1];
    else os = /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "macOS" : "อื่นๆ";
    return { platform: ios ? "ios-web" : android ? "android-web" : "web", model: model, os: os };
  }
  function pingDevice() {
    if (!C.url) return;
    // รายงานทุกครั้งที่เปิดแอป (เว้นอย่างน้อย 10 นาที) · ถ้าเวอร์ชัน/การตั้งค่าเปลี่ยน รายงานทันที
    var last = +(store("tt_ping") || 0);
    var d = deviceInfo();
    var info = {
      push: pushState(), standalone: isStandalone(), lead: S.prefs.lead, at_start: !!S.prefs.atStart,
      posts: !!S.prefs.posts, prep: !!S.prefs.prep, skin: store("tt_skin") || "normal",
      mascot: store("tt_hero") === "mascot", onboarded: store("tt_onb") === "1"
    };
    var sig = WEB_VERSION + "|" + JSON.stringify(info);
    if (Date.now() - last < 10 * 60000 && sig === store("tt_ping_sig")) return;
    api("/rest/v1/rpc/ping_device", {
      method: "POST",
      body: JSON.stringify({ p_id: deviceId(), p_platform: d.platform, p_version: WEB_VERSION, p_model: d.model, p_os: d.os, p_info: info })
    }).then(function () { store("tt_ping", String(Date.now())); store("tt_ping_sig", sig); }).catch(function () {});
  }

  // ---------------- เปิดครั้งแรก ----------------
  function showOnboarding() {
    if (store("tt_onb") === "1" || document.querySelector(".onb")) return;
    var m = window.Mascot ? new window.Mascot() : null;
    var ov = document.createElement("div");
    ov.className = "onb";
    function close() { store("tt_onb", "1"); ov.remove(); render(); }
    function draw() {
      var ps = pushState(), body, btns;
      if (ps === "install") {
        if (m) m.setMood("morning");
        body = '<h2>สวัสดี! เราคือน้องติ๊ก</h2><p>จะคอยบอกว่าตอนนี้เรียนวิชาอะไร และเตือนก่อนเข้าเรียนให้นะ</p>' +
          '<div class="card" style="text-align:left"><ol class="steps"><li>กดปุ่ม <b>แชร์</b> ⬆️ ของ Safari</li><li>เลือก <b>เพิ่มไปยังหน้าจอโฮม</b> → <b>เพิ่ม</b></li>' +
          '<li>เปิดแอป <b>ตารางเรียน</b> จากไอคอนบนหน้าจอโฮม</li><li>กด ⚙️ แล้วเปิดการแจ้งเตือน</li></ol></div>';
        btns = '<button class="btn" data-onb="close">เข้าใจแล้ว</button>';
      } else if (ps === "off") {
        if (m) m.setMood("study");
        body = '<h2>เปิดการแจ้งเตือนกันเถอะ</h2><p>จะได้เตือนก่อนเรียน ' + S.prefs.lead + ' นาที และตอนเริ่มคาบ แม้ล็อกจออยู่</p>';
        btns = '<button class="btn" data-onb="enable">เปิดการแจ้งเตือน</button><button class="btn soft" data-onb="close" style="margin-top:8px">ไว้ทีหลัง</button>';
      } else if (ps === "on") {
        if (m) m.setMood("bye");
        body = '<h2>พร้อมแล้ว!</h2><p>ลองกดทดสอบดูว่าแจ้งเตือนเด้งไหม</p>';
        btns = '<button class="btn soft" data-onb="test">🔔 ลองแจ้งเตือน</button><button class="btn" data-onb="close" style="margin-top:8px">เริ่มใช้งาน</button>';
      } else {
        if (m) m.setMood("morning");
        body = '<h2>สวัสดี! เราคือน้องติ๊ก</h2><p>เครื่องนี้ยังไม่รองรับการแจ้งเตือน แต่ดูตารางเรียนได้ตามปกติ</p>';
        btns = '<button class="btn" data-onb="close">เริ่มใช้งาน</button>';
      }
      ov.innerHTML = '<div class="onb-card"><div class="onb-m"></div>' + body + btns + '</div>';
      if (m) ov.querySelector(".onb-m").appendChild(m.canvas);
    }
    ov.addEventListener("click", function (e) {
      var b = e.target.closest("[data-onb]");
      if (!b) return;
      e.stopPropagation();
      var a = b.getAttribute("data-onb");
      if (a === "close") close();
      else if (a === "test") testPush(0);
      else if (a === "enable") enablePush().then(function () { toast("เปิดการแจ้งเตือนแล้ว"); draw(); }).catch(function (er) { toast(er && er.message ? er.message : "ทำไม่สำเร็จ", 5000); });
    });
    draw();
    document.body.appendChild(ov);
  }

  render();
  showOnboarding();
  sync().then(function () { render(); pingDevice(); });

  // รีเฟรชทุก 30 วินาที (เวลาคาบ) และดึงข้อมูลใหม่ทุกครั้งที่กลับมาเปิดแอป
  setInterval(function () {
    var e = effSkin().v;
    if (e !== skinNow) { applySkin(e); render(); return; } // ถึง/หมดเทศกาล
    if (!location.hash || location.hash === "#") renderHome();
  }, 30000);
  setTimeout(function () { showGreetIfNew(false); }, 900);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) { var e = effSkin().v; if (e !== skinNow) applySkin(e); setTimeout(function () { showGreetIfNew(false); }, 600); }
    if (!document.hidden) sync().then(function () { if (!document.getElementById("note")) render(); pingDevice(); });
  });

  // ตัวช่วยออฟไลน์ + อัปเดตแอปอัตโนมัติ
  if ("serviceWorker" in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
      reg.update();
      document.addEventListener("visibilitychange", function () { if (!document.hidden) reg.update(); });
    }).catch(function () {});
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (hadController && !document.getElementById("note")) location.reload();
      hadController = true;
    });
  }
})();
