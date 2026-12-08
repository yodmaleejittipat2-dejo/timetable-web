/* น้องติ๊ก ตัวละครประจำแอป (วาดด้วย canvas เหมือนในแอป Android) */
(function () {
  "use strict";
  var PI = Math.PI, sin = Math.sin, cos = Math.cos;
  var INK = "#1B1840", DARK = "#3F2BB0", ARM = "#6A50E8", ORANGE = "#FFB547", CHEEK = "rgba(255,143,177,.55)";
  var EYE = INK; // สีเส้นตา (ชุดผีใช้สีขาวเพราะอยู่ในรูตาสีเข้ม)

  function ease(x) { var v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); }
  function spoonK(t) {
    var v = (t % 1.8) / 1.8;
    if (v < 0.12) return 0;
    if (v < 0.42) return ease((v - 0.12) / 0.3);
    if (v < 0.6) return 1;
    if (v < 0.85) return 1 - ease((v - 0.6) / 0.25);
    return 0;
  }

  function Mascot() {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "mascot";
    this.ctx = this.canvas.getContext("2d");
    this.mood = "study";
    this.moodStart = performance.now();
    this.jumpAt = -1e9;
    this.throwAt = -1e9;
    this.lastFired = null;
    this.onThrow = null;
    this.last = 0;
    var self = this;
    function loop(ts) {
      requestAnimationFrame(loop);
      if (!self.canvas.isConnected || document.hidden) return;
      if (ts - self.last < 33) return; // ~30 เฟรม/วินาที
      self.last = ts;
      self.draw(ts);
    }
    requestAnimationFrame(loop);
  }

  Mascot.prototype.setMood = function (m) {
    if (m !== this.mood) { this.mood = m; this.moodStart = performance.now(); }
  };
  Mascot.prototype.jump = function () { this.jumpAt = performance.now(); };
  /** ปาลูกหิมะเดี๋ยวนี้ (ธีมคริสต์มาส) */
  Mascot.prototype.throwNow = function () { this.throwAt = performance.now(); };

  Mascot.prototype.draw = function (ts) {
    var cv = this.canvas, c = this.ctx;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var s = Math.min(w, h) / 100 * dpr;
    var tt = ts / 1000, t = (ts - this.moodStart) / 1000, mood = this.mood;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(s, 0, 0, s, (cv.width - 100 * s) / 2, (cv.height - 100 * s) / 2);
    c.lineCap = "round"; c.lineJoin = "round";

    var jp = (ts - this.jumpAt) / 450;
    var jump = jp >= 0 && jp <= 1 ? sin(PI * jp) : 0;
    var bob = mood === "sleep" ? sin(tt * 1.6) * 1.2 : (mood === "sport" || mood === "party") ? -Math.abs(sin(tt * 4)) * 4 : sin(tt * 2.6) * 1.3;

    // เงา
    c.fillStyle = "rgba(0,0,0,.18)";
    oval(c, 50, 93, 20 * (1 - jump * 0.35), 3);

    c.save();
    c.translate(0, bob - jump * 10);
    var skin = document.documentElement.getAttribute("data-skin");
    if (skin === "christmas") { EYE = INK; xmas(this, c, mood, tt, t, ts); c.restore(); return; }
    if (skin === "newyear") { EYE = INK; nyDraw(this, c, mood, tt, t, ts); c.restore(); return; }
    if (skin === "cny") { EYE = INK; cnyDraw(this, c, mood, tt, t, ts); c.restore(); return; }
    var costume = document.documentElement.getAttribute("data-skin") === "halloween";
    EYE = costume ? "#fff" : INK;
    if (costume) { ghost(c, mood, tt, t); c.restore(); return; }
    if (mood === "morning") sun(c, tt);
    if (mood === "party") confetti(c, tt, true);
    c.fillStyle = DARK; oval(c, 39.5, 86, 6.5, 4); oval(c, 60.5, 86, 6.5, 4);
    if (mood === "sleep") { arm(c, 27, 62, 23, 72); arm(c, 73, 62, 77, 72); }
    else if (mood === "morning" || mood === "bye") arm(c, 27, 62, 22, 73);
    else if (mood === "sport" || mood === "party") { var sh = sin(tt * 9) * 3; arm(c, 27, 58, 15 + sh, 40); arm(c, 73, 58, 85 - sh, 40); }
    var sp = (mood === "morning" || mood === "bye" || mood === "sleep") ? this.special : null;
    var beanie = this.special === "child" && mood !== "party" && mood !== "sport";
    if (mood !== "party" && !beanie) antenna(c, tt);
    body(c);
    if (mood === "sport") headband(c, tt);
    face(c, mood, tt, t);
    if (beanie) beanieHat(c, tt);
    if (sp) { special(c, tt, sp); if (mood === "sleep") zzz(c, tt); }
    else if (mood === "study") book(c, t);
    else if (mood === "eat") eating(c, t);
    else if (mood === "morning" || mood === "bye") wave(c, tt, mood);
    else if (mood === "sleep") zzz(c, tt);
    else if (mood === "exam") exam(c, tt);
    else if (mood === "sport") { pompom(c, 15 + sin(tt * 9) * 3, 38, tt); pompom(c, 85 - sin(tt * 9) * 3, 38, tt + 1); }
    else if (mood === "party") { hat(c, tt); confetti(c, tt, false); }
    c.restore();
  };

  function oval(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(rx, 0.01), Math.max(ry, 0.01), 0, 0, PI * 2); c.fill(); }
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
  function arm(c, x1, y1, x2, y2) {
    c.strokeStyle = ARM; c.lineWidth = 6.5;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.fillStyle = ARM; circle(c, x2, y2, 4);
  }
  function antenna(c, tt) {
    var a = sin(tt * 3) * 0.18;
    var bx = 50 + sin(a + 0.35) * 15, by = 33 - cos(a + 0.35) * 15;
    c.strokeStyle = DARK; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(50, 33); c.lineTo(bx, by); c.stroke();
    c.fillStyle = ORANGE; circle(c, bx, by, 4.6);
    c.fillStyle = "rgba(255,255,255,.6)"; circle(c, bx - 1.4, by - 1.4, 1.3);
  }
  function body(c) {
    var g = c.createLinearGradient(50, 28, 50, 88);
    g.addColorStop(0, "#9D90FF"); g.addColorStop(1, "#5B3FE0");
    c.fillStyle = g; circle(c, 50, 58, 28);
    c.fillStyle = "rgba(255,255,255,.18)"; oval(c, 41.5, 43.5, 8.5, 6.5);
  }
  function happyEye(c, x) {
    c.strokeStyle = EYE; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x - 5, 56); c.quadraticCurveTo(x, 49, x + 5, 56); c.stroke();
  }
  function sleepEye(c, x) {
    c.strokeStyle = EYE; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x - 5, 53); c.quadraticCurveTo(x, 58, x + 5, 53); c.stroke();
  }
  function openEye(c, x, open, lx, ly) {
    c.fillStyle = "#fff"; oval(c, x, 54, 6.3, 7 * open);
    if (open > 0.3) {
      c.fillStyle = INK; circle(c, x + lx, 54.5 + ly, 3.5 * Math.min(1, open + 0.2));
      c.fillStyle = "#fff"; circle(c, x + lx + 1.2, 53 + ly, 1.1);
    }
  }
  function face(c, mood, tt, t) {
    var blink = (tt % 3.4) < 0.14 ? 0.12 : 1;
    if (mood === "sleep") { sleepEye(c, 41); sleepEye(c, 59); }
    else if (mood === "morning" || mood === "bye") {
      if ((tt % 5) < 2.5) { happyEye(c, 41); happyEye(c, 59); }
      else { openEye(c, 41, blink, 0.6, 0); openEye(c, 59, blink, 0.6, 0); }
    } else if (mood === "sport" || mood === "party") { happyEye(c, 41); happyEye(c, 59); }
    else if (mood === "exam") {
      var ex = sin(tt * 2.2) * 1.6;
      openEye(c, 41, blink, ex, 2); openEye(c, 59, blink, ex, 2);
      c.strokeStyle = EYE === INK ? INK : "#6B5A99"; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(35, 45.5); c.lineTo(45, 43); c.stroke();
      c.beginPath(); c.moveTo(55, 43); c.lineTo(65, 45.5); c.stroke();
    } else if (mood === "eat") {
      if (spoonK(t) < 0.15) { happyEye(c, 41); happyEye(c, 59); }
      else { openEye(c, 41, blink, 0.8, 0.8); openEye(c, 59, blink, 0.8, 0.8); }
    } else {
      var lx = sin(tt * 0.9) * 1.3;
      openEye(c, 41, blink, lx, 1.8); openEye(c, 59, blink, lx, 1.8);
    }
    var puff = mood === "eat" && spoonK(t) < 0.15 ? 1.25 : 1;
    c.fillStyle = CHEEK; oval(c, 34.25, 63.75 + puff / 2, 4.25 + puff, 2.25 + puff / 2); oval(c, 65.75, 63.75 + puff / 2, 4.25 + puff, 2.25 + puff / 2);
    if (mood === "sleep") { c.fillStyle = INK; circle(c, 50, 66, 1.7 + sin(tt * 1.6) * 0.4); }
    else if (mood === "eat") {
      var k = spoonK(t);
      var chew = k < 0.15 ? Math.abs(sin(t * 14)) * 1.6 : 0;
      var op = k > 0.55 ? (k - 0.55) / 0.45 * 4 : chew;
      c.fillStyle = INK; oval(c, 50, 65.75 + op * 0.3, 3.5, 0.75 + op * 0.7);
    } else if (mood === "exam") {
      c.strokeStyle = INK; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(45, 66); c.quadraticCurveTo(47.5, 64, 50, 66); c.quadraticCurveTo(52.5, 68, 55, 66); c.stroke();
    } else if (mood === "morning" || mood === "bye" || mood === "sport" || mood === "party") {
      c.fillStyle = INK; c.beginPath(); c.moveTo(44, 63); c.quadraticCurveTo(50, 72, 56, 63); c.closePath(); c.fill();
      c.fillStyle = "#FF7A9A"; oval(c, 50, 68, 2.5, 1.5);
    } else {
      c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(46.5, 64.5); c.quadraticCurveTo(50, 67.5, 53.5, 64.5); c.stroke();
    }
  }
  function roundRect(c, x1, y1, x2, y2, r) {
    c.beginPath();
    c.moveTo(x1 + r, y1); c.lineTo(x2 - r, y1); c.quadraticCurveTo(x2, y1, x2, y1 + r);
    c.lineTo(x2, y2 - r); c.quadraticCurveTo(x2, y2, x2 - r, y2); c.lineTo(x1 + r, y2);
    c.quadraticCurveTo(x1, y2, x1, y2 - r); c.lineTo(x1, y1 + r); c.quadraticCurveTo(x1, y1, x1 + r, y1);
    c.fill();
  }
  function book(c, t) {
    var u = t % 5;
    var a = u < 0.8 ? ease(u / 0.8) : u < 4.2 ? 1 : 1 - ease((u - 4.2) / 0.8);
    var w = 28 + 16 * a, top = 69, bot = 85;
    arm(c, 28, 63, 50 - w / 2 + 1, 78);
    arm(c, 72, 63, 50 + w / 2 - 1, 78);
    c.fillStyle = "#14B8A6"; roundRect(c, 50 - w / 2, top + 1, 50 + w / 2, bot + 1.5, 2.5);
    if (a < 0.08) {
      c.fillStyle = "#0F8F82"; c.fillRect(47, top + 1, 6, bot - top + 0.5);
      c.fillStyle = "rgba(255,255,255,.8)"; roundRect(c, 43, 75, 57, 78, 1);
      return;
    }
    var pw = (w / 2 - 2) * a;
    [-1, 1].forEach(function (side) {
      c.fillStyle = side < 0 ? "#FFFFFF" : "#F3F4F8";
      c.beginPath(); c.moveTo(50, top + 2);
      c.quadraticCurveTo(50 + side * pw * 0.5, top - 1.5 * a, 50 + side * pw, top + 0.5);
      c.lineTo(50 + side * pw, bot);
      c.quadraticCurveTo(50 + side * pw * 0.5, bot - 1.5 * a, 50, bot);
      c.closePath(); c.fill();
    });
    if (a > 0.6) {
      c.strokeStyle = "rgba(48,53,80,.33)"; c.lineWidth = 1.1;
      for (var i = 0; i < 3; i++) {
        var y = top + 5 + i * 3.4;
        c.beginPath(); c.moveTo(50 - pw + 3, y); c.lineTo(47, y); c.stroke();
        c.beginPath(); c.moveTo(53, y); c.lineTo(50 + pw - 3 - (i === 2 ? 4 : 0), y); c.stroke();
      }
    }
    if (u >= 1.8 && u <= 2.8) {
      var f = ease(u - 1.8), x = 50 + pw * cos(PI * f), lift = sin(PI * f) * 4;
      c.fillStyle = "#FAFAFF"; c.strokeStyle = "rgba(48,53,80,.2)"; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(50, top + 2);
      c.quadraticCurveTo((50 + x) / 2, top - lift - 1, x, top + 0.5 - lift * 0.4);
      c.lineTo(x, bot - lift * 0.3);
      c.quadraticCurveTo((50 + x) / 2, bot - lift, 50, bot);
      c.closePath(); c.fill(); c.stroke();
    }
    c.strokeStyle = "rgba(48,53,80,.25)"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(50, top + 2); c.lineTo(50, bot); c.stroke();
  }
  function eating(c, t) {
    arm(c, 28, 63, 35, 79);
    c.fillStyle = "#F97316"; c.beginPath(); c.ellipse(50, 78, 17, 14, 0, 0, PI); c.closePath(); c.fill();
    c.fillStyle = "#FFD6B0"; oval(c, 50, 78.5, 17, 2.5);
    c.fillStyle = "#fff"; oval(c, 50, 76.5, 13, 3.5);
    c.lineWidth = 1.4;
    for (var i = 0; i < 2; i++) {
      var ph = (t * 0.7 + i * 0.5) % 1, x = 72 + i * 6, y = 74 - ph * 14;
      c.strokeStyle = "rgba(255,255,255," + ((1 - ph) * 0.7).toFixed(2) + ")";
      c.beginPath(); c.moveTo(x, y + 6); c.quadraticCurveTo(x + 2.5, y + 3, x, y); c.quadraticCurveTo(x - 2.5, y - 3, x, y - 6); c.stroke();
    }
    var k = spoonK(t), sx = 58 + (51 - 58) * k, sy = 75 + (67.5 - 75) * k, hx = sx + 10, hy = sy + 6;
    c.strokeStyle = "#94A3B8"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(sx + 2, sy + 1); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = "#CBD5E1"; oval(c, sx, sy, 3.2, 2.2);
    if (k > 0.05 && k < 0.98) { c.fillStyle = "#fff"; circle(c, sx, sy - 1.2, 1.6); }
    arm(c, 72, 63, hx, hy);
  }
  function star(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y - s * 2);
    c.quadraticCurveTo(x, y, x + s * 2, y); c.quadraticCurveTo(x, y, x, y + s * 2);
    c.quadraticCurveTo(x, y, x - s * 2, y); c.quadraticCurveTo(x, y, x, y - s * 2); c.fill();
  }
  function wave(c, tt, mood) {
    var ang = (-58 + sin(tt * 7) * 22) * PI / 180;
    arm(c, 73, 57, 73 + cos(ang) * 15, 57 + sin(ang) * 15);
    if (mood === "bye") {
      for (var i = 0; i < 3; i++) {
        var ph = (tt * 0.9 + i / 3) % 1, a = sin(PI * ph);
        c.fillStyle = "rgba(255,214,102," + (a * 0.9).toFixed(2) + ")";
        star(c, 84 + i * 4 - ph * 3, 30 + i * 7 - ph * 6, 1.2 + a * 2);
      }
    }
  }
  function sun(c, tt) {
    c.save(); c.translate(14, 16); c.rotate(tt * 25 * PI / 180);
    c.strokeStyle = "#FFC53D"; c.lineWidth = 1.8;
    for (var i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, 7.5); c.lineTo(0, 10.5); c.stroke(); c.rotate(PI / 4); }
    c.restore();
    c.fillStyle = "#FFC53D"; circle(c, 14, 16, 5.5);
  }
  function exam(c, tt) {
    c.fillStyle = "#fff"; roundRect(c, 35, 72, 65, 88, 1.5);
    c.strokeStyle = "rgba(48,53,80,.33)"; c.lineWidth = 1;
    for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(38, 76 + i * 3.6); c.lineTo(62 - (i === 2 ? 8 : 0), 76 + i * 3.6); c.stroke(); }
    arm(c, 28, 63, 37, 80);
    var px = 46 + sin(tt * 6) * 7, py = 80 + sin(tt * 12) * 0.8;
    c.strokeStyle = "#FFC53D"; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + 9, py - 8); c.stroke();
    c.fillStyle = INK; circle(c, px, py, 1);
    arm(c, 72, 63, px + 8, py - 6);
    var ph = (tt * 0.8) % 1, sy = 40 + ph * 14;
    c.fillStyle = "rgba(125,211,252," + ((1 - ph) * 0.86).toFixed(2) + ")";
    c.beginPath(); c.moveTo(73, sy - 4); c.quadraticCurveTo(76.5, sy + 1, 73, sy + 2); c.quadraticCurveTo(69.5, sy + 1, 73, sy - 4); c.fill();
  }
  function headband(c, tt) {
    c.save(); c.beginPath(); c.arc(50, 58, 28, 0, PI * 2); c.clip();
    c.fillStyle = "#EF4444"; c.fillRect(20, 37, 60, 6.5); c.restore();
    var f = sin(tt * 10) * 3;
    c.strokeStyle = "#EF4444"; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(77, 40); c.lineTo(86, 37 + f); c.stroke();
    c.beginPath(); c.moveTo(77, 41); c.lineTo(85, 45 - f); c.stroke();
  }
  function pompom(c, x, y, tt) {
    var cols = ["#FFC53D", "#FF7AB6", "#FFE08A"];
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * 2 * PI + tt * 2;
      c.fillStyle = cols[i % 3]; circle(c, x + cos(a) * 4.5, y + sin(a) * 4.5, 3.4);
    }
    c.fillStyle = "#FFD166"; circle(c, x, y, 3.6);
  }
  function hat(c, tt) {
    c.save(); c.translate(50, 33); c.rotate(sin(tt * 3) * 4 * PI / 180); c.translate(-50, -33);
    c.fillStyle = "#22C55E"; c.beginPath(); c.moveTo(40, 34); c.lineTo(50, 10); c.lineTo(60, 34); c.closePath(); c.fill();
    c.strokeStyle = "#FFE08A"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(44, 26); c.lineTo(56.5, 26); c.stroke();
    c.beginPath(); c.moveTo(47, 18); c.lineTo(53.5, 18); c.stroke();
    c.fillStyle = "#FF7AB6"; circle(c, 50, 10, 3.4);
    c.restore();
  }
  function confetti(c, tt, back) {
    var cols = ["#FF7AB6", "#FFC53D", "#22D3EE", "#A3E635", "#FFFFFF"];
    for (var i = 0; i < 14; i++) {
      if ((i % 2 === 0) !== back) continue;
      var x = (i * 37 % 100) + sin(tt * 2 + i) * 3, y = ((tt * 22 + i * 17) % 110) - 8;
      c.save(); c.translate(x, y); c.rotate((tt * 90 + i * 40) * PI / 180);
      c.fillStyle = cols[i % cols.length]; c.fillRect(-1.6, -0.9, 3.2, 1.8); c.restore();
    }
  }
  // ---------- คริสต์มาส: ปั้นตุ๊กตาหิมะ / ปาลูกหิมะ / ถือของขวัญ ----------
  function xmas(self, c, mood, tt, t, ts) {
    var manualK = (ts - self.throwAt) / 1100, cyc = tt % 15, round = Math.floor(tt / 15), sleep = mood === "sleep";
    var throwK = -1, throwId = null;
    if (manualK >= 0 && manualK <= 1) { throwK = manualK; throwId = "m" + self.throwAt; }
    else if (!sleep && cyc >= 6 && cyc <= 7.1) { throwK = (cyc - 6) / 1.1; throwId = round + "a"; }
    else if (!sleep && cyc >= 8.2 && cyc <= 9.3) { throwK = (cyc - 8.2) / 1.1; throwId = round + "b"; }
    var action = throwK >= 0 ? 2 : sleep ? 0 : cyc < 6 ? 1 : cyc >= 10.5 ? 3 : 4;
    if (throwK >= 0.55 && throwId !== self.lastFired) { self.lastFired = throwId; if (self.onThrow) setTimeout(self.onThrow, 0); }
    snowman(c, action === 1 ? cyc / 6 : 1);
    c.save(); c.translate(9, 0);
    c.fillStyle = DARK; oval(c, 39.5, 86, 6.5, 4); oval(c, 60.5, 86, 6.5, 4);
    if (action === 0) { arm(c, 27, 62, 23, 72); arm(c, 73, 62, 77, 72); }
    else if (action === 1) arm(c, 27, 62, 14 + sin(tt * 8) * 2, 70 + Math.abs(sin(tt * 8)) * 3);
    body(c); scarf(c, tt); face(c, mood, tt, t); santaHat(c, tt);
    if (action === 2) throwArm(c, throwK);
    else if (action === 3) giftBox(c, tt);
    else if (action === 4) { arm(c, 73, 62, 79, 70); sball(c, 80, 70, 4, 1); }
    else if (action === 0) zzz(c, tt);
    c.restore();
  }
  function santaHat(c, tt) {
    var sw = sin(tt * 2.2) * 3;
    c.fillStyle = "#D7263D"; c.beginPath(); c.moveTo(31, 37); c.bezierCurveTo(36, 18, 52, 10, 66 + sw, 14); c.quadraticCurveTo(72 + sw, 20, 70, 37); c.closePath(); c.fill();
    c.fillStyle = "rgba(0,0,0,.2)"; oval(c, 62.5, 28.5, 7.5, 8.5);
    c.fillStyle = "#fff"; c.beginPath(); c.roundRect ? c.roundRect(28, 32, 44, 9, 5) : c.rect(28, 32, 44, 9); c.fill();
    circle(c, 67 + sw, 13.5, 4.3);
  }
  function scarf(c, tt) {
    c.fillStyle = "#1F8A70"; c.beginPath(); c.roundRect ? c.roundRect(28, 70, 44, 7.5, 4) : c.rect(28, 70, 44, 7.5); c.fill();
    c.save(); c.translate(62, 76); c.rotate(sin(tt * 3) * 6 * PI / 180); c.translate(-62, -76);
    c.fillRect(58, 75, 8, 15); c.fillStyle = "#EAF4F1"; c.fillRect(58, 81, 8, 1.6); c.fillRect(58, 85.5, 8, 1.5); c.restore();
    c.fillStyle = "#EAF4F1"; c.fillRect(38, 70, 2, 7.5); c.fillRect(46, 70, 2, 7.5);
  }
  function sball(c, x, y, r, a) {
    c.fillStyle = "rgba(255,255,255," + a + ")"; circle(c, x, y, r);
    c.fillStyle = "rgba(120,160,200," + (a / 3) + ")"; circle(c, x + r * 0.3, y + r * 0.3, r * 0.55);
  }
  function throwArm(c, k) {
    var deg = k < 0.55 ? 20 + (-160) * ease(k / 0.55) : -140 + 190 * ease((k - 0.55) / 0.25);
    var rad = deg * PI / 180, hx = 73 + cos(rad) * 15, hy = 60 + sin(rad) * 15;
    arm(c, 73, 60, hx, hy);
    if (k < 0.55) sball(c, hx, hy - 3, 4.5, 1);
    else { var kk = Math.min(1, (k - 0.55) / 0.45); sball(c, hx + (41 - hx) * kk, hy + (40 - hy) * kk - sin(kk * PI) * 10, 4.5 + kk * 14, 1 - kk * 0.85); }
  }
  function giftBox(c, tt) {
    var bob = -Math.abs(sin(tt * 3)) * 2;
    arm(c, 30, 64, 41, 76 + bob); arm(c, 70, 64, 59, 76 + bob);
    c.fillStyle = "#D7263D"; c.fillRect(39, 72 + bob, 22, 17);
    c.fillStyle = "#FFD166"; c.fillRect(48.5, 72 + bob, 3, 17); c.fillRect(39, 78 + bob, 22, 3);
    circle(c, 46.5, 70.5 + bob, 2.8); circle(c, 53.5, 70.5 + bob, 2.8);
    var sp = (tt * 2) % 1; c.fillStyle = "rgba(255,236,160," + (1 - sp) + ")"; circle(c, 64, 70 - sp * 10 + bob, 1.6);
  }
  function snowman(c, k) {
    function part(a, b) { return ease((k - a) / (b - a)); }
    var b1 = part(0, 0.25), b2 = part(0.25, 0.45), b3 = part(0.45, 0.6), det = part(0.6, 0.78), x = 12;
    c.fillStyle = "rgba(0,0,0,.15)"; oval(c, x, 92, 9, 2);
    function ball(cy, r, p) { if (p <= 0) return; c.fillStyle = "#fff"; circle(c, x, cy + (1 - p) * 4, r * p); c.fillStyle = "rgba(91,141,184,.16)"; circle(c, x + r * 0.35 * p, cy + r * 0.3 * p, r * 0.6 * p); }
    ball(85, 7.5, b1); ball(73.5, 5.6, b2); ball(64.5, 4.4, b3);
    if (det > 0) {
      c.globalAlpha = det;
      c.fillStyle = INK; circle(c, x - 1.5, 63.8, 0.7); circle(c, x + 1.5, 63.8, 0.7); circle(c, x, 72, 0.8); circle(c, x, 75, 0.8);
      c.fillStyle = "#FF8C28"; c.beginPath(); c.moveTo(x, 65); c.lineTo(x + 4.5 * det, 65.8); c.lineTo(x, 66.5); c.closePath(); c.fill();
      c.strokeStyle = "#6E4628"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x - 5, 72); c.lineTo(x - 5 - 5 * det, 68); c.stroke();
      c.beginPath(); c.moveTo(x + 5, 72); c.lineTo(x + 5 + 4 * det, 68.5); c.stroke();
      c.fillStyle = "#D7263D"; c.beginPath(); c.arc(x, 62.5, 4, PI, 2 * PI); c.fill();
      c.fillStyle = "#fff"; circle(c, x, 58.6, 1.2);
      c.globalAlpha = 1;
    }
  }

  // ---------- หิมะตก + ลูกหิมะแตกใส่จอ ----------
  var Snow = { cv: null, ctx: null, flakes: [], splats: [], on: false, last: 0 };
  Snow.start = function () {
    if (Snow.on) return;
    Snow.on = true;
    if (!Snow.cv) { Snow.cv = document.createElement("canvas"); Snow.cv.className = "snowfx"; Snow.ctx = Snow.cv.getContext("2d"); }
    document.body.appendChild(Snow.cv);
    Snow.last = 0;
    requestAnimationFrame(Snow.loop);
  };
  Snow.stop = function () { Snow.on = false; if (Snow.cv && Snow.cv.parentNode) Snow.cv.parentNode.removeChild(Snow.cv); };
  Snow.splat = function (fx, fy) {
    if (!Snow.on) return;
    var w = innerWidth, h = innerHeight;
    Snow.splats.push({ x: w * (0.2 + Math.random() * 0.6), y: h * (0.25 + Math.random() * 0.45), fx: fx, fy: fy, t0: performance.now(), seed: Math.random() * 1e6 });
    if (Snow.splats.length > 6) Snow.splats.shift();
  };
  Snow.loop = function (ts) {
    if (!Snow.on) return;
    requestAnimationFrame(Snow.loop);
    if (document.hidden) return;
    var cv = Snow.cv, c = Snow.ctx, dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var dt = Snow.last ? Math.min(0.05, (ts - Snow.last) / 1000) : 0; Snow.last = ts;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    if (!Snow.flakes.length) for (var i = 0; i < 60; i++) Snow.flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.6, sp: 22 + Math.random() * 40, dr: 6 + Math.random() * 14, ph: Math.random() * 6.28 });
    var tt = ts / 1000;
    Snow.flakes.forEach(function (f) {
      f.y += f.sp * dt * (f.r / 2.5);
      if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
      c.fillStyle = "rgba(255,255,255," + Math.min(0.92, 0.47 + f.r * 0.15) + ")";
      c.beginPath(); c.arc(f.x + sin(tt * 0.8 + f.ph) * f.dr, f.y, f.r, 0, PI * 2); c.fill();
    });
    Snow.splats = Snow.splats.filter(function (s) { return (ts - s.t0) / 1000 < 4.6; });
    Snow.splats.forEach(function (s) {
      var age = (ts - s.t0) / 1000;
      if (age < 0.38) {
        var k = age / 0.38, x = s.fx + (s.x - s.fx) * k, y = s.fy + (s.y - s.fy) * k - sin(k * PI) * 60, r = 6 + k * k * 34;
        var g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r * 1.2); g.addColorStop(0, "#fff"); g.addColorStop(1, "#C9DEEE");
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill();
      } else {
        var a = age < 3.2 ? 1 : Math.max(0, 1 - (age - 3.2) / 1.4), pop = Math.min(1, (age - 0.38) / 0.12), slide = (age - 0.38) * 7;
        splat(c, s.x, s.y + slide, 46, s.seed, a, pop);
      }
    });
  };
  function splat(c, x, y, r, seed, a, pop) {
    var rnd = seed; function R() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
    var rs = r * (0.7 + 0.3 * pop);
    c.fillStyle = "rgba(40,80,120," + a * 0.25 + ")"; c.beginPath(); c.arc(x + 3, y + 4, rs, 0, PI * 2); c.fill();
    c.fillStyle = "rgba(245,250,255," + a + ")";
    c.beginPath(); c.arc(x, y, rs, 0, PI * 2); c.fill();
    for (var i = 0; i < 10; i++) { var an = R() * 6.28, d = rs * (0.8 + R() * 0.75) * pop; c.beginPath(); c.arc(x + cos(an) * d, y + sin(an) * d, rs * (0.12 + R() * 0.22), 0, PI * 2); c.fill(); }
    for (var j = 0; j < 3; j++) { var dx = (R() * 2 - 1) * rs * 0.7, len = rs * (0.4 + R() * 0.6) * pop; c.fillRect(x + dx - rs * 0.1, y, rs * 0.2, rs * 0.6 + len); }
    c.fillStyle = "rgba(255,255,255," + a * 0.9 + ")"; c.beginPath(); c.arc(x - rs * 0.35, y - rs * 0.35, rs * 0.22, 0, PI * 2); c.fill();
  }
  window.SnowFX = Snow;

  // ---------- ชุดผีฮาโลวีน ----------
  function ghost(c, mood, tt, t) {
    bat(c, 16 + sin(tt * 0.9) * 6, 22 + sin(tt * 1.7) * 4, 7, tt * 13);
    bat(c, 84 + sin(tt * 1.1 + 2) * 5, 16 + sin(tt * 1.4 + 1) * 3, 5, tt * 15 + 1);
    c.beginPath();
    c.moveTo(21, 86); c.lineTo(22, 58); c.bezierCurveTo(22, 22, 78, 22, 78, 58); c.lineTo(79, 86);
    for (var k = 0; k < 4; k++) {
      var x1 = 79 - k * 14.5, x2 = x1 - 14.5;
      c.quadraticCurveTo((x1 + x2) / 2, 93 + sin(tt * 3.2 + k * 1.3) * 2.2, x2, 86 + sin(tt * 3.2 + k + 0.7) * 0.8);
    }
    c.closePath();
    var g = c.createLinearGradient(50, 26, 50, 92);
    g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#DCD5F0");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "rgba(63,43,176,.12)"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(31, 72); c.lineTo(29, 85); c.stroke();
    c.beginPath(); c.moveTo(69, 72); c.lineTo(71, 85); c.stroke();
    c.fillStyle = "rgba(255,255,255,.4)"; oval(c, 38, 39, 8, 6);
    antenna(c, tt);
    c.fillStyle = "#221A45"; oval(c, 41, 54, 7.5, 8); oval(c, 59, 54, 7.5, 8);
    face(c, mood, tt, t);
    var wv = sin(tt * 5) * 5;
    sleeve(c, 25, 63, 14, 52 + wv);
    sleeve(c, 75, 64, 82, 70);
    pail(c, 83, 70, tt);
    if (mood === "sleep") zzz(c, tt);
    if (mood === "party") confetti(c, tt, false);
  }
  function sleeve(c, x1, y1, x2, y2) {
    c.strokeStyle = "#EDE8F8"; c.lineWidth = 7;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.fillStyle = "#F6F3FC"; circle(c, x2, y2, 4.2);
  }
  function pail(c, hx, hy, tt) {
    c.save(); c.translate(hx, hy); c.rotate(sin(tt * 2.4) * 9 * PI / 180); c.translate(-hx, -hy);
    var cx = hx, cy = hy + 11, hop = Math.abs(sin(tt * 3)) * 1.6;
    c.strokeStyle = "#3B2A1A"; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(cx, (hy - 1 + cy + 2) / 2, 7, (cy + 3 - hy) / 2, 0, PI, 2 * PI); c.stroke();
    c.fillStyle = "#FF7AB6"; circle(c, cx - 3.5, cy - 5.5 - hop, 2.6);
    c.fillStyle = "#22D3EE"; circle(c, cx + 2.5, cy - 6 - hop * 0.6, 2.4);
    c.fillStyle = "#A3E635"; circle(c, cx + 0.2, cy - 7.6 - hop * 1.2, 2.2);
    c.strokeStyle = "#fff"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx + 4.5, cy - 4); c.lineTo(cx + 6.5, cy - 12 - hop); c.stroke();
    c.fillStyle = "#FFC53D"; circle(c, cx + 6.8, cy - 13.5 - hop, 2.6);
    c.fillStyle = "#F97316"; oval(c, cx, cy + 0.75, 8.5, 6.25);
    c.fillStyle = "#EA580C"; oval(c, cx, cy + 0.75, 3, 6.25);
    c.fillStyle = "#C2410C"; oval(c, cx, cy - 5, 8.5, 1.5);
    c.fillStyle = "#3B1300";
    c.beginPath();
    c.moveTo(cx - 5.2, cy + 0.5); c.lineTo(cx - 3.4, cy - 2.2); c.lineTo(cx - 1.6, cy + 0.5); c.closePath();
    c.moveTo(cx + 5.2, cy + 0.5); c.lineTo(cx + 3.4, cy - 2.2); c.lineTo(cx + 1.6, cy + 0.5); c.closePath();
    c.moveTo(cx - 4.5, cy + 2.4); c.quadraticCurveTo(cx, cy + 7, cx + 4.5, cy + 2.4); c.quadraticCurveTo(cx, cy + 4.2, cx - 4.5, cy + 2.4); c.closePath();
    c.fill();
    c.restore();
  }
  function bat(c, cx, cy, s, ft) {
    var f = sin(ft) * 0.55;
    c.fillStyle = "rgba(32,18,56,.9)";
    c.beginPath();
    c.moveTo(cx, cy);
    c.quadraticCurveTo(cx - s * 0.5, cy - s * (0.5 + f), cx - s, cy - s * (0.15 + f));
    c.quadraticCurveTo(cx - s * 0.7, cy + s * 0.1, cx - s * 0.45, cy + s * 0.2);
    c.quadraticCurveTo(cx - s * 0.25, cy + s * 0.05, cx, cy + s * 0.32);
    c.quadraticCurveTo(cx + s * 0.25, cy + s * 0.05, cx + s * 0.45, cy + s * 0.2);
    c.quadraticCurveTo(cx + s * 0.7, cy + s * 0.1, cx + s, cy - s * (0.15 + f));
    c.quadraticCurveTo(cx + s * 0.5, cy - s * (0.5 + f), cx, cy);
    c.closePath(); c.fill();
    c.fillStyle = "#FFD166"; circle(c, cx - s * 0.12, cy + s * 0.05, s * 0.07); circle(c, cx + s * 0.12, cy + s * 0.05, s * 0.07);
  }
  // ================= ปีใหม่: แตรปาร์ตี้ / ไฟเย็น / กระโดดโปรยกระดาษสี =================
  function nyDraw(self, c, mood, tt, t, ts) {
    var manualK = (ts - self.throwAt) / 1600, cyc = tt % 12, round = Math.floor(tt / 12), sleep = mood === "sleep";
    var manual = manualK >= 0 && manualK <= 1;
    var action = manual ? 2 : sleep ? 0 : cyc < 4 ? 1 : cyc < 8 ? 3 : 2;
    var k2 = manual ? manualK : (cyc - 8) / 4;
    if (action === 2 && k2 >= 0.15) {
      var id = manual ? "m" + self.throwAt : "r" + round;
      if (id !== self.lastFired) { self.lastFired = id; if (self.onThrow) setTimeout(self.onThrow, 0); }
    }
    var hop = action === 2 ? -Math.abs(sin(k2 * PI * 4)) * 6 : 0;
    if (action === 2) confetti(c, tt * 1.6, true);
    c.save(); c.translate(0, hop);
    c.fillStyle = DARK; oval(c, 39.5, 86, 6.5, 4); oval(c, 60.5, 86, 6.5, 4);
    if (action === 0) { arm(c, 27, 62, 23, 72); arm(c, 73, 62, 77, 72); }
    else if (action === 1) arm(c, 27, 62, 21, 73);
    else if (action === 2) { var sh = sin(tt * 11) * 4; arm(c, 27, 58, 13 + sh, 38); arm(c, 73, 58, 87 - sh, 38); }
    else arm(c, 27, 62, 22, 70);
    body(c); bowTie(c, tt); face(c, mood, tt, t);
    if (action === 2) starGlasses(c, k2);
    partyHat(c, tt, sleep);
    if (action === 0) zzz(c, tt);
    else if (action === 1) partyHorn(c, cyc);
    else if (action === 3) sparkler(c, tt);
    else confetti(c, tt * 1.6, false);
    c.restore();
  }
  function bowTie(c, tt) {
    var w = 1 + sin(tt * 4) * 0.06;
    c.fillStyle = "#FBBF24"; c.beginPath();
    c.moveTo(50, 77); c.lineTo(50 - 7 * w, 73); c.lineTo(50 - 7 * w, 81); c.closePath();
    c.moveTo(50, 77); c.lineTo(50 + 7 * w, 73); c.lineTo(50 + 7 * w, 81); c.closePath(); c.fill();
    c.fillStyle = "#D97706"; circle(c, 50, 77, 2.2);
  }
  function rot(c, deg, x, y) { c.translate(x, y); c.rotate(deg * PI / 180); c.translate(-x, -y); }
  function partyHat(c, tt, sleep) {
    c.save(); rot(c, sleep ? 18 : 12 + sin(tt * 3) * 4, 56, 34);
    var g = c.createLinearGradient(45, 8, 69, 35); g.addColorStop(0, "#A855F7"); g.addColorStop(1, "#6D28D9");
    c.fillStyle = g; c.beginPath(); c.moveTo(45, 35); c.lineTo(57, 8); c.lineTo(69, 35); c.closePath(); c.fill();
    c.fillStyle = "#FDE047"; star(c, 57, 26, 1.6); star(c, 53, 31, 1.1); star(c, 61, 31, 1.1); star(c, 57, 18, 1.1);
    c.fillStyle = "#FBBF24"; roundRect(c, 43.5, 33, 70.5, 37.5, 2);
    var cols = ["#F472B6", "#FDE047", "#67E8F9"];
    for (var i = 0; i < 6; i++) { var a = i / 6 * 2 * PI + tt * 3; c.fillStyle = cols[i % 3]; circle(c, 57 + cos(a) * 2.6, 8 + sin(a) * 2.6, 2.2); }
    c.restore();
  }
  function bigStar(c, cx, cy, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 === 0 ? r : r * 0.5; if (i === 0) c.moveTo(cx + cos(a) * rr, cy + sin(a) * rr); else c.lineTo(cx + cos(a) * rr, cy + sin(a) * rr); }
    c.closePath(); c.fill();
  }
  function starGlasses(c, k) {
    var y = 30 + 22 * ease((k - 0.05) / 0.15);
    c.strokeStyle = "#FBBF24"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(45, y); c.lineTo(55, y); c.stroke();
    [40.5, 59.5].forEach(function (cx) {
      c.fillStyle = "#FBBF24"; bigStar(c, cx, y, 8.2);
      c.fillStyle = "rgba(236,72,153,.9)"; bigStar(c, cx, y, 6.2);
      c.fillStyle = "rgba(255,255,255,.53)"; circle(c, cx - 2, y - 2, 1.3);
    });
  }
  function partyHorn(c, cyc) {
    var e = Math.abs(sin(cyc * PI * 0.75)); if (e <= 0.25) e = 0;
    c.fillStyle = "rgba(255,143,177,.33)"; circle(c, 37, 63, 4.5 + e * 1.5); circle(c, 63, 63, 4.5 + e * 1.5);
    arm(c, 73, 62, 58, 69);
    var len = 3 + 26 * e, x = 52, i = 0, endX = 52 + len;
    c.lineWidth = 4.4; c.lineCap = "round";
    while (x < endX) {
      var nx = Math.min(x + 3, endX);
      c.strokeStyle = i % 2 === 0 ? "#F472B6" : "#FDE047";
      c.beginPath(); c.moveTo(x, 66 - (x - 52) * 0.25); c.lineTo(nx, 66 - (nx - 52) * 0.25); c.stroke();
      x = nx; i++;
    }
    var curl = 1.6 + (1 - e) * 3.6;
    c.strokeStyle = "#F472B6"; c.lineWidth = 2.6;
    c.beginPath(); c.arc(endX + curl * 0.6, 66 - len * 0.25 - curl * 0.6, curl, 0, PI * 2); c.stroke();
    c.fillStyle = "#7C3AED"; roundRect(c, 48, 64.2, 53.5, 67.8, 1.2);
    if (e > 0.6) { c.fillStyle = "rgba(255,236,160," + ((e - 0.6) / 0.4 * 0.9).toFixed(2) + ")"; star(c, 88, 52 - e * 6, 1.6); star(c, 92, 58 - e * 4, 1.1); }
  }
  function sparkler(c, tt) {
    var hx = 83 + cos(tt * 4.2) * 5, hy = 40 + sin(tt * 4.2) * 5;
    arm(c, 73, 58, hx, hy);
    var tx = hx + 4, ty = hy - 13;
    c.strokeStyle = "#9CA3AF"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
    var g = c.createRadialGradient(tx, ty, 0, tx, ty, 9); g.addColorStop(0, "rgba(255,243,176,.67)"); g.addColorStop(1, "rgba(255,243,176,0)");
    c.fillStyle = g; circle(c, tx, ty, 9);
    c.lineWidth = 0.9;
    for (var i = 0; i < 14; i++) {
      var seed = Math.floor(tt * 30) * 31 + i * 17, a = (seed * 0.618 % 1) * 2 * PI, l = 3 + ((seed * 0.381) % 1) * 7;
      c.strokeStyle = i % 3 === 0 ? "#fff" : "#FDE047";
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + cos(a) * l, ty + sin(a) * l); c.stroke();
    }
    c.fillStyle = "#fff"; circle(c, tx, ty, 1.4);
  }

  // ================= ตรุษจีน: ชุดจีน · ไหว้ขอพร · ชูอั่งเปา · เชิดสิงโต =================
  function cnyDraw(self, c, mood, tt, t, ts) {
    var manualK = (ts - self.throwAt) / 1400, cyc = tt % 14, sleep = mood === "sleep";
    var manual = manualK >= 0 && manualK <= 1;
    var action = manual ? 2 : sleep ? 0 : cyc < 5 ? 1 : cyc < 9 ? 2 : 3;
    if (manualK >= 0.35 && manualK <= 1 && self.lastFired !== "p" + self.throwAt) { self.lastFired = "p" + self.throwAt; if (self.onThrow) setTimeout(self.onThrow, 0); }
    c.save();
    if (action === 1) rot(c, Math.abs(sin(tt * 3.2)) * 7, 50, 90);
    c.fillStyle = "#1F1B2E"; oval(c, 39.5, 86, 6.5, 4); oval(c, 60.5, 86, 6.5, 4);
    if (action === 0) { arm(c, 27, 62, 23, 72); arm(c, 73, 62, 77, 72); }
    else if (action === 2) arm(c, 27, 62, 20, 71);
    body(c); jacket(c);
    if (action === 3) { lion(c, tt); c.restore(); return; }
    face(c, mood, tt, t); cap(c);
    if (action === 0) zzz(c, tt);
    else if (action === 1) {
      arm(c, 27, 62, 46.5, 73); arm(c, 73, 62, 53.5, 73);
      c.fillStyle = "#DC2626"; circle(c, 46.5, 73, 2.2); circle(c, 53.5, 73, 2.2);
      var sp = (tt * 1.6) % 1; c.fillStyle = "rgba(253,224,71," + (1 - sp) + ")";
      star(c, 30 - sp * 6, 40 - sp * 10, 2); star(c, 70 + sp * 6, 40 - sp * 10, 2);
    } else {
      arm(c, 73, 60, 82, 44);
      c.save(); rot(c, sin(tt * 14) * 9, 84, 40);
      c.fillStyle = "#DC2626"; roundRect(c, 78, 30, 90, 46, 1.6);
      c.fillStyle = "#B91C1C"; c.beginPath(); c.moveTo(78, 30); c.lineTo(90, 30); c.lineTo(84, 35); c.closePath(); c.fill();
      c.fillStyle = "#FBBF24"; circle(c, 84, 39.5, 3.2);
      c.fillStyle = "#B91C1C"; c.font = "bold 4.2px sans-serif"; c.textAlign = "center"; c.fillText("福", 84, 41);
      c.restore();
      var s2 = (tt * 2.2) % 1; c.fillStyle = "rgba(253,224,71," + (1 - s2) + ")"; star(c, 92, 30 - s2 * 8, 1.8);
    }
    c.restore();
  }
  function jacket(c) {
    c.save(); c.beginPath(); c.arc(50, 58, 28, 0, PI * 2); c.clip();
    var g = c.createLinearGradient(50, 68, 50, 88); g.addColorStop(0, "#E11D2A"); g.addColorStop(1, "#9F1218");
    c.fillStyle = g; c.beginPath(); c.moveTo(18, 72); c.quadraticCurveTo(50, 64, 82, 72); c.lineTo(82, 92); c.lineTo(18, 92); c.closePath(); c.fill();
    c.strokeStyle = "rgba(251,191,36,.4)"; c.lineWidth = 0.8;
    c.beginPath(); c.arc(34, 80, 2.6, 0, PI * 2); c.stroke(); c.beginPath(); c.arc(66, 80, 2.6, 0, PI * 2); c.stroke();
    c.restore();
    c.strokeStyle = "#FBBF24"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(23, 72.2); c.quadraticCurveTo(50, 64.2, 77, 72.2); c.stroke();
    c.lineWidth = 1.3;
    [73.5, 78, 82.5].forEach(function (y) {
      c.beginPath(); c.moveTo(46.5, y); c.lineTo(53.5, y); c.stroke();
      c.fillStyle = "#FBBF24"; circle(c, 46.5, y, 1.1); circle(c, 53.5, y, 1.1);
    });
  }
  function cap(c) {
    c.fillStyle = "#1F1B2E"; c.beginPath(); c.ellipse(50, 39.5, 18.5, 12.5, 0, PI, 2 * PI); c.closePath(); c.fill();
    c.strokeStyle = "rgba(59,51,85,.33)"; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(50, 27.5); c.lineTo(50, 39.5); c.moveTo(40, 30); c.lineTo(42.5, 39.5); c.moveTo(60, 30); c.lineTo(57.5, 39.5); c.stroke();
    c.fillStyle = "#FBBF24"; roundRect(c, 31, 37.5, 69, 41, 1.5);
    c.fillStyle = "#DC2626"; circle(c, 50, 26.5, 3);
  }
  function lion(c, tt) {
    c.save(); c.translate(0, -Math.abs(sin(tt * 3)) * 3); rot(c, sin(tt * 5) * 7, 50, 50);
    c.fillStyle = "#FFF7E8";
    for (var i = 0; i < 16; i++) { var a = i / 16 * 2 * PI; circle(c, 50 + cos(a) * 29, 38 + sin(a) * 24, 5.2); }
    var g = c.createLinearGradient(50, 14, 50, 62); g.addColorStop(0, "#FF3B30"); g.addColorStop(1, "#C2410C");
    c.fillStyle = g; roundRect(c, 21, 14, 79, 62, 18);
    c.strokeStyle = "#FBBF24"; c.lineWidth = 2; c.beginPath();
    if (c.roundRect) c.roundRect(24, 17, 52, 42, 15); else c.rect(24, 17, 52, 42); c.stroke();
    c.fillStyle = "#22C55E"; c.beginPath(); c.moveTo(46, 16); c.lineTo(50, 5); c.lineTo(54, 16); c.closePath(); c.fill();
    c.fillStyle = "#E5E7EB"; circle(c, 50, 24, 3.4); c.fillStyle = "rgba(255,255,255,.6)"; circle(c, 49, 23, 1.2);
    var bl = (tt * 1.3) % 1, blink = bl < 0.18 ? sin(bl / 0.18 * PI) : 0;
    [37, 63].forEach(function (cx) {
      c.fillStyle = "#fff"; circle(c, cx, 34, 7.5);
      c.fillStyle = "#111827"; circle(c, cx + sin(tt * 2) * 1.6, 34.5, 3.6);
      c.fillStyle = "#fff"; circle(c, cx + sin(tt * 2) * 1.6 - 1.2, 33.3, 1.1);
      if (blink > 0) { c.fillStyle = "#EA580C"; c.fillRect(cx - 8, 26, 16, 16 * blink); }
      c.fillStyle = "#FFF7E8"; roundRect(c, cx - 9, 23, cx + 9, 28.5, 3);
    });
    c.fillStyle = "#FBBF24"; oval(c, 50, 43.5, 7, 4.5);
    c.fillStyle = "#B45309"; circle(c, 47, 45, 1.4); circle(c, 53, 45, 1.4);
    var o = (sin(tt * 6) + 1) / 2;
    c.fillStyle = "#7F1D1D"; roundRect(c, 31, 50, 69, 54 + o * 9, 5);
    c.fillStyle = "#F472B6"; oval(c, 50, 53 + o * 6, 8, 1 + o * 2);
    c.fillStyle = "#fff"; for (var j = 0; j < 5; j++) c.fillRect(34 + j * 7, 50, 3, 2.5);
    c.fillStyle = "#FFF7E8"; for (var k = 0; k < 5; k++) circle(c, 36 + k * 7, 57 + o * 9, 3.4);
    c.restore();
    arm(c, 27, 64, 23, 50); arm(c, 73, 64, 77, 50);
  }

  // ================= วันสำคัญ =================
  function heartAt(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
    c.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.fill();
  }
  function floatHearts(c, tt, rgb) {
    for (var i = 0; i < 3; i++) {
      var ph = (tt * 0.5 + i / 3) % 1, a = sin(PI * ph);
      c.fillStyle = "rgba(" + rgb + "," + (a * 0.9).toFixed(2) + ")";
      heartAt(c, 18 + i * 5 + sin(tt * 2 + i) * 2, 40 - ph * 26, 1.6 + a * 1.6);
    }
  }
  function beanieHat(c, tt) {
    var cols = ["#EF4444", "#FBBF24", "#22C55E", "#3B82F6"];
    for (var i = 0; i < 4; i++) {
      c.fillStyle = cols[i]; c.beginPath(); c.moveTo(50, 40);
      c.ellipse(50, 40, 19, 13, 0, PI + i * PI / 4, PI + (i + 1) * PI / 4); c.closePath(); c.fill();
    }
    c.fillStyle = "#1E3A8A"; roundRect(c, 30, 38, 70, 41.5, 1.7);
    c.strokeStyle = "#6B7280"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(50, 27); c.lineTo(50, 21); c.stroke();
    var sw = Math.abs(cos(tt * 18));
    c.fillStyle = "#F472B6"; oval(c, 50, 21, Math.max(0.3, 11 * sw), 1.6);
    c.fillStyle = "#FBBF24"; circle(c, 50, 21, 1.6);
  }
  function special(c, tt, sp) {
    if (sp === "father") {
      floatHearts(c, tt, "250,204,21");
      arm(c, 73, 62, 80, 64);
      c.strokeStyle = "#16A34A"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(80, 64); c.lineTo(83, 40); c.stroke();
      c.save(); rot(c, -30, 81, 54); c.fillStyle = "#22C55E"; oval(c, 85, 54, 4, 2); c.restore();
      c.save(); rot(c, sin(tt * 2) * 4, 83, 40);
      c.fillStyle = "#FACC15";
      for (var i = 0; i < 5; i++) { c.save(); rot(c, i * 72 - 90, 83, 36); oval(c, 83, 32.5, 2, 4.5); c.restore(); }
      c.fillStyle = "#F59E0B"; circle(c, 83, 36, 2); c.restore();
    } else if (sp === "mother") {
      floatHearts(c, tt, "96,165,250");
      arm(c, 73, 62, 80, 66);
      var bob = sin(tt * 2) * 1.2;
      for (var j = 0; j < 14; j++) { var a = j / 14 * 2 * PI; c.fillStyle = j % 4 === 0 ? "#FBCFE8" : "#fff"; circle(c, 82 + cos(a) * 6.5, 56 + bob + sin(a) * 6.5, 1.9); }
      c.fillStyle = "#3B82F6"; roundRect(c, 79.5, 62 + bob, 84.5, 66 + bob, 1); c.fillRect(80.5, 66 + bob, 1.3, 8); c.fillRect(82.6, 66 + bob, 1.3, 6);
    } else if (sp === "child") {
      arm(c, 73, 60, 80, 50);
      var cols = ["#F43F5E", "#3B82F6", "#FBBF24"], pos = [72, 20, 88, 24, 81, 12];
      for (var k = 0; k < 3; k++) {
        var bx = pos[k * 2] + sin(tt * 1.6 + k) * 2, by = pos[k * 2 + 1] + sin(tt * 2.1 + k * 2) * 1.5;
        c.strokeStyle = "rgba(255,255,255,.67)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(80, 50); c.lineTo(bx, by + 6); c.stroke();
        c.fillStyle = cols[k]; oval(c, bx, by, 5, 6);
        c.fillStyle = "rgba(255,255,255,.4)"; oval(c, bx - 2, by - 2.5, 1, 1.5);
      }
    } else if (sp === "teacher") {
      if (tt % 6 < 2.2) {
        arm(c, 27, 64, 47.5, 79); arm(c, 73, 64, 52.5, 79);
        c.fillStyle = "#C9C0FF"; roundRect(c, 46.5, 69, 53.5, 83, 3.4);
        c.strokeStyle = DARK; c.lineWidth = 0.9; c.beginPath(); c.moveTo(50, 70); c.lineTo(50, 82); c.stroke();
      } else {
        arm(c, 73, 64, 74, 76);
        c.save(); c.translate(78, 88); c.scale(1.3, 1.3); c.translate(-78, -88);
        c.fillStyle = "#D97706"; c.beginPath(); c.moveTo(73, 88); c.lineTo(83, 88); c.lineTo(80, 82); c.lineTo(76, 82); c.closePath(); c.fill();
        c.fillStyle = "#FBBF24"; oval(c, 78, 81.2, 10, 2.3);
        c.fillStyle = "#7C3AED"; c.beginPath(); c.moveTo(70, 80); c.lineTo(78, 58); c.lineTo(86, 80); c.closePath(); c.fill();
        c.fillStyle = "#fff";
        for (var r = 0; r < 4; r++) { var yy = 76 - r * 5, half = 6 - r * 1.4; for (var xx = 78 - half; xx <= 78 + half; xx += 2.6) circle(c, xx, yy, 1); }
        c.fillStyle = "#FDE047"; circle(c, 78, 57.5, 2.2);
        c.restore();
      }
    } else if (sp === "valentine") {
      floatHearts(c, tt, "244,63,94");
      var beat = 1 + Math.abs(sin(tt * 4)) * 0.12;
      arm(c, 27, 62, 43, 77); arm(c, 73, 62, 57, 77);
      c.fillStyle = "#E11D48"; heartAt(c, 50, 78, 9 * beat);
      c.fillStyle = "rgba(255,255,255,.4)"; circle(c, 45, 74, 2);
    }
  }

  // ================= วันที่ของเทศกาล =================
  var CNY = { 2026: [1, 17], 2027: [1, 6], 2028: [0, 26], 2029: [1, 13], 2030: [1, 3] };
  function dt(y, m, d) { return new Date(y, m, d); }
  function inR(d, a, b) { return d >= a && d <= b; }
  var Festival = {
    cnyDate: function (y) { var x = CNY[y]; return x ? dt(y, x[0], x[1]) : null; },
    nyYear: function (d) { d = d || new Date(); return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear(); },
    cnyYear: function (d) { d = d || new Date(); var c = Festival.cnyDate(d.getFullYear()); return c && d > dt(c.getFullYear(), c.getMonth(), c.getDate() + 7) ? d.getFullYear() + 1 : d.getFullYear(); },
    themeName: function (m, d) {
      d = d || new Date();
      if (m === "halloween") return "🎃 ฮาโลวีน " + d.getFullYear();
      if (m === "christmas") return "🎄 Christmas " + (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear());
      if (m === "newyear") return "🎆 ปีใหม่ " + Festival.nyYear(d);
      if (m === "cny") return "🧧 ตรุษจีน " + Festival.cnyYear(d);
      return "";
    },
    current: function (d) {
      var y = d.getFullYear(); d = dt(y, d.getMonth(), d.getDate());
      if (inR(d, dt(y, 9, 24), dt(y, 10, 1))) return { mode: "halloween", key: "halloween-" + y };
      if (inR(d, dt(y, 11, 18), dt(y, 11, 26))) return { mode: "christmas", key: "christmas-" + y };
      if (inR(d, dt(y, 11, 27), dt(y, 11, 31)) || inR(d, dt(y, 0, 1), dt(y, 0, 3))) return { mode: "newyear", key: "newyear-" + Festival.nyYear(d) };
      var c = Festival.cnyDate(y);
      if (c && inR(d, dt(y, c.getMonth(), c.getDate() - 3), dt(y, c.getMonth(), c.getDate() + 4))) return { mode: "cny", key: "cny-" + y };
      return null;
    },
    childrensDay: function (y) { var d = dt(y, 0, 1); while (d.getDay() !== 6) d = dt(y, 0, d.getDate() + 1); return dt(y, 0, d.getDate() + 7); },
    special: function (d) {
      var m = d.getMonth(), n = d.getDate();
      if (m === 11 && n === 5) return "father";
      if (m === 7 && n === 12) return "mother";
      if (m === 0 && n === Festival.childrensDay(d.getFullYear()).getDate()) return "child";
      if (m === 0 && n === 16) return "teacher";
      if (m === 1 && n === 14) return "valentine";
      return null;
    },
    SPECIAL: {
      father: { pill: "💛 วันพ่อแห่งชาติ", greet: "สุขสันต์วันพ่อ 💛 กอดพ่อแล้วหรือยัง?", burst: "สุขสันต์วันพ่อ", phrases: ["รักพ่อที่สุดเลย 💛", "ดอกพุทธรักษาให้พ่อ 🌼", "วันนี้ช่วยพ่อทำงานบ้านนะ 🧹", "บอกรักพ่อหรือยัง? 🥰"] },
      mother: { pill: "💙 วันแม่แห่งชาติ", greet: "สุขสันต์วันแม่ 💙 กอดแม่แน่นๆ เลยนะ", burst: "สุขสันต์วันแม่", phrases: ["รักแม่ที่สุดเลย 💙", "มาลัยดอกมะลิให้แม่ 🤍", "วันนี้ช่วยแม่ทำงานบ้านนะ 🧺", "บอกรักแม่หรือยัง? 🥰"] },
      child: { pill: "🎈 วันเด็กแห่งชาติ", greet: "สุขสันต์วันเด็ก! 🎈 เที่ยวให้สนุกนะ", burst: "สุขสันต์วันเด็ก", phrases: ["ไปเที่ยวไหนกันดี 🎠", "ลูกโป่งสวยมั้ย 🎈", "ใบพัดหมุนติ้วๆ 🚁", "เด็กดีต้องตั้งใจเรียนนะ 📚"] },
      teacher: { pill: "🙏 วันครู", greet: "สุขสันต์วันครู 🙏 ขอบคุณคุณครูทุกท่าน", burst: "สุขสันต์วันครู", phrases: ["พานดอกไม้นี้ให้คุณครู 💐", "ขอบคุณครูที่สอนหนูนะ 🙏", "ตั้งใจเรียนเพื่อตอบแทนครู ✏️", "รักคุณครูนะ 💐"] },
      valentine: { pill: "💘 วันวาเลนไทน์", greet: "Happy Valentine's Day 💘 รักเพื่อนๆ นะ", burst: "Happy Valentine", phrases: ["ส่งหัวใจให้เพื่อนๆ 💕", "รักตัวเองด้วยนะ 💖", "ช็อกโกแลตอร่อยมั้ย 🍫", "ยิ้มให้กันเยอะๆ นะ 😊"] }
    },
    greetFor: function (d) {
      var y = d.getFullYear();
      if (d.getMonth() === 0 && d.getDate() <= 3) return { key: "ny" + y, title: "สวัสดีปีใหม่ " + y, sub: "ขอให้มีความสุข เรียนเก่ง สุขภาพแข็งแรงตลอดปี 🎆", kind: "newyear" };
      var c = Festival.cnyDate(y);
      if (c) { var dd = dt(y, d.getMonth(), d.getDate()); if (inR(dd, c, dt(y, c.getMonth(), c.getDate() + 2))) return { key: "cny" + y, title: "ซินเจียยู่อี่ ซินนี้ฮวดใช้", sub: "เฮง เฮง รวย รวย ตลอดปี " + y + " 🧧", kind: "cny" }; }
      var s = Festival.special(d);
      if (!s) return null;
      var S = Festival.SPECIAL[s], g = S.greet, i = g.indexOf(" ");
      return { key: s + y, title: S.burst, sub: i > 0 ? g.slice(i + 1) : S.pill, kind: s };
    }
  };
  window.Festival = Festival;

  // ================= พื้นหลังเทศกาล (วาดครั้งเดียวต่อขนาดจอ) =================
  var BG = { cv: null, mode: "", key: "" };
  BG.set = function (mode) {
    BG.mode = mode;
    if (mode !== "newyear" && mode !== "cny") { if (BG.cv && BG.cv.parentNode) BG.cv.parentNode.removeChild(BG.cv); BG.key = ""; return; }
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { BG.set(BG.mode); }); return; }
    if (!BG.cv) { BG.cv = document.createElement("canvas"); BG.cv.className = "festbg"; window.addEventListener("resize", function () { BG.paint(); }); }
    if (!BG.cv.parentNode) document.body.insertBefore(BG.cv, document.body.firstChild);
    BG.paint();
  };
  BG.paint = function () {
    if (!BG.cv || !BG.cv.parentNode) return;
    var dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = Math.max(innerHeight, screen.height || 0);
    var key = BG.mode + w + "x" + h;
    if (key === BG.key) return;
    BG.key = key;
    BG.cv.width = Math.round(w * dpr); BG.cv.height = Math.round(h * dpr);
    var c = BG.cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var seed = 2027; function R() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function glow(x, y, r, rgba0) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba0); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
    var g;
    if (BG.mode === "newyear") {
      g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#05061A"); g.addColorStop(0.45, "#140F3D"); g.addColorStop(0.8, "#35124F"); g.addColorStop(1, "#5A1A4F");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      glow(w * 0.15, h * 0.1, w * 0.65, "rgba(217,70,239,.25)"); glow(w * 0.85, h * 0.25, w * 0.6, "rgba(251,191,36,.22)"); glow(w * 0.5, h * 0.85, w * 0.9, "rgba(244,114,182,.25)");
      for (var i = 0; i < 70; i++) { c.fillStyle = "rgba(255,248,230," + (0.25 + R() * 0.6).toFixed(2) + ")"; c.beginPath(); c.arc(R() * w, R() * h * 0.7, w * (0.0012 + R() * 0.0025) + 0.3, 0, PI * 2); c.fill(); }
      [[0.22, 0.2, 0.18, "251,191,36"], [0.8, 0.13, 0.14, "244,114,182"], [0.62, 0.36, 0.1, "103,232,249"]].forEach(function (b) {
        var cx = w * b[0], cy = h * b[1], r = w * b[2];
        c.strokeStyle = "rgba(" + b[3] + ",.33)"; c.lineWidth = r * 0.025; c.lineCap = "round";
        for (var k = 0; k < 22; k++) { var a = k / 22 * PI * 2, l = r * (0.75 + R() * 0.25); c.beginPath(); c.moveTo(cx + cos(a) * l * 0.3, cy + sin(a) * l * 0.3); c.lineTo(cx + cos(a) * l, cy + sin(a) * l + l * 0.08); c.stroke(); }
        c.fillStyle = "rgba(" + b[3] + ",.53)"; for (var q = 0; q < 22; q++) { var a2 = q / 22 * PI * 2; c.beginPath(); c.arc(cx + cos(a2) * r, cy + sin(a2) * r + r * 0.1, r * 0.03, 0, PI * 2); c.fill(); }
      });
      var yr = String(Festival.nyYear());
      c.font = "700 " + Math.round(w * 0.36) + "px 'IBM Plex Sans Thai', sans-serif"; c.textAlign = "center";
      g = c.createLinearGradient(0, h * 0.66, 0, h * 0.8); g.addColorStop(0, "rgba(253,230,138,.33)"); g.addColorStop(1, "rgba(244,114,182,.09)");
      c.fillStyle = g; c.fillText(yr, w * 0.5, h * 0.8);
      [[0.16, "#1E1240", 0.35], [0.1, "#0D0820", 0.6]].forEach(function (L) {
        var x = 0, mh = h * L[0];
        while (x < w) {
          var bw = w * (0.06 + R() * 0.08), bh = mh * (0.45 + R() * 0.55);
          c.fillStyle = L[1]; c.fillRect(x, h - bh, bw, bh);
          if (R() < 0.25) c.fillRect(x + bw * 0.45, h - bh - mh * 0.12, bw * 0.1, mh * 0.12);
          var ws = bw / 5;
          for (var yy = h - bh + ws; yy < h - ws; yy += ws * 1.5) for (var xx = x + ws * 0.6; xx < x + bw - ws; xx += ws * 1.3) {
            if (R() < L[2]) { c.fillStyle = R() < 0.5 ? "rgba(253,230,138,.8)" : "rgba(251,207,232,.6)"; c.fillRect(xx, yy, ws * 0.6, ws * 0.7); }
          }
          x += bw + w * 0.004;
        }
      });
    } else {
      g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3D0508"); g.addColorStop(0.55, "#6E0B12"); g.addColorStop(1, "#9B1B1B");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      glow(w * 0.5, h * 0.95, w * 0.9, "rgba(251,191,36,.33)");
      c.strokeStyle = "rgba(251,191,36,.12)"; c.lineWidth = Math.max(1, w * 0.003);
      var st = w / 6, row = 0;
      for (var y2 = st * 0.5; y2 < h; y2 += st * 0.9, row++) for (var x2 = row % 2 === 0 ? st * 0.5 : st; x2 < w + st; x2 += st) {
        c.beginPath(); c.arc(x2, y2, st * 0.22, 0, PI * 2); c.stroke(); c.strokeRect(x2 - st * 0.07, y2 - st * 0.07, st * 0.14, st * 0.14);
      }
      [[0.18, 0.94, 0.2], [0.62, 0.97, 0.26], [0.95, 0.92, 0.16]].forEach(function (k) {
        var cx = w * k[0], cy = h * k[1], s = w * k[2];
        c.fillStyle = "rgba(245,158,11,.4)";
        [[-0.45, 0, 0.35], [0, -0.2, 0.45], [0.45, 0, 0.35]].forEach(function (p) { c.beginPath(); c.arc(cx + p[0] * s, cy + p[1] * s, p[2] * s, 0, PI * 2); c.fill(); });
        c.strokeStyle = "rgba(252,211,77,.6)"; c.lineWidth = s * 0.05;
        c.beginPath(); c.arc(cx, cy - s * 0.2, s * 0.25, 0, PI * 2); c.stroke(); c.beginPath(); c.arc(cx - s * 0.45, cy, s * 0.18, 0, PI * 2); c.stroke();
      });
      // กิ่งเหมย
      var by = h * 0.58;
      c.strokeStyle = "rgba(59,26,18,.8)"; c.lineCap = "round"; c.lineWidth = w * 0.018;
      c.beginPath(); c.moveTo(-w * 0.02, by + w * 0.1); c.bezierCurveTo(w * 0.12, by + w * 0.02, w * 0.2, by - w * 0.08, w * 0.34, by - w * 0.12); c.stroke();
      c.lineWidth = w * 0.009;
      c.beginPath(); c.moveTo(w * 0.15, by - w * 0.02); c.lineTo(w * 0.2, by - w * 0.16); c.moveTo(w * 0.25, by - w * 0.1); c.lineTo(w * 0.3, by - w * 0.02); c.stroke();
      [0.06, 0.06, 0.13, 0, 0.2, -0.16, 0.22, -0.07, 0.3, -0.02, 0.34, -0.12, 0.27, -0.14].forEach(function (v, i, a) {
        if (i % 2) return;
        var fx = w * v, fy = by + w * a[i + 1], s = w * 0.03;
        c.fillStyle = "#FBCFE8"; for (var p = 0; p < 5; p++) { var an = p * 72 * PI / 180; c.beginPath(); c.arc(fx + cos(an) * s * 0.55, fy + sin(an) * s * 0.55, s * 0.5, 0, PI * 2); c.fill(); }
        c.fillStyle = "#F472B6"; c.beginPath(); c.arc(fx, fy, s * 0.35, 0, PI * 2); c.fill();
        c.fillStyle = "#FDE047"; c.beginPath(); c.arc(fx, fy, s * 0.14, 0, PI * 2); c.fill();
      });
      [[0.86, h * 0.06, 0.1], [0.7, h * 0.025, 0.075]].forEach(function (L) {
        var cx = w * L[0], rope = L[1], s = w * L[2], cy = rope + s * 0.55;
        c.fillStyle = "#B45309"; c.fillRect(cx - s * 0.02, 0, s * 0.04, rope);
        c.fillStyle = "#F59E0B"; c.fillRect(cx - s * 0.28, cy - s * 0.62, s * 0.56, s * 0.14); c.fillRect(cx - s * 0.28, cy + s * 0.48, s * 0.56, s * 0.14);
        var lg = c.createRadialGradient(cx - s * 0.15, cy - s * 0.15, 0, cx - s * 0.15, cy - s * 0.15, s * 0.75); lg.addColorStop(0, "#FF4D3D"); lg.addColorStop(1, "#B91C1C");
        c.fillStyle = lg; c.beginPath(); c.ellipse(cx, cy, s * 0.5, s * 0.5, 0, 0, PI * 2); c.fill();
        c.strokeStyle = "rgba(245,158,11,.53)"; c.lineWidth = s * 0.025;
        c.beginPath(); c.ellipse(cx, cy, s * 0.25, s * 0.5, 0, 0, PI * 2); c.moveTo(cx, cy - s * 0.5); c.lineTo(cx, cy + s * 0.5); c.stroke();
        c.fillStyle = "#FDE68A"; c.font = "700 " + Math.round(s * 0.42) + "px sans-serif"; c.textAlign = "center"; c.fillText("福", cx, cy + s * 0.15);
        c.fillStyle = "#DC2626"; for (var t2 = -2; t2 <= 2; t2++) c.fillRect(cx + t2 * s * 0.04 - s * 0.012, cy + s * 0.62, s * 0.024, s * 0.38);
      });
    }
  };
  window.FestBG = BG;

  // ================= ชั้นเอฟเฟกต์: พลุ กลีบดอก ลูกโป่ง หัวใจ อั่งเปา คำอวยพร =================
  var FX = { cv: null, ctx: null, ambient: "", special: null, rockets: [], sparks: [], drifts: [], driftType: 0, paos: [], greet: null, greetAt: 0, last: 0, next: 0, running: false };
  var FWC = ["#FDE047", "#F472B6", "#67E8F9", "#A78BFA", "#86EFAC", "#FB923C", "#FFFFFF"];
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; }
  FX.ensure = function () {
    if (!document.body) return false;
    if (!FX.cv) { FX.cv = document.createElement("canvas"); FX.cv.className = "festfx"; FX.ctx = FX.cv.getContext("2d"); }
    if (!FX.cv.parentNode) document.body.appendChild(FX.cv);
    if (!FX.running) { FX.running = true; FX.last = 0; requestAnimationFrame(FX.loop); }
    return true;
  };
  FX.set = function (ambient, special) {
    FX.ambient = ambient || ""; FX.special = special || null;
    if (FX.ambient || FX.special) { if (!FX.ensure()) document.addEventListener("DOMContentLoaded", function () { FX.set(FX.ambient, FX.special); }); }
  };
  FX.launch = function (fx, fy) {
    if (!FX.ensure()) return;
    var w = innerWidth, h = innerHeight, tx = w * (0.2 + Math.random() * 0.6), ty = h * (0.12 + Math.random() * 0.25), T = 0.9;
    FX.rockets.push({ x: fx, y: fy, vx: (tx - fx) / T, vy: -(fy - ty) / T * 1.35, ty: ty, col: FWC[Math.floor(Math.random() * FWC.length)], big: true });
  };
  FX.angpao = function (fx, fy) { if (!FX.ensure()) return; FX.paos.push({ x: fx, y: fy, t0: performance.now(), seed: Math.floor(Math.random() * 1e6) }); if (FX.paos.length > 4) FX.paos.shift(); };
  FX.showGreet = function (g) { if (!FX.ensure()) return; FX.greet = g; FX.greetAt = performance.now(); };
  function explode(x, y, col, big) {
    var n = big ? 64 : 40, col2 = FWC[Math.floor(Math.random() * FWC.length)], ring = Math.random() < 0.33;
    for (var i = 0; i < n; i++) {
      var a = i / n * PI * 2 + Math.random() * 0.1, sp = (ring ? 1 : Math.sqrt(Math.random())) * (big ? 190 : 140);
      FX.sparks.push({ x: x, y: y, vx: cos(a) * sp, vy: sin(a) * sp, life: 0, max: 1.3 + Math.random() * 0.6, col: i % 3 === 0 ? col2 : col, size: 1.4 + Math.random(), drag: 1.6, grav: 70 });
    }
    for (var j = 0; j < 16; j++) { var a2 = Math.random() * 6.28, s2 = Math.random() * 90; FX.sparks.push({ x: x, y: y, vx: cos(a2) * s2, vy: sin(a2) * s2, life: 0, max: 1.9 + Math.random(), col: "#FFFFFF", size: 1, drag: 1.2, grav: 40, tw: true }); }
    if (FX.sparks.length > 900) FX.sparks.splice(0, FX.sparks.length - 900);
  }
  function driftWant() {
    if (FX.ambient === "cny") return 1;
    if (FX.special === "child") return 2;
    if (FX.special === "valentine" || FX.special === "father" || FX.special === "mother") return 3;
    if (FX.special === "teacher") return 4;
    return 0;
  }
  function newDrift(type, w, h, y) {
    var col;
    if (type === 1) col = Math.random() < 0.25 ? "#FCD34D" : Math.random() < 0.5 ? "#FBCFE8" : "#F9A8D4";
    else if (type === 2) col = ["#F43F5E", "#FBBF24", "#22C55E", "#3B82F6", "#A855F7", "#F97316"][Math.floor(Math.random() * 6)];
    else if (type === 3) col = FX.special === "father" ? (Math.random() < 0.5 ? "#FACC15" : "#FDE68A") : FX.special === "mother" ? (Math.random() < 0.5 ? "#60A5FA" : "#BFDBFE") : (Math.random() < 0.5 ? "#F43F5E" : "#F9A8D4");
    else col = Math.random() < 0.5 ? "#FBBF24" : "#FB923C";
    var size = type === 2 ? 16 + Math.random() * 8 : type === 3 ? 5 + Math.random() * 6 : 3 + Math.random() * 3.5;
    var up = type === 2 || type === 3;
    var vy = (up ? -1 : 1) * (type === 2 ? 24 + Math.random() * 18 : 20 + Math.random() * 30);
    return { x: Math.random() * w, y: up ? h + size * 3 + (y < 0 ? 0 : y) : y, vy: vy, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, rot: Math.random() * 360, spin: (Math.random() - 0.5) * 160, size: size, col: col, type: type };
  }
  function petal(c, x, y, s, r, col) {
    c.save(); c.translate(x, y); c.rotate(r * PI / 180);
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, s, s * 0.6, 0, 0, PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,.33)"; c.beginPath(); c.ellipse(-s * 0.25, -s * 0.15, s * 0.35, s * 0.2, 0, 0, PI * 2); c.fill();
    c.restore();
  }
  function glint(c, x, y, s, ph) { c.fillStyle = "rgba(253,224,71," + (0.35 + 0.65 * Math.abs(sin(ph * 3))).toFixed(2) + ")"; star(c, x, y, s * 0.8); }
  function balloon(c, x, y, s, col, tilt) {
    c.save(); c.translate(x, y + s * 1.2); c.rotate(tilt * PI / 180); c.translate(-x, -(y + s * 1.2));
    c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + s * 1.2); c.quadraticCurveTo(x - s * 0.3, y + s * 2, x + s * 0.1, y + s * 2.8); c.stroke();
    c.fillStyle = hexA(col, 0.9); c.beginPath(); c.ellipse(x, y + s * 0.075, s * 0.85, s * 1.075, 0, 0, PI * 2); c.fill();
    c.beginPath(); c.moveTo(x, y + s * 1.08); c.lineTo(x - s * 0.16, y + s * 1.3); c.lineTo(x + s * 0.16, y + s * 1.3); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(x - s * 0.33, y - s * 0.4, s * 0.17, s * 0.3, 0, 0, PI * 2); c.fill();
    c.restore();
  }
  function heartP(c, x, y, s, col, a) { c.fillStyle = hexA(col, a); heartAt(c, x, y, s); }
  function coin(c, x, y, s, r, a) {
    c.save(); c.translate(x, y); c.scale(Math.max(0.15, Math.abs(cos(r))), 1);
    c.fillStyle = hexA("#F59E0B", a); c.beginPath(); c.arc(0, 0, s, 0, PI * 2); c.fill();
    c.fillStyle = hexA("#FDE047", a); c.beginPath(); c.arc(0, 0, s * 0.8, 0, PI * 2); c.fill();
    c.fillStyle = hexA("#B45309", a); c.fillRect(-s * 0.25, -s * 0.25, s * 0.5, s * 0.5);
    c.restore();
  }
  function envelope(c, cx, cy, s, open) {
    c.fillStyle = "#DC2626"; roundRect(c, cx - s * 0.6, cy - s * 0.85, cx + s * 0.6, cy + s * 0.85, s * 0.1);
    c.fillStyle = "#B91C1C"; c.beginPath(); c.moveTo(cx - s * 0.6, cy - s * 0.85); c.lineTo(cx + s * 0.6, cy - s * 0.85); c.lineTo(cx, cy - s * 0.85 + s * 0.55 * (1 - 2 * open)); c.closePath(); c.fill();
    c.fillStyle = "#FBBF24"; c.beginPath(); c.arc(cx, cy + s * 0.1, s * 0.3, 0, PI * 2); c.fill();
    c.fillStyle = "#B91C1C"; c.font = "700 " + (s * 0.38).toFixed(1) + "px sans-serif"; c.textAlign = "center"; c.fillText("福", cx, cy + s * 0.23);
  }
  function seeded(seed) { var v = seed % 233280; return function () { v = (v * 9301 + 49297) % 233280; return v / 233280; }; }
  var FONT = "'IBM Plex Sans Thai', -apple-system, sans-serif";
  function drawPao(c, p, age, w, h) {
    var R2 = seeded(p.seed), tx = w * 0.5, ty = h * 0.34, s = 30;
    if (age < 0.7) {
      var k = age / 0.7, e = 1 - (1 - k) * (1 - k), x = p.x + (tx - p.x) * e, y = p.y + (ty - p.y) * e - sin(k * PI) * 40;
      c.save(); c.translate(x, y); c.rotate((1 - e) * 3 * PI); envelope(c, 0, 0, s * (0.4 + 0.8 * e), 0); c.restore();
      return;
    }
    var k2 = age - 0.7, fade = age > 2.8 ? Math.max(0, 1 - (age - 2.8) / 0.6) : 1;
    var g = c.createRadialGradient(tx, ty, 0, tx, ty, s * 3.2); g.addColorStop(0, "rgba(253,224,71," + (0.43 * fade).toFixed(2) + ")"); g.addColorStop(1, "rgba(253,224,71,0)");
    c.fillStyle = g; c.beginPath(); c.arc(tx, ty, s * 3.2, 0, PI * 2); c.fill();
    for (var i = 0; i < 14; i++) {
      var a = -PI / 2 + (R2() - 0.5) * 2.6, sp = 150 + R2() * 160;
      coin(c, tx + cos(a) * sp * k2, ty + sin(a) * sp * k2 + 0.5 * 520 * k2 * k2, 7, k2 * 9 + i, fade);
    }
    var pop = 1 + 0.15 * sin(Math.min(k2, 0.5) / 0.5 * PI);
    c.save(); c.translate(tx, ty); c.scale(pop * fade + 1e-4, pop * fade + 1e-4); envelope(c, 0, 0, s * 1.2, Math.min(1, k2 * 3)); c.restore();
    var msg = p.seed % 2 === 0 ? "เฮง เฮง รวย รวย!" : "ซินเจียยู่อี่!", y2 = ty - s * 1.7 - k2 * 12;
    c.font = "700 22px " + FONT; c.textAlign = "center"; c.lineJoin = "round";
    c.strokeStyle = "rgba(127,29,29," + fade + ")"; c.lineWidth = 5; c.strokeText(msg, tx, y2);
    c.fillStyle = "rgba(253,224,71," + fade + ")"; c.fillText(msg, tx, y2);
  }
  function drawGreet(c, g, age, w, h, t) {
    var a = Math.min(Math.min(1, age / 0.5), Math.max(0, Math.min(1, (6.8 - age) / 0.6)));
    c.fillStyle = "rgba(8,4,24," + (0.59 * a).toFixed(2) + ")"; c.fillRect(0, 0, w, h);
    var R2, i;
    if (g.kind === "cny") {
      R2 = seeded(7);
      for (i = 0; i < 26; i++) { var x = R2() * w, sp = 120 + R2() * 160, y = ((age * sp + R2() * h) % (h + 40)) - 20; coin(c, x, y, 6 + R2() * 5, age * 6 + i, a); }
    } else if (g.kind === "child") {
      R2 = seeded(9);
      for (i = 0; i < 10; i++) { var bx = R2() * w, by = h + 60 - age * (90 + R2() * 120) - R2() * 200; balloon(c, bx + sin(age * 1.5 + i) * 10, by, 18 + R2() * 8, ["#F43F5E", "#FBBF24", "#22C55E", "#3B82F6", "#A855F7"][i % 5], 0); }
    } else if (g.kind === "father" || g.kind === "mother" || g.kind === "valentine") {
      var col = g.kind === "father" ? "#FACC15" : g.kind === "mother" ? "#60A5FA" : "#F43F5E";
      R2 = seeded(11);
      for (i = 0; i < 18; i++) { var hx = R2() * w, hy = h + 30 - age * (80 + R2() * 110) - R2() * 260; heartP(c, hx + sin(age * 2 + i) * 8, hy, 7 + R2() * 9, col, 0.86 * a); }
    }
    var pop = age < 0.6 ? 1 + sin(age / 0.6 * PI) * 0.18 - (1 - age / 0.6) * 0.6 : 1 + sin(t * 2.4) * 0.02;
    c.save(); c.translate(w / 2, h * 0.4); c.scale(pop, pop);
    var size = 34; c.font = "700 " + size + "px " + FONT;
    while (c.measureText(g.title).width > w * 0.86 && size > 16) { size--; c.font = "700 " + size + "px " + FONT; }
    c.textAlign = "center"; c.lineJoin = "round";
    c.strokeStyle = g.kind === "cny" ? "rgba(127,29,29," + (0.8 * a) + ")" : "rgba(49,16,90," + (0.8 * a) + ")"; c.lineWidth = 6; c.strokeText(g.title, 0, 0);
    var gg = c.createLinearGradient(0, -size, 0, size * 0.2); gg.addColorStop(0, "#FFF7D6"); gg.addColorStop(0.5, "#FDE047"); gg.addColorStop(1, "#F59E0B");
    c.globalAlpha = a; c.fillStyle = gg; c.fillText(g.title, 0, 0);
    var s2 = 16; c.font = "600 " + s2 + "px " + FONT;
    while (c.measureText(g.sub).width > w * 0.9 && s2 > 11) { s2 -= 0.5; c.font = "600 " + s2 + "px " + FONT; }
    c.fillStyle = "#fff"; c.globalAlpha = 0.94 * a; c.fillText(g.sub, 0, size * 0.95 + s2);
    c.globalAlpha = 1; c.restore();
  }
  FX.loop = function (ts) {
    var cv = FX.cv, c = FX.ctx;
    if (!cv || !cv.parentNode) { FX.running = false; return; }
    var w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    var g = FX.greet, gAge = g ? (ts - FX.greetAt) / 1000 : -1;
    if (g && gAge > 6.8) { FX.greet = g = null; }
    var want = driftWant();
    var active = FX.ambient || want || FX.rockets.length || FX.sparks.length || FX.paos.length || g;
    if (!active) { FX.running = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); return; }
    requestAnimationFrame(FX.loop);
    if (document.hidden) { FX.last = 0; return; }
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var dt2 = FX.last ? Math.min(0.05, (ts - FX.last) / 1000) : 0; FX.last = ts;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var t = ts / 1000;
    var fw = FX.ambient === "newyear" || (g && (g.kind === "newyear" || g.kind === "child" || g.kind === "teacher"));
    if (fw && ts > FX.next) {
      var busy = g && gAge < 5.5;
      FX.next = ts + (busy ? 350 + Math.random() * 350 : 2200 + Math.random() * 2600);
      var ty = h * (0.08 + Math.random() * (busy ? 0.4 : 0.22));
      FX.rockets.push({ x: w * (0.12 + Math.random() * 0.76), y: h + 10, vx: (Math.random() - 0.5) * 30, vy: -Math.sqrt(2 * 60 * (h - ty)) * 1.05, ty: ty, col: FWC[Math.floor(Math.random() * FWC.length)], big: !!busy });
    }
    FX.rockets = FX.rockets.filter(function (r) {
      r.x += r.vx * dt2; r.y += r.vy * dt2; r.vy += 60 * dt2;
      c.fillStyle = "rgba(255,230,180,.8)"; c.beginPath(); c.arc(r.x, r.y, 2.2, 0, PI * 2); c.fill();
      c.fillStyle = "rgba(255,200,120,.35)"; c.beginPath(); c.arc(r.x - r.vx * 0.03, r.y - r.vy * 0.03, 1.6, 0, PI * 2); c.fill();
      if (r.y <= r.ty || r.vy >= 0) { explode(r.x, r.y, r.col, r.big); return false; }
      return true;
    });
    c.lineCap = "round";
    FX.sparks = FX.sparks.filter(function (s) {
      s.life += dt2; if (s.life >= s.max) return false;
      var k = 1 - s.life / s.max, drag = Math.max(0, 1 - s.drag * dt2), px = s.x, py = s.y;
      s.vx *= drag; s.vy = s.vy * drag + s.grav * dt2; s.x += s.vx * dt2; s.y += s.vy * dt2;
      var tw = s.tw ? 0.4 + 0.6 * Math.abs(sin(t * 25 + s.size * 10)) : 1;
      c.strokeStyle = hexA(s.col, k * k * tw); c.lineWidth = s.size;
      c.beginPath(); c.moveTo(px - s.vx * 0.05, py - s.vy * 0.05); c.lineTo(s.x, s.y); c.stroke();
      return true;
    });
    if (want !== FX.driftType) { FX.drifts = []; FX.driftType = want; if (want) { var cnt = want === 1 ? 34 : want === 2 ? 9 : want === 3 ? 14 : 22; for (var i = 0; i < cnt; i++) FX.drifts.push(newDrift(want, w, h, Math.random() * h)); } }
    FX.drifts.forEach(function (f, i) {
      f.y += f.vy * dt2; f.rot += f.spin * dt2;
      var up = f.type === 2 || f.type === 3;
      if ((!up && f.y > h + 20) || (up && f.y < -f.size * 4)) FX.drifts[i] = f = newDrift(f.type, w, h, up ? 0 : -20);
      var x = f.x + sin(t * 0.9 + f.ph) * f.sway;
      if (f.type === 1) { if (f.col === "#FCD34D") glint(c, x, f.y, f.size, t + f.ph); else petal(c, x, f.y, f.size, f.rot, f.col); }
      else if (f.type === 2) balloon(c, x, f.y, f.size, f.col, sin(t * 1.3 + f.ph) * 8);
      else if (f.type === 3) heartP(c, x, f.y, f.size, f.col, 0.67);
      else petal(c, x, f.y, f.size, f.rot, f.col);
    });
    FX.paos = FX.paos.filter(function (p) { var age = (ts - p.t0) / 1000; if (age > 3.4) return false; drawPao(c, p, age, w, h); return true; });
    if (g && gAge >= 0) drawGreet(c, g, gAge, w, h, t);
  };
  window.FestFX = FX;

  function zzz(c, tt) {
    c.textAlign = "center";
    for (var i = 0; i < 3; i++) {
      var ph = (tt * 0.45 + i / 3) % 1;
      c.font = "bold " + (6 + ph * 6).toFixed(1) + "px sans-serif";
      c.fillStyle = "rgba(255,255,255," + ((1 - ph) * 0.9).toFixed(2) + ")";
      c.fillText("z", 72 + ph * 12, 34 - ph * 20);
    }
  }

  window.Mascot = Mascot;
})();
