/* Surfside — online ordering demo (pickup). Client-side only; no payment collected. */
(function () {
  'use strict';
  var M = window.SURFSIDE_MENU, S = window.Surfside, esc = S.esc, money = S.money;
  if (!M || !S) return;

  var TAX_RATE = 0.07525;
  var STORE_KEY = 'surfside-cart-v1';
  var now = new Date();
  var isMonday = now.getDay() === 1;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------ Data */
  var ORDER = ['appetizers', 'wings', 'flatbreds', 'salads', 'burgers', 'handhelds', 'entrees', 'stirfry'];
  var cats = ORDER.map(function (id) { return M.food.filter(function (c) { return c.id === id; })[0]; });
  if (isMonday) cats.unshift(M.burgerMonday); else cats.push(M.burgerMonday);
  var itemsById = {};
  cats.forEach(function (c) { c.items.forEach(function (it) { itemsById[it.id] = it; }); });

  /* ------------------------------------------------------------ Cart state */
  var cart = load();
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(function (l) { return l && itemsById[l.id] && l.qty > 0; }) : [];
    } catch (e) { return []; }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ } }
  function lineUnit(l) { return l.base + l.mods.reduce(function (s, m) { return s + (m.price || 0); }, 0); }
  function totals() {
    var sub = cart.reduce(function (s, l) { return s + lineUnit(l) * l.qty; }, 0);
    sub = Math.round(sub * 100) / 100;
    var tax = Math.round(sub * TAX_RATE * 100) / 100;
    return { sub: sub, tax: tax, total: Math.round((sub + tax) * 100) / 100, count: cart.reduce(function (s, l) { return s + l.qty; }, 0) };
  }
  function addLine(item, mods, qty, notes) {
    var key = item.id + '|' + mods.map(function (m) { return m.group + ':' + m.label; }).join(',') + '|' + notes;
    var existing = cart.filter(function (l) { return l.key === key; })[0];
    if (existing) existing.qty = Math.min(50, existing.qty + qty);
    else cart.push({ key: key, id: item.id, name: item.name, base: item.price, mods: mods, notes: notes, qty: qty, mondayOnly: !!item.mondayOnly });
    save(); renderCart(); renderMenuCounts();
  }

  /* ------------------------------------------------------------ Kitchen timing */
  var K = S.KITCHEN;
  function ceil15(m) { return Math.ceil(m / 15) * 15; }
  function dayDate(offset) { return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset); }
  function dateLabel(d, offset) {
    if (offset === 0) return 'Today';
    if (offset === 1) return 'Tomorrow';
    return S.DAY_NAMES[d.getDay()];
  }
  function longDate(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }); }

  function pickupPlan() {
    now = new Date();
    var m = S.nowMinutes(now), day = now.getDay(), k = K[day];
    var plan = { kitchenOpen: m >= k[0] && m < k[1], asap: m >= k[0] && m + 25 <= k[1], closes: k[1] };
    var start = Math.max(k[0] + 15, ceil15(m + 30)), last = k[1] - 15;
    if (start <= last) {
      plan.offset = 0; plan.date = dayDate(0); plan.slots = range(start, last);
      plan.beforeOpen = m < k[0]; plan.opens = k[0];
    } else {
      for (var i = 1; i < 8; i++) {
        var d = dayDate(i), kk = K[d.getDay()];
        plan.offset = i; plan.date = d; plan.slots = range(kk[0] + 15, kk[1] - 15); plan.opens = kk[0];
        break;
      }
    }
    return plan;
  }
  function range(a, b) { var out = []; for (var t = a; t <= b; t += 15) out.push(t); return out; }

  var ICON_INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12.5l3 3 5-6"/></svg>';

  function renderNotice() {
    var p = pickupPlan(), el = $('[data-kitchen-notice]');
    var html;
    if (p.asap) {
      html = '<div class="notice ok">' + ICON_CHECK + '<p><strong>Kitchen open until ' + S.fmtShort(p.closes) + '.</strong> ASAP pickup is about 20&ndash;25 minutes, or schedule for later.</p></div>';
    } else if (p.offset === 0 && p.beforeOpen) {
      html = '<div class="notice">' + ICON_INFO + '<p><strong>The kitchen opens today at ' + S.fmtShort(p.opens) + '.</strong> You can still order now and schedule a pickup for later today.</p></div>';
    } else if (p.offset === 0) {
      html = '<div class="notice">' + ICON_INFO + '<p><strong>The kitchen is closing soon.</strong> Schedule a pickup in the remaining time below.</p></div>';
    } else {
      html = '<div class="notice">' + ICON_INFO + '<p><strong>The kitchen is closed right now</strong> (the bar may still be open). Order ahead and schedule pickup for ' +
        (p.offset === 1 ? 'tomorrow' : S.DAY_NAMES[p.date.getDay()]) + ', ' + longDate(p.date).split(', ').slice(1).join(', ') + ' &mdash; kitchen opens at ' + S.fmtShort(p.opens) + '.</p></div>';
    }
    el.innerHTML = html;
    return p;
  }

  /* ------------------------------------------------------------ Menu render */
  var menuEl = $('[data-order-menu]'), tabsEl = $('[data-order-tabs]');
  function priceText(it) { return it.orderPrice || money(it.price); }

  function renderMenu() {
    tabsEl.innerHTML = cats.map(function (c) {
      var tag = c.mondayOnly ? '<span class="tab-tag">' + (isMonday ? 'Today' : 'Mon only') + '</span>' : '';
      return '<a class="tab" href="#cat-' + c.id + '" data-tab="' + c.id + '">' + esc(c.short || c.name) + tag + '</a>';
    }).join('');

    menuEl.innerHTML = cats.map(function (c) {
      var locked = c.mondayOnly && !isMonday;
      var head = '<div class="order-cat-head"><h2>' + esc(c.name) + '</h2>' +
        (c.mondayOnly ? '<span class="mon-tag">' + (isMonday ? 'Today only &middot; $10' : 'Mondays only') + '</span>' : '') +
        (c.intro ? '<p>' + esc(c.intro) + (c.note ? ' ' + esc(c.note) + '.' : '') + '</p>' : '') +
        (locked ? '<p>Burger Monday burgers can be ordered on Mondays. Check back Monday, or browse our everyday burgers.</p>' : '') + '</div>';
      var items = c.items.map(function (it) {
        return '<button type="button" class="order-item" data-item="' + it.id + '"' + (locked ? ' disabled aria-disabled="true"' : '') + '>' +
          '<span><span class="oi-name">' + esc(it.name) + '<span class="oi-incart" data-incart="' + it.id + '" hidden></span></span>' +
          '<span class="oi-price">' + priceText(it) + '</span>' +
          '<span class="oi-desc">' + esc(it.desc) + '</span></span>' +
          '<span class="oi-add" aria-hidden="true">' + (locked ? 'Mondays<br>only' : '+ Add') + '</span>' +
          '<span class="sr-only">' + (locked ? ' — available Mondays only' : ' — add to order') + '</span>' +
          '</button>';
      }).join('');
      return '<section class="order-cat' + (locked ? ' is-locked' : '') + '" id="cat-' + c.id + '" aria-labelledby="h-' + c.id + '">' +
        head.replace('<h2>', '<h2 id="h-' + c.id + '">') + items + '</section>';
    }).join('');
    renderMenuCounts();
  }
  function renderMenuCounts() {
    var counts = {};
    cart.forEach(function (l) { counts[l.id] = (counts[l.id] || 0) + l.qty; });
    $$('[data-incart]').forEach(function (el) {
      var n = counts[el.getAttribute('data-incart')];
      el.hidden = !n; el.textContent = n ? n + ' in order' : '';
    });
  }

  menuEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-item]');
    if (btn && !btn.disabled) openModal(itemsById[btn.getAttribute('data-item')], btn);
  });

  // Tabs: smooth scroll + scrollspy
  tabsEl.addEventListener('click', function (e) {
    var a = e.target.closest('a.tab'); if (!a) return;
    e.preventDefault();
    var t = document.querySelector(a.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + a.getAttribute('data-tab'));
  });
  function spy() {
    if ($('[data-view="menu"]').hidden) return;
    var tabs = $$('.tab', tabsEl), idx = 0, line = window.innerHeight * 0.32;
    cats.forEach(function (c, i) { var s = document.getElementById('cat-' + c.id); if (s && s.getBoundingClientRect().top <= line) idx = i; });
    tabs.forEach(function (t, i) {
      var on = i === idx;
      if (on && !t.classList.contains('is-active')) tabsEl.scrollTo({ left: t.offsetLeft - tabsEl.clientWidth / 2 + t.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      t.classList.toggle('is-active', on);
      if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { spy(); ticking = false; }); } }, { passive: true });

  /* ------------------------------------------------------------ Modal */
  var modal = $('[data-modal]'), panel = $('[data-modal-panel]'), lastFocus = null, current = null;

  function optInputs(g, gi) {
    var name = 'g' + gi;
    var type = g.type === 'multi' ? 'checkbox' : 'radio';
    function choiceHTML(c, ci, sub) {
      var label = typeof c === 'string' ? c : c.label, price = typeof c === 'string' ? 0 : c.price;
      var pre = g.type === 'single' && !g.required && ci === 0 && !sub;
      return '<label class="opt"><input type="' + type + '" name="' + name + '" value="' + esc(label) + '" data-price="' + price + '"' + (sub ? ' data-sub="' + esc(sub) + '"' : '') + (pre ? ' checked' : '') + '>' +
        '<span class="mark" aria-hidden="true"></span><span class="o-label">' + esc(label) + '</span>' +
        (price ? '<span class="o-price">+' + money(price) + '</span>' : '') + '</label>';
    }
    var inner;
    if (g.groups) {
      inner = g.groups.map(function (sg) {
        return '<p class="opt-sub">' + esc(sg.label) + '</p><div class="opt-list cols">' + sg.choices.map(function (c, ci) { return choiceHTML(c, ci, sg.label); }).join('') + '</div>';
      }).join('');
    } else {
      var cols = g.choices.length > 3 && g.choices.every(function (c) { return (c.label || c).length < 18; });
      inner = '<div class="opt-list' + (cols ? ' cols' : '') + '">' + g.choices.map(function (c, ci) { return choiceHTML(c, ci); }).join('') + '</div>';
    }
    return '<fieldset class="opt-group" data-group="' + gi + '"><legend><span>' + esc(g.label) + '</span><span class="req">' + (g.required ? 'Required' : 'Optional') + '</span></legend>' + inner + '</fieldset>';
  }

  function openModal(item, trigger) {
    current = item; lastFocus = trigger || document.activeElement;
    var opts = item.opts || [];
    panel.innerHTML =
      '<div class="modal-head"><h2 id="m-title">' + esc(item.name) + '</h2><p class="m-price">' + priceText(item) + '</p><p class="m-desc">' + esc(item.desc) + '</p>' +
      '<button type="button" class="modal-x" data-modal-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<form class="modal-body" data-modal-form novalidate>' +
        opts.map(optInputs).join('') +
        (item.hint ? '<p class="m-hint">' + esc(item.hint) + '</p>' : '') +
        (item.raw ? '<p class="m-hint">' + esc(M.rawNote) + '</p>' : '') +
        '<div class="field" style="margin:18px 0 4px"><label for="m-notes">Special instructions <span class="optional">(optional)</span></label>' +
        '<textarea id="m-notes" maxlength="200" placeholder="Allergies, sauce on the side, no onions…" style="min-height:84px"></textarea></div>' +
        '<p class="res-error" data-modal-error role="alert"></p>' +
      '</form>' +
      '<div class="modal-foot"><div class="stepper lg" role="group" aria-label="Quantity">' +
        '<button type="button" data-q="-1" aria-label="Decrease quantity">&minus;</button><output data-qty aria-live="polite">1</output>' +
        '<button type="button" data-q="1" aria-label="Increase quantity">+</button></div>' +
        '<button type="button" class="btn" data-modal-add>Add &middot; <span data-modal-total></span></button></div>';
    modal.hidden = false;
    document.documentElement.classList.add('sheet-open');
    requestAnimationFrame(function () { modal.classList.add('is-open'); });
    updateModalTotal();
    setTimeout(function () { var x = $('.modal-x', panel); if (x) x.focus(); }, 30);
  }
  function closeModal() {
    modal.classList.remove('is-open');
    setTimeout(function () { modal.hidden = true; panel.innerHTML = ''; }, reduce ? 0 : 260);
    if (!$('[data-cart]').classList.contains('is-open')) document.documentElement.classList.remove('sheet-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    current = null;
  }
  function modalQty() { return parseInt($('[data-qty]', panel).textContent, 10) || 1; }
  function selectedMods() {
    var mods = [];
    (current.opts || []).forEach(function (g, gi) {
      $$('[data-group="' + gi + '"] input:checked', panel).forEach(function (inp) {
        var label = inp.value;
        if (/^No (thanks|protein)$/.test(label)) return;
        mods.push({ group: g.label, label: (inp.getAttribute('data-sub') === 'Dry rubbed' ? 'Dry rub: ' : '') + label, price: parseFloat(inp.getAttribute('data-price')) || 0 });
      });
    });
    return mods;
  }
  function updateModalTotal() {
    if (!current) return;
    var unit = current.price + selectedMods().reduce(function (s, m) { return s + m.price; }, 0);
    var q = modalQty();
    $('[data-modal-total]', panel).textContent = money(unit * q);
    $('[data-q="-1"]', panel).disabled = q <= 1;
    $('[data-q="1"]', panel).disabled = q >= 20;
  }
  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-modal-close]')) { closeModal(); return; }
    var q = e.target.closest('[data-q]');
    if (q) {
      var out = $('[data-qty]', panel);
      out.textContent = Math.max(1, Math.min(20, modalQty() + parseInt(q.getAttribute('data-q'), 10)));
      updateModalTotal(); return;
    }
    if (e.target.closest('[data-modal-add]')) submitModal();
  });
  modal.addEventListener('change', function (e) {
    var fs = e.target.closest('.opt-group');
    if (fs) fs.classList.remove('has-error');
    updateModalTotal();
  });
  modal.addEventListener('submit', function (e) { e.preventDefault(); submitModal(); });
  function submitModal() {
    var missing = [];
    (current.opts || []).forEach(function (g, gi) {
      var fs = $('[data-group="' + gi + '"]', panel);
      if (g.required && !$('input:checked', fs)) { fs.classList.add('has-error'); missing.push(g.label.toLowerCase()); }
    });
    var err = $('[data-modal-error]', panel);
    if (missing.length) {
      err.textContent = 'Please choose: ' + missing.join(', ') + '.';
      var first = $('.opt-group.has-error', panel);
      first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      var inp = $('input', first); if (inp) inp.focus({ preventScroll: true });
      return;
    }
    var name = current.name, q = modalQty();
    addLine(current, selectedMods(), q, ($('#m-notes', panel).value || '').trim());
    closeModal();
    toast('Added ' + (q > 1 ? q + ' × ' : '') + name);
    var bar = $('[data-cart-bar]');
    bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump');
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!modal.hidden) closeModal();
      else if ($('[data-cart]').classList.contains('is-open')) closeSheet();
    }
    if (e.key === 'Tab') {
      var scope = !modal.hidden ? panel : ($('[data-cart]').classList.contains('is-open') ? $('[data-cart]') : null);
      if (!scope) return;
      var f = $$('button:not([disabled]), input:not([disabled]), textarea, select, a[href]', scope).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var toastEl = $('[data-toast]'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }

  /* ------------------------------------------------------------ Cart render */
  var cartEl = $('[data-cart]'), cartBody = $('[data-cart-body]'), backdrop = $('[data-sheet-backdrop]'), cartBar = $('[data-cart-bar]');
  var view = 'menu';

  function mondayWarn(l) { return l.mondayOnly && !isMonday; }
  function renderCart() {
    var t = totals();
    if (!cart.length) {
      cartBody.innerHTML = '<div class="cart-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>' +
        '<p style="margin:0 0 4px;color:var(--ink)"><strong>Your order is empty</strong></p><p class="small" style="margin:0">Tap any item to add it.</p></div>';
    } else {
      cartBody.innerHTML = cart.map(function (l, i) {
        var unit = lineUnit(l);
        return '<div class="cart-line">' +
          '<div class="cl-top"><span class="cl-name">' + esc(l.name) + '</span><span class="cl-price">' + money(unit * l.qty) + '</span></div>' +
          (l.mods.length ? '<p class="cl-mods">' + l.mods.map(function (m) { return esc(m.label) + (m.price ? ' (+' + money(m.price) + ')' : ''); }).join(' · ') + '</p>' : '') +
          (l.notes ? '<p class="cl-notes">“' + esc(l.notes) + '”</p>' : '') +
          (mondayWarn(l) ? '<p class="cl-warn">Burger Monday item — available Mondays only.</p>' : '') +
          '<div class="cl-actions"><div class="stepper" role="group" aria-label="Quantity for ' + esc(l.name) + '">' +
          '<button type="button" data-line-q="-1" data-i="' + i + '" aria-label="Decrease quantity">&minus;</button><span aria-live="polite">' + l.qty + '</span>' +
          '<button type="button" data-line-q="1" data-i="' + i + '" aria-label="Increase quantity"' + (l.qty >= 50 ? ' disabled' : '') + '>+</button></div>' +
          '<button type="button" class="text-btn" data-remove="' + i + '">Remove<span class="sr-only"> ' + esc(l.name) + '</span></button></div></div>';
      }).join('');
    }
    $('[data-totals]').innerHTML =
      '<div><dt>Subtotal</dt><dd>' + money(t.sub) + '</dd></div>' +
      '<div><dt>Estimated tax (7.525%)</dt><dd>' + money(t.tax) + '</dd></div>' +
      '<div class="grand"><dt>Total</dt><dd>' + money(t.total) + '</dd></div>';
    var co = $('[data-checkout]');
    co.disabled = !cart.length;
    co.hidden = view !== 'menu';
    $('[data-cb-count]').textContent = t.count;
    $('[data-cb-total]').textContent = money(t.total);
    cartBar.hidden = view !== 'menu';
    cartBar.setAttribute('aria-label', 'View order: ' + t.count + ' item' + (t.count === 1 ? '' : 's') + ', ' + money(t.total));
    renderSummaryMini();
  }
  cartBody.addEventListener('click', function (e) {
    var q = e.target.closest('[data-line-q]'), r = e.target.closest('[data-remove]');
    if (q) {
      var i = +q.getAttribute('data-i'), d = +q.getAttribute('data-line-q');
      cart[i].qty += d;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      save(); renderCart(); renderMenuCounts();
      var again = cartBody.querySelector('[data-line-q="' + d + '"][data-i="' + i + '"]');
      if (again) again.focus(); else cartEl.focus();
    } else if (r) {
      cart.splice(+r.getAttribute('data-remove'), 1);
      save(); renderCart(); renderMenuCounts(); cartEl.focus();
      if (!cart.length && view === 'checkout') setView('menu');
    }
  });

  function openSheet() {
    cartEl.classList.add('is-open');
    backdrop.hidden = false;
    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });
    document.documentElement.classList.add('sheet-open');
    cartBar.setAttribute('aria-expanded', 'true');
    setTimeout(function () { $('[data-close-cart]').focus(); }, 50);
  }
  function closeSheet() {
    cartEl.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    setTimeout(function () { backdrop.hidden = true; }, 250);
    document.documentElement.classList.remove('sheet-open');
    cartBar.setAttribute('aria-expanded', 'false');
    if (view === 'menu') cartBar.focus();
  }
  cartBar.addEventListener('click', openSheet);
  backdrop.addEventListener('click', closeSheet);
  $('[data-close-cart]').addEventListener('click', closeSheet);
  $('[data-open-cart]').addEventListener('click', function () {
    if (window.innerWidth < 1024) openSheet(); else cartEl.focus();
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && cartEl.classList.contains('is-open')) closeSheet(); });

  /* ------------------------------------------------------------ Views */
  function setView(v) {
    view = v;
    $('[data-view="menu"]').hidden = v !== 'menu';
    $('[data-view="checkout"]').hidden = v !== 'checkout';
    $('[data-order-app]').hidden = v === 'confirm';
    $('[data-view="confirm"]').hidden = v !== 'confirm';
    renderCart();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  $('[data-checkout]').addEventListener('click', function () {
    if (!cart.length) return;
    if (cartEl.classList.contains('is-open')) closeSheet();
    setView('checkout');
    setupPickup();
    var h = $('[data-checkout-title]'); if (h) h.focus({ preventScroll: true });
  });
  $('[data-back-to-menu]').addEventListener('click', function () { setView('menu'); });

  /* ------------------------------------------------------------ Checkout */
  var form = $('#checkout-form'), plan = null;
  function setupPickup() {
    plan = renderNotice();
    var asapInput = $('input[value="asap"]', form), laterInput = $('input[value="later"]', form);
    asapInput.disabled = !plan.asap;
    $('[data-asap-sub]').textContent = plan.asap ? 'About 20–25 min' : (plan.offset === 0 && plan.beforeOpen ? 'Kitchen opens ' + S.fmtShort(plan.opens) : 'Kitchen closed');
    if (!plan.asap) laterInput.checked = true; else if (!laterInput.checked) asapInput.checked = true;
    var dl = dateLabel(plan.date, plan.offset);
    $('[data-pickup-hint]').textContent = plan.offset === 0
      ? 'Kitchen hours today: ' + S.fmtShort(K[plan.date.getDay()][0]) + ' – ' + S.fmtShort(K[plan.date.getDay()][1]) + '.'
      : 'The kitchen is closed now — scheduled pickup for ' + longDate(plan.date) + ' (kitchen opens ' + S.fmtShort(plan.opens) + ').';
    $('[data-slot-label]').textContent = 'Pickup time · ' + (plan.offset === 0 ? 'Today' : longDate(plan.date));
    var sel = $('#pickup-slot'), prev = sel.value;
    sel.innerHTML = '<option value="">Choose a time…</option>' + plan.slots.map(function (m) {
      return '<option value="' + m + '">' + dl + ' · ' + S.fmtTime(m) + '</option>';
    }).join('');
    if (prev && $('option[value="' + prev + '"]', sel)) sel.value = prev;
    syncWhen();
  }
  function syncWhen() {
    var later = $('input[value="later"]', form).checked;
    $('[data-slot-field]').hidden = !later;
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'when') syncWhen(); });

  function renderSummaryMini() {
    var el = $('[data-summary-mini]'); if (!el) return;
    var t = totals();
    el.innerHTML = cart.map(function (l) {
      return '<div class="row"><span>' + l.qty + ' × ' + esc(l.name) + '</span><span>' + money(lineUnit(l) * l.qty) + '</span></div>';
    }).join('') +
      '<div class="row" style="border-top:1px solid var(--line);padding-top:10px"><span>Subtotal</span><span>' + money(t.sub) + '</span></div>' +
      '<div class="row"><span>Estimated tax</span><span>' + money(t.tax) + '</span></div>' +
      '<div class="row" style="font-family:var(--cond);font-weight:600;font-size:19px;text-transform:uppercase"><span style="color:#fff">Total</span><span>' + money(t.total) + '</span></div>';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('[data-checkout-error]');
    err.textContent = '';
    if (!cart.length) { setView('menu'); return; }
    var fresh = pickupPlan();
    var asap = $('input[value="asap"]', form).checked;
    if (asap && !fresh.asap) { setupPickup(); err.textContent = 'ASAP pickup is no longer available — please choose a scheduled time.'; return; }
    if (!window.SurfsideValidate(form)) return;
    var pickDate, pickMin;
    if (asap) { pickDate = dayDate(0); pickMin = S.nowMinutes(new Date()) + 25; }
    else { pickDate = plan.date; pickMin = parseInt($('#pickup-slot').value, 10); }
    if (cart.some(function (l) { return l.mondayOnly; }) && pickDate.getDay() !== 1) {
      err.textContent = 'Burger Monday burgers are only available for Monday pickup. Please remove them or choose a Monday pickup.';
      return;
    }
    var t = totals();
    var order = {
      num: 'SS-' + (1000 + Math.floor(Math.random() * 9000)),
      asap: asap, date: pickDate, min: pickMin, offset: asap ? 0 : plan.offset,
      lines: cart.slice(), t: t,
      name: form.elements.namedItem('name').value.trim(), phone: form.elements.namedItem('phone').value.trim(), email: form.elements.namedItem('email').value.trim()
    };
    cart = []; save(); renderMenuCounts();
    renderConfirm(order);
    setView('confirm');
    var h = $('[data-confirm-title]'); if (h) h.focus({ preventScroll: true });
  });

  function renderConfirm(o) {
    var when;
    if (o.asap) when = 'Today · ' + S.fmtTime(o.min - 5).replace(/ (AM|PM)$/, '') + '–' + S.fmtTime(o.min);
    else when = (o.offset === 0 ? 'Today' : longDate(o.date)) + ' · ' + S.fmtTime(o.min);
    var first = o.name.split(' ')[0];
    $('[data-view="confirm"]').innerHTML =
      '<div class="confirm-wrap"><div class="confirm-card">' +
        '<div class="confirm-hero"><div class="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
        '<h2 tabindex="-1" data-confirm-title>Order placed, ' + esc(first) + '!</h2>' +
        '<p>' + (o.asap ? 'The kitchen is firing it up now.' : 'We&rsquo;ll have it hot and ready at your pickup time.') + ' A confirmation would be sent to ' + esc(o.email) + '.</p>' +
        '<span class="confirm-code">Order #' + esc(o.num) + '</span></div>' +
        '<div class="confirm-body">' +
          '<dl class="kv">' +
            '<div><dt>Estimated pickup</dt><dd>' + esc(when) + '</dd></div>' +
            '<div><dt>Order type</dt><dd>Pickup' + (o.asap ? ' · ASAP' : ' · Scheduled') + '</dd></div>' +
            '<div><dt>Name</dt><dd>' + esc(o.name) + '</dd></div>' +
            '<div><dt>Phone</dt><dd>' + esc(o.phone) + '</dd></div>' +
            '<div class="full"><dt>Pickup at</dt><dd>Surfside Bar &amp; Grill · 2544 Commerce Blvd, Mound, MN 55364 · <a href="tel:+19522831136" style="color:var(--ember-2)">(952) 283-1136</a></dd></div>' +
          '</dl>' +
          '<div><p class="sub-head">Your Order</p><div class="receipt">' + o.lines.map(function (l) {
            var extra = l.mods.map(function (m) { return esc(m.label); }).join(' · ') + (l.notes ? (l.mods.length ? ' · ' : '') + '“' + esc(l.notes) + '”' : '');
            return '<div class="receipt-line"><span class="q">' + l.qty + '×</span><span class="n">' + esc(l.name) + '</span><span>' + money(lineUnit(l) * l.qty) + '</span>' +
              (extra ? '<span class="m">' + extra + '</span>' : '') + '</div>';
          }).join('') + '</div>' +
          '<dl class="totals" style="margin-top:14px"><div><dt>Subtotal</dt><dd>' + money(o.t.sub) + '</dd></div><div><dt>Estimated tax (7.525%)</dt><dd>' + money(o.t.tax) + '</dd></div><div class="grand"><dt>Total due at pickup</dt><dd>' + money(o.t.total) + '</dd></div></dl></div>' +
          '<div class="btn-row"><button type="button" class="btn" data-new-order>Start a New Order</button>' +
          '<a class="btn btn-outline" href="https://www.google.com/maps/dir/?api=1&amp;destination=2544+Commerce+Blvd,+Mound,+MN+55364" target="_blank" rel="noopener">Get Directions</a></div>' +
          '<div class="demo-note-box">' + ICON_INFO + '<span>Demo checkout &mdash; no payment is collected and no order was sent to the restaurant.</span></div>' +
        '</div></div></div>';
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-new-order]')) {
      cart = []; save(); form.reset();
      $$('[aria-invalid]', form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
      $$('.has-error', form).forEach(function (f) { f.classList.remove('has-error'); });
      renderNotice(); setView('menu'); renderMenuCounts();
    }
  });

  /* ------------------------------------------------------------ Init */
  renderNotice();
  renderMenu();
  renderCart();
  setInterval(renderNotice, 60000);
  spy();
  var hash = location.hash.replace('#', '');
  if (hash) {
    var target = document.getElementById('cat-' + hash);
    if (target) setTimeout(function () { target.scrollIntoView(); spy(); }, 60);
  }
})();
