/* Surfside Bar & Grill — shared site behaviour (demo concept) */
(function () {
  'use strict';

  /* ---------------------------------------------------------- Hours */
  // Minutes from midnight, indexed by JS day (0 = Sunday). Close > 1440 = after midnight.
  var BAR = { 0: [660, 1500], 1: [900, 1320], 2: [900, 1320], 3: [900, 1320], 4: [900, 1320], 5: [900, 1500], 6: [660, 1500] };
  var KITCHEN = { 0: [660, 1260], 1: [900, 1260], 2: [900, 1260], 3: [900, 1260], 4: [900, 1260], 5: [900, 1320], 6: [660, 1320] };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function fmtTime(min) {
    var m = ((min % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    var ap = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
  }
  function fmtShort(min) {
    var t = fmtTime(min);
    return t.replace(':00', '');
  }
  function nowMinutes(d) { d = d || new Date(); return d.getHours() * 60 + d.getMinutes(); }

  // Is a schedule (BAR or KITCHEN) open at Date d?
  function isOpen(sched, d) {
    d = d || new Date();
    var day = d.getDay(), m = nowMinutes(d);
    var t = sched[day];
    if (m >= t[0] && m < t[1]) return { open: true, closes: t[1] };
    var prev = sched[(day + 6) % 7];
    if (prev[1] > 1440 && m < prev[1] - 1440) return { open: true, closes: prev[1] - 1440 };
    return { open: false };
  }
  // Next opening after Date d: returns { date: Date (midnight of that day), day, open }
  function nextOpening(sched, d) {
    d = d || new Date();
    var m = nowMinutes(d);
    for (var i = 0; i < 8; i++) {
      var day = (d.getDay() + i) % 7;
      if (i === 0 && m >= sched[day][0]) continue;
      var dt = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      return { date: dt, day: day, open: sched[day][0], close: sched[day][1], offset: i };
    }
    return null;
  }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }

  window.Surfside = {
    BAR: BAR, KITCHEN: KITCHEN, DAY_NAMES: DAY_NAMES,
    fmtTime: fmtTime, fmtShort: fmtShort, nowMinutes: nowMinutes,
    isOpen: isOpen, nextOpening: nextOpening, money: money,
    PHONE: '(952) 283-1136', TEL: 'tel:+19522831136',
    ADDRESS: '2544 Commerce Blvd, Mound, MN 55364',
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
  };

  /* ---------------------------------------------------------- Header */
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('[data-menu-toggle]');
  var panel = document.querySelector('[data-mobile-menu]');

  function setMenu(open) {
    if (!toggle || !panel) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(function () { panel.classList.add('is-open'); });
    } else {
      panel.classList.remove('is-open');
      setTimeout(function () { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 280);
    }
  }
  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------- Reveal */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------- Open status */
  function renderStatus() {
    var now = new Date();
    var bar = isOpen(BAR, now), kit = isOpen(KITCHEN, now);
    var text, cls;
    if (bar.open) {
      cls = 'is-open';
      text = 'Open now · until ' + fmtShort(bar.closes) + (kit.open ? ' · Kitchen until ' + fmtShort(kit.closes) : ' · Bar open, kitchen closed');
    } else {
      var nx = nextOpening(BAR, now);
      cls = 'is-closed';
      text = 'Closed · Opens ' + (nx.offset === 0 ? 'today' : nx.offset === 1 ? 'tomorrow' : DAY_NAMES[nx.day]) + ' at ' + fmtShort(nx.open);
    }
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.classList.remove('is-open', 'is-closed');
      el.classList.add(cls);
      el.innerHTML = '<span class="status-dot" aria-hidden="true"></span><span>' + text + '</span>';
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------------------------------------------------------- Today highlights */
  var today = new Date().getDay();
  document.querySelectorAll('[data-days]').forEach(function (el) {
    var days = el.getAttribute('data-days').split(',').map(Number);
    if (days.indexOf(today) !== -1) {
      el.classList.add('is-today');
      var badge = el.querySelector('[data-today-badge]');
      if (badge) badge.hidden = false;
    }
  });
  document.querySelectorAll('[data-hours-row]').forEach(function (row) {
    var days = row.getAttribute('data-hours-row').split(',').map(Number);
    if (days.indexOf(today) !== -1) row.classList.add('is-today');
  });

  // Happy hour live indicator (Mon–Fri 3:00–5:30 PM)
  var m = nowMinutes();
  var hhOn = today >= 1 && today <= 5 && m >= 900 && m < 1050;
  document.querySelectorAll('[data-hh-live]').forEach(function (el) { el.hidden = !hhOn; });

  /* ---------------------------------------------------------- Demo forms */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = window.SurfsideValidate ? window.SurfsideValidate(form) : form.checkValidity();
      if (!ok) return;
      var success = form.parentElement.querySelector('[data-form-success]');
      var nameField = form.querySelector('[name="name"]');
      if (success) {
        var n = success.querySelector('[data-success-name]');
        if (n && nameField) n.textContent = nameField.value.trim().split(' ')[0];
        form.hidden = true;
        success.hidden = false;
        success.focus();
      }
    });
  });
  document.querySelectorAll('[data-form-reset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrap = btn.closest('[data-form-wrap]');
      var form = wrap.querySelector('form');
      form.reset();
      form.hidden = false;
      btn.closest('[data-form-success]').hidden = true;
      var first = form.querySelector('input, select, textarea');
      if (first) first.focus();
    });
  });

  /* ---------------------------------------------------------- Validation helper */
  function fieldError(field, msg) {
    var wrap = field.closest('.field') || field.parentElement;
    var err = wrap.querySelector('.field-error');
    if (!err) {
      err = document.createElement('p');
      err.className = 'field-error';
      err.id = (field.id || field.name) + '-error';
      wrap.appendChild(err);
    }
    if (msg) {
      err.textContent = msg;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', err.id);
      wrap.classList.add('has-error');
    } else {
      err.textContent = '';
      field.removeAttribute('aria-invalid');
      wrap.classList.remove('has-error');
    }
  }
  function validateField(f) {
    var v = (f.value || '').trim();
    var label = f.getAttribute('data-label') || 'This field';
    if (f.required && !v) return label + ' is required.';
    if (!v) return '';
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address.';
    if (f.type === 'tel' && v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) return 'Enter a 10-digit phone number.';
    if (f.name === 'name' && v.length < 2) return 'Please enter your name.';
    return '';
  }
  window.SurfsideValidate = function (scope) {
    var fields = scope.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([type=checkbox]), select, textarea');
    var firstBad = null;
    fields.forEach(function (f) {
      if (f.disabled || f.closest('[hidden]')) return;
      var msg = validateField(f);
      fieldError(f, msg);
      if (msg && !firstBad) firstBad = f;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  };
  // Live re-validate once a field has been flagged; format phone numbers.
  document.addEventListener('input', function (e) {
    var f = e.target;
    if (f.type === 'tel') {
      var d = f.value.replace(/\D/g, '').slice(0, 10);
      if (d.length >= 7) f.value = '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
      else if (d.length >= 4) f.value = '(' + d.slice(0, 3) + ') ' + d.slice(3);
    }
    if (f.getAttribute('aria-invalid') === 'true') fieldError(f, validateField(f));
  });
  document.addEventListener('focusout', function (e) {
    var f = e.target;
    if (f.matches && f.matches('[data-validate] input, [data-validate] select, [data-validate] textarea') && f.value) fieldError(f, validateField(f));
  });

  /* ---------------------------------------------------------- Year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
