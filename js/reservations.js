/* Surfside — table reservation demo. Client-side only. */
(function () {
  'use strict';
  var S = window.Surfside, esc = S.esc;
  if (!S) return;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = { date: null, party: 2, seating: 'No preference', time: null };
  var MAX_DAYS = 60;

  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function longDate(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  function partyLabel(p) { return p === 13 ? '13+ guests' : p + (p === 1 ? ' guest' : ' guests'); }

  // Deterministic hash so availability is stable per date/time.
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }
  function slotsFor(dateStr, party) {
    var d = parseYmd(dateStr), hrs = S.BAR[d.getDay()];
    var isToday = dateStr === ymd(today());
    var nowM = S.nowMinutes();
    var big = party >= 6;
    var out = [];
    for (var t = hrs[0]; t <= hrs[1] - 60; t += 30) {
      var h = hash(dateStr + '|' + t + '|' + (big ? 'L' : 'S')) % 100;
      var status = 'open';
      if (isToday && t < nowM + 15) status = 'past';
      else if (h < (big ? 16 : 9)) status = 'booked';
      else if (h < (big ? 34 : 24)) status = 'limited';
      out.push({ t: t, status: status });
    }
    return out;
  }

  /* ------------------------------------------------------------ Step 1 */
  var dateInput = $('#r-date');
  var t0 = today();
  dateInput.min = ymd(t0);
  dateInput.max = ymd(addDays(t0, MAX_DAYS));
  state.date = ymd(t0);
  // If no tables remain today, default to tomorrow.
  if (!slotsFor(state.date, state.party).some(function (s) { return s.status === 'open' || s.status === 'limited'; })) state.date = ymd(addDays(t0, 1));
  dateInput.value = state.date;

  var partyEl = $('[data-party]');
  var sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  partyEl.innerHTML = sizes.map(function (n) {
    return '<button type="button" class="pick" data-size="' + n + '" aria-pressed="' + (n === state.party) + '" aria-label="' + partyLabel(n) + '">' + (n === 13 ? '13+' : n) + '</button>';
  }).join('');
  partyEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-size]'); if (!b) return;
    state.party = +b.getAttribute('data-size');
    $$('[data-size]', partyEl).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    renderPartyNote(); renderSlots();
  });
  function renderPartyNote() {
    var p = state.party, el = $('[data-party-note]');
    if (p === 13) {
      el.innerHTML = '<span class="callout" style="display:block">For parties of 13 or more, call <a href="tel:+19522831136">(952) 283-1136</a> so we can plan the space &mdash; or send this as a large-party request and we&rsquo;ll call you to confirm. Our sports &amp; entertainment room is great for big groups.</span>';
    } else if (p >= 6) {
      el.innerHTML = partyLabel(p) + ' &middot; Great &mdash; groups of 6+ can book right here. We&rsquo;ll set up your table ahead of time.';
    } else {
      el.innerHTML = partyLabel(p) + ' &middot; Larger group? <a href="tel:+19522831136">Call (952) 283-1136</a>';
    }
  }

  $$('input[name="seating"]').forEach(function (r) {
    r.addEventListener('change', function () { state.seating = r.value; });
  });

  dateInput.addEventListener('change', function () {
    var v = dateInput.value;
    if (!v || v < dateInput.min || v > dateInput.max) {
      $('[data-s1-error]').textContent = 'Please choose a date between today and ' + longDate(addDays(t0, MAX_DAYS)) + '.';
      if (!v) return;
      v = v < dateInput.min ? dateInput.min : dateInput.max;
      dateInput.value = v;
    } else $('[data-s1-error]').textContent = '';
    state.date = v;
    renderSlots();
  });

  function renderSlots() {
    var d = parseYmd(state.date), hrs = S.BAR[d.getDay()];
    $('[data-day-hours]').textContent = S.DAY_NAMES[d.getDay()] + ' hours: ' + S.fmtShort(hrs[0]) + ' – ' + S.fmtShort(hrs[1]) + ' · last seating ' + S.fmtTime(hrs[1] - 60);
    var slots = slotsFor(state.date, state.party);
    var avail = slots.filter(function (s) { return s.status === 'open' || s.status === 'limited'; });
    var sel = slots.filter(function (s) { return s.t === state.time; })[0];
    if (!sel || sel.status === 'booked' || sel.status === 'past') state.time = null;
    $('[data-slot-legend]').textContent = 'Time · ' + avail.length + ' available';
    var wrap = $('[data-slots]');
    if (!avail.length) {
      wrap.innerHTML = '<div class="slot-empty">No more tables for this date. Please pick another day' + (state.date === ymd(t0) ? ' — tomorrow has plenty of openings.' : '.') + '</div>';
      return;
    }
    wrap.innerHTML = '<div class="slot-grid">' + slots.map(function (s) {
      var dis = s.status === 'booked' || s.status === 'past';
      var tag = s.status === 'limited' ? '<small>Limited</small>' : s.status === 'booked' ? '<small>Booked</small>' : '';
      var late = s.t >= 1440 ? ' (late night)' : '';
      return '<button type="button" class="slot" data-t="' + s.t + '" aria-pressed="' + (s.t === state.time) + '"' + (dis ? ' disabled' : '') +
        ' aria-label="' + S.fmtTime(s.t) + late + (s.status === 'limited' ? ', limited availability' : s.status === 'booked' ? ', fully booked' : s.status === 'past' ? ', unavailable' : '') + '">' +
        '<span>' + S.fmtTime(s.t) + tag + '</span></button>';
    }).join('') + '</div>';
  }
  $('[data-slots]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b || b.disabled) return;
    state.time = +b.getAttribute('data-t');
    $$('[data-t]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    $('[data-s1-error]').textContent = '';
  });

  /* ------------------------------------------------------------ Steps */
  var step = 1;
  function go(n) {
    step = n;
    $$('[data-step]').forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
    $$('[data-step-pill]').forEach(function (p) {
      var k = +p.getAttribute('data-step-pill');
      p.classList.toggle('is-active', k === n);
      p.classList.toggle('is-done', k < n);
      if (k === n) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
    });
    var top = $('.res-head').getBoundingClientRect().top + window.scrollY - 100;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    var h = $('[data-step="' + n + '"] h2'); if (h) h.focus({ preventScroll: true });
  }
  function summaryLine() {
    return longDate(parseYmd(state.date)) + ' · ' + S.fmtTime(state.time) + ' · ' + partyLabel(state.party);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-next]'); if (!b) return;
    var n = +b.getAttribute('data-next');
    if (n === 2 && step === 1) {
      if (!state.time) {
        $('[data-s1-error]').textContent = 'Please choose a time to continue.';
        var first = $('[data-t]:not([disabled])'); if (first) first.focus();
        return;
      }
      $('[data-s2-sub]').textContent = summaryLine() + ' · ' + state.seating;
    }
    go(n);
  });

  var form = $('#res-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!window.SurfsideValidate(form)) return;
    renderReview();
    go(3);
  });
  function val(name) { return (form.elements.namedItem(name).value || '').trim(); }

  function reviewKV() {
    var occ = val('occasion'), notes = val('notes');
    return '<dl class="kv">' +
      '<div><dt>Date</dt><dd>' + esc(longDate(parseYmd(state.date))) + '</dd></div>' +
      '<div><dt>Time</dt><dd>' + S.fmtTime(state.time) + '</dd></div>' +
      '<div><dt>Party size</dt><dd>' + partyLabel(state.party) + '</dd></div>' +
      '<div><dt>Seating</dt><dd>' + esc(state.seating) + '</dd></div>' +
      '<div><dt>Name</dt><dd>' + esc(val('name')) + '</dd></div>' +
      '<div><dt>Phone</dt><dd>' + esc(val('phone')) + '</dd></div>' +
      '<div class="full"><dt>Email</dt><dd>' + esc(val('email')) + '</dd></div>' +
      (occ ? '<div class="full"><dt>Occasion</dt><dd>' + esc(occ) + '</dd></div>' : '') +
      (notes ? '<div class="full"><dt>Special requests</dt><dd style="font-family:var(--sans);font-weight:400;font-size:16px">' + esc(notes) + '</dd></div>' : '') +
      '</dl>';
  }
  function renderReview() {
    $('[data-review]').innerHTML = reviewKV() +
      (state.party === 13 ? '<p class="callout">Large-party request: we&rsquo;ll call you at ' + esc(val('phone')) + ' to confirm space. Questions? <a href="tel:+19522831136">(952) 283-1136</a></p>' : '');
  }

  var code = null;
  $('[data-confirm]').addEventListener('click', function () {
    // Re-check that the slot is still valid (e.g. time passed while on the page).
    var s = slotsFor(state.date, state.party).filter(function (x) { return x.t === state.time; })[0];
    if (!s || s.status === 'past' || s.status === 'booked') {
      $('[data-s3-error]').textContent = 'That time is no longer available — please pick another.';
      renderSlots(); go(1); return;
    }
    $('[data-s3-error]').textContent = '';
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    code = 'SURF-';
    for (var i = 0; i < 4; i++) code += A[Math.floor(Math.random() * A.length)];
    renderDone();
    go(4);
    var h = $('[data-done-title]'); if (h) h.focus({ preventScroll: true });
  });

  function renderDone() {
    var first = val('name').split(' ')[0];
    var large = state.party === 13;
    $('[data-step="4"]').innerHTML =
      '<div class="confirm-card">' +
        '<div class="confirm-hero"><div class="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
          '<h2 tabindex="-1" data-done-title>' + (large ? 'Request received, ' : 'You&rsquo;re booked, ') + esc(first) + '!</h2>' +
          '<p>' + (large ? 'We&rsquo;ll call you shortly to confirm space for your group.' : 'We can&rsquo;t wait to see you at Surfside. A confirmation would be sent to ' + esc(val('email')) + '.') + '</p>' +
          '<span class="confirm-code">' + code + '</span></div>' +
        '<div class="confirm-body">' + reviewKV() +
          '<div class="demo-note-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v5l3 2"/></svg><span>Tables are held 15 minutes past your reservation time. Running late or need to change plans? Call <a href="tel:+19522831136" style="color:var(--ember-2)">(952) 283-1136</a>.</span></div>' +
          '<div class="btn-row"><button type="button" class="btn" data-ics>Add to Calendar</button>' +
          '<button type="button" class="btn btn-outline" data-again>Make Another Reservation</button></div>' +
          '<p class="muted small" style="margin:0">Surfside Bar &amp; Grill &middot; 2544 Commerce Blvd, Mound, MN 55364 &middot; <a href="https://www.google.com/maps/dir/?api=1&amp;destination=2544+Commerce+Blvd,+Mound,+MN+55364" target="_blank" rel="noopener" style="color:var(--ember-2)">Directions</a></p>' +
          '<p class="muted small" style="margin:0">Demo reservation &mdash; no booking was sent to the restaurant.</p>' +
        '</div></div>';
  }

  function icsDate(d, min) {
    var dt = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, min);
    return dt.getFullYear() + pad(dt.getMonth() + 1) + pad(dt.getDate()) + 'T' + pad(dt.getHours()) + pad(dt.getMinutes()) + '00';
  }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function downloadIcs() {
    var d = parseYmd(state.date);
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Surfside Bar & Grill//Reservation Demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + code + '-' + state.date + '@surfside-demo',
      'DTSTAMP:' + stamp,
      'DTSTART:' + icsDate(d, state.time),
      'DTEND:' + icsDate(d, state.time + 90),
      'SUMMARY:' + icsEsc('Surfside Bar & Grill — table for ' + (state.party === 13 ? '13+' : state.party)),
      'LOCATION:' + icsEsc('Surfside Bar & Grill, 2544 Commerce Blvd, Mound, MN 55364'),
      'DESCRIPTION:' + icsEsc('Confirmation ' + code + '\nParty: ' + partyLabel(state.party) + ' · Seating: ' + state.seating + '\nTables are held 15 minutes past your reservation time.\n(952) 283-1136'),
      'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Reservation at Surfside Bar & Grill', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'surfside-reservation-' + code + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-ics]')) downloadIcs();
    if (e.target.closest('[data-again]')) {
      form.reset();
      state.time = null; code = null;
      renderSlots();
      go(1);
    }
  });

  renderPartyNote();
  renderSlots();
})();
