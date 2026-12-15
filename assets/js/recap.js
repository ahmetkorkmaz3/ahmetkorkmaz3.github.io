// Recap 2026: renders the commit city, charts, count-ups and scroll reveals.
(function () {
  'use strict';

  // Commits per day, 1 Jan to 31 Dec 2026. Data ends on 15 Dec (index 348).
  var DAYS = [0,0,0,0,7,13,16,9,6,0,0,6,4,11,7,3,0,0,5,9,8,4,2,0,0,2,15,10,4,18,0,0,21,4,10,3,5,0,0,8,10,13,3,7,0,1,12,11,9,4,9,0,1,16,8,3,8,1,0,4,6,12,6,12,15,0,0,5,34,43,32,18,37,4,0,28,0,0,0,0,0,0,0,0,18,8,29,7,45,15,2,28,5,64,17,8,11,25,44,18,0,10,17,33,7,7,15,23,0,9,27,6,0,13,0,0,13,16,15,10,0,0,0,9,16,9,9,0,49,0,6,16,18,58,16,3,0,0,0,18,26,16,11,59,10,0,0,0,0,0,0,29,16,33,21,11,0,0,17,22,19,6,0,0,0,18,15,20,21,14,0,0,17,13,28,9,4,0,0,16,11,25,13,15,9,13,21,15,7,4,16,0,0,22,17,0,0,0,0,0,19,17,13,12,11,0,0,8,25,41,67,85,37,48,68,69,88,64,77,30,17,36,76,75,88,92,21,26,55,33,133,47,31,30,5,42,73,34,32,26,40,31,59,61,27,49,38,28,0,32,59,71,40,26,0,63,10,24,39,25,78,40,33,54,63,40,40,47,0,0,81,61,57,31,91,3,38,45,31,80,99,41,0,0,7,20,10,2,8,0,0,7,5,3,4,27,35,0,33,29,5,31,22,0,0,25,26,22,22,12,0,0,26,45,27,37,7,0,0,20,16,9,25,14,0,3,16,50,33,73,58,2,10,5,10,32,16,42,85,22,23,8,44,45,14,54,20,10,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  var LAST = 348;
  var MAX = 133;
  var MONTHS = [['Jan',159],['Feb',167],['Mar',378],['Apr',443],['May',349],['Jun',360],['Jul',475],['Aug',1583],['Sep',1186],['Oct',707],['Nov',583],['Dec',433]];
  var HOURS = [204,79,38,28,18,11,14,34,191,558,574,450,362,562,622,600,610,400,223,252,238,319,226,211];
  var LANGS = [['.tsx',9948],['.ts',9268],['.md',5638],['.json',5083],['.liquid',1465],['.php',1374],['.swift',310]];
  var SESS = [['Under 10 min',612],['10 to 30 min',544],['30 to 60 min',536],['1 to 3 hours',410],['Over 3 hours',56]];
  var TOOLS = [['Shell',11589],['Plan updates',2489],['Browser',1195],['Read files',1055],['Write files',994],['Edit files',906],['Subagents',455]];

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var expo = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  var $ = function (id) { return document.getElementById(id); };

  // ---------- commit city (hero canvas) ----------
  var cv = $('city');
  var cx = cv.getContext('2d');
  var t0 = 0;
  var scan = 0;
  var heroOn = true;
  var pad = new Date(2026, 0, 1).getDay(); // weekday offset so rows are weekdays
  var top10 = DAYS.slice().sort(function (a, b) { return b - a; })[9];

  function drawCity(grow) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = cv.clientWidth;
    var H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);

    var narrow = W < 760;
    var cols = 53;
    var rowShift = narrow ? 0.9 : 0.75;
    var s = (W * (narrow ? 1.5 : 1.04)) / (cols + 6 * rowShift);
    var w = s * 0.74;
    var dx = s * rowShift * 0.55;
    var dy = -s * 0.32;
    var rowGap = s * 0.42;
    var maxH = H * (narrow ? 0.34 : 0.42);
    var ox = narrow ? (W - (cols + 6 * rowShift) * s) * 0.5 - W * 0.1 : (W - (cols + 6 * rowShift) * s) * 0.5;
    var oy = H * (narrow ? 0.5 : 0.6);

    for (var r = 6; r >= 0; r--) {
      for (var c = 0; c < cols; c++) {
        var i = c * 7 + r - pad;
        if (i < 0 || i > 364) continue;
        var v = DAYS[i];
        var future = i > LAST;
        var x = ox + c * s + r * s * rowShift;
        var y = oy - r * rowGap;
        var delay = c / cols * 0.55;
        var g = expo(Math.max(0, Math.min(1, (grow - delay) / 0.6)));
        var h = future ? 1 : Math.max(1.5, Math.sqrt(v / MAX) * maxH * g);
        var hot = v >= top10 && !future;
        var lit = Math.abs(c - scan) < 1.2 && !future;
        var a = future ? 0.12 : v ? 0.35 + 0.65 * Math.sqrt(v / MAX) : 0.16;
        var topC = hot ? '198,255,61' : lit ? '238,241,246' : '92,242,255';

        // side face
        cx.fillStyle = 'rgba(' + topC + ',' + (a * 0.22).toFixed(3) + ')';
        cx.beginPath();
        cx.moveTo(x + w, y); cx.lineTo(x + w + dx, y + dy); cx.lineTo(x + w + dx, y + dy - h); cx.lineTo(x + w, y - h);
        cx.fill();
        // front face
        var gr = cx.createLinearGradient(0, y - h, 0, y);
        gr.addColorStop(0, 'rgba(' + topC + ',' + (a * 0.55).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(' + topC + ',0.02)');
        cx.fillStyle = gr;
        cx.fillRect(x, y - h, w, h);
        // top face
        cx.fillStyle = 'rgba(' + topC + ',' + Math.min(1, a + 0.15).toFixed(3) + ')';
        if (hot && !narrow) { cx.shadowColor = 'rgba(198,255,61,.9)'; cx.shadowBlur = 14; }
        cx.beginPath();
        cx.moveTo(x, y - h); cx.lineTo(x + w, y - h); cx.lineTo(x + w + dx, y + dy - h); cx.lineTo(x + dx, y + dy - h);
        cx.fill();
        cx.shadowBlur = 0;
      }
    }
    // label for the peak day
    if (grow > 1.1) {
      var pi = DAYS.indexOf(MAX) + pad;
      var pc = Math.floor(pi / 7);
      var pr = pi % 7;
      var px = ox + pc * s + pr * s * rowShift + w / 2;
      var py = oy - pr * rowGap - maxH - 14;
      cx.globalAlpha = Math.min(1, (grow - 1.1) * 3);
      cx.strokeStyle = 'rgba(198,255,61,.6)';
      cx.beginPath(); cx.moveTo(px, py + 6); cx.lineTo(px, py + 30); cx.stroke();
      cx.fillStyle = '#c6ff3d';
      cx.font = '600 11px "JetBrains Mono", monospace';
      cx.textAlign = 'center';
      cx.fillText('AUG 19 · 133', px, py);
      cx.globalAlpha = 1;
    }
  }

  function loop(ts) {
    if (!t0) t0 = ts;
    var grow = (ts - t0) / 1600;
    scan = ((ts - t0) / 90) % 70 - 8;
    if (heroOn) drawCity(grow);
    requestAnimationFrame(loop);
  }

  if (reduce) {
    scan = -99;
    drawCity(2);
    new ResizeObserver(function () { drawCity(2); }).observe(cv);
  } else {
    requestAnimationFrame(loop);
    new IntersectionObserver(function (e) { heroOn = e[0].isIntersecting; }).observe($('c-hero'));
  }

  // ---------- months ----------
  var mMax = 1583;
  $('months').innerHTML = MONTHS.map(function (m, i) {
    var pk = m[1] === mMax ? ' class="pk"' : '';
    return '<div' + pk + '><small>' + fmt(m[1]) + '</small><i style="height:' + (m[1] / mMax * 100).toFixed(1) + '%;transition-delay:' + (i * 0.05).toFixed(2) + 's"></i><b>' + m[0] + '</b></div>';
  }).join('');

  // ---------- clock ----------
  var hMax = 622;
  var svg = '<circle r="44"></circle><circle r="146" stroke-dasharray="2 6"></circle>';
  HOURS.forEach(function (v, h) {
    var ang = (h / 24) * Math.PI * 2 - Math.PI / 2;
    var len = Math.max(4, v / hMax * 96);
    var x1 = Math.cos(ang) * 50;
    var y1 = Math.sin(ang) * 50;
    var x2 = Math.cos(ang) * 146;
    var y2 = Math.sin(ang) * 146;
    var cls = 'sp' + (v === hMax ? ' pk' : h < 5 ? ' nt' : '');
    svg += '<line class="' + cls + '" data-len="' + len.toFixed(1) + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" style="transition-delay:' + (h * 0.03).toFixed(2) + 's"></line>';
    if (h % 6 === 0) svg += '<text x="' + (Math.cos(ang) * 30).toFixed(1) + '" y="' + (Math.sin(ang) * 30).toFixed(1) + '">' + String(h).padStart(2, '0') + '</text>';
  });
  $('clock').innerHTML = svg;

  // ---------- ranked bars ----------
  function rank(id, data, byMax) {
    var m = Math.max.apply(null, data.map(function (d) { return d[1]; }));
    $(id).innerHTML = data.map(function (d, i) {
      return '<li style="transition-delay:' + (i * 0.06).toFixed(2) + 's"><em>' + d[0] + '</em><span class="tr"><i style="--w:' + (d[1] / m).toFixed(3) + ';transition-delay:' + (0.2 + i * 0.06).toFixed(2) + 's"></i></span><b>' + fmt(d[1]) + '</b></li>';
    }).join('');
  }
  rank('langs', LANGS);
  rank('sess', SESS, true);
  rank('tools', TOOLS);

  // ---------- count-up ----------
  function countUp(el) {
    var end = +el.getAttribute('data-count');
    if (reduce) { el.textContent = fmt(end); return; }
    var st = 0;
    function step(ts) {
      if (!st) st = ts;
      var p = Math.min(1, (ts - st) / 1400);
      el.textContent = fmt(Math.round(end * expo(p)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---------- reveals ----------
  function reveal(sec) {
    if (sec.classList.contains('on')) return;
    sec.classList.add('on');
    sec.querySelectorAll('[data-count]').forEach(countUp);
    sec.querySelectorAll('.sp').forEach(function (l) { l.style.strokeDasharray = l.getAttribute('data-len') + ' 999'; });
    var card = sec.querySelector('.card');
    if (card) card.classList.add('on');
  }
  var secs = document.querySelectorAll('.ch');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    secs.forEach(function (s) { io.observe(s); });
    reveal($('c-hero'));
  } else {
    secs.forEach(reveal);
  }

  // ---------- story navigation ----------
  var segs = $('segs');
  segs.innerHTML = Array.prototype.map.call(secs, function () { return '<i><b></b></i>'; }).join('');
  var segEls = segs.children;
  $('tot').textContent = String(secs.length).padStart(2, '0');
  var cur = 0;
  function active() {
    var mid = window.innerHeight / 2;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) return i;
    }
    return cur;
  }
  function paint() {
    var i = active();
    var r = secs[i].getBoundingClientRect();
    var part = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight * 0.5) + 0.5));
    for (var k = 0; k < segEls.length; k++) {
      segEls[k].firstChild.style.transform = 'scaleX(' + (k < i ? 1 : k > i ? 0 : part.toFixed(3)) + ')';
    }
    if (i !== cur) { cur = i; reveal(secs[i]); }
    $('pos').textContent = String(cur + 1).padStart(2, '0');
  }
  function go(i) {
    i = Math.max(0, Math.min(secs.length - 1, i));
    secs[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  window.addEventListener('scroll', paint, { passive: true });
  window.addEventListener('resize', paint);
  $('up').addEventListener('click', function () { go(cur - 1); });
  $('down').addEventListener('click', function () { go(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); go(cur - 1); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
    if (e.key === 'End') { e.preventDefault(); go(secs.length - 1); }
  });
  paint();

  // ---------- tap zones (phones): left third goes back, the rest goes forward ----------
  var touchUI = window.matchMedia('(max-width: 760px), (pointer: coarse)');
  var flash = document.createElement('div');
  flash.className = 'flash';
  flash.setAttribute('aria-hidden', 'true');
  document.body.appendChild(flash);
  function pulse(side) {
    flash.className = 'flash ' + side;
    void flash.offsetWidth;
    flash.className = 'flash ' + side + ' go';
  }
  $('story').addEventListener('click', function (e) {
    if (!touchUI.matches) return;
    if (e.target.closest('a, button, input, select, textarea, label, [role="button"]')) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    if (e.clientX < window.innerWidth / 3) {
      if (cur > 0) { pulse('l'); go(cur - 1); }
    } else if (cur < secs.length - 1) {
      pulse('r'); go(cur + 1);
    }
  });

  // ---------- share ----------
  var btn = $('share');
  btn.addEventListener('click', function () {
    var url = location.href.split('#')[0];
    var done = function (t) { btn.textContent = t; setTimeout(function () { btn.textContent = 'Share the link'; }, 2200); };
    if (navigator.share) {
      navigator.share({ title: 'Ahmet Korkmaz · Recap 2026', url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { done('Link copied'); }, function () { done(url); });
    } else {
      done(url);
    }
  });
})();
