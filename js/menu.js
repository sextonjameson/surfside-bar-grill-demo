/* Surfside — full menu renderer (menu.html) */
(function () {
  'use strict';
  var M = window.SURFSIDE_MENU, S = window.Surfside, esc = S.esc;
  var root = document.getElementById('menu-root');
  if (!root || !M) return;

  var ORDER = ['appetizers', 'wings', 'flatbreds', 'salads', 'burgers', 'entrees', 'handhelds', 'stirfry'];
  var PHOTOS = {
    burgers: { src: 'media/burger.jpg', w: 1800, h: 1200, alt: 'A Surfside half-pound burger with cheese curds on a brioche bun' },
    wings: { src: 'media/food-spread.jpg', w: 1800, h: 1200, alt: 'Wings, stir fry and salad from the Surfside kitchen' }
  };

  function itemHTML(it) {
    var price = it.priceLabel ? it.priceLabel : it.price;
    var head = it.priceLabel
      ? '<div class="mi-head"><span class="mi-name">Baskets</span><span class="mi-dots" aria-hidden="true"></span></div>' +
        '<p class="mi-desc" style="font-family:var(--cond);letter-spacing:.04em;font-size:17px;color:var(--ember-2)">' + esc(price) + '</p>'
      : '<div class="mi-head"><span class="mi-name">' + esc(it.name) + (it.raw ? '*' : '') + '</span><span class="mi-dots" aria-hidden="true"></span><span class="mi-price">' + esc(price) + '</span></div>';
    return '<li class="menu-item">' + head +
      (it.priceLabel ? '' : '<p class="mi-desc">' + esc(it.desc) + '</p>') +
      (it.note ? '<p class="mi-note">' + esc(it.note) + '</p>' : '') + '</li>';
  }

  function section(id, title, inner, intro, note, foot) {
    return '<section class="menu-section reveal" id="' + id + '" aria-labelledby="' + id + '-h">' +
      '<div class="menu-section-head"><h2 class="h2" id="' + id + '-h">' + title + '</h2>' +
      (intro ? '<p class="menu-intro">' + intro + '</p>' : '') +
      (note ? '<p class="menu-note">' + note + '</p>' : '') + '</div>' + inner +
      (foot ? '<p class="menu-foot">' + foot + '</p>' : '') + '</section>';
  }

  var html = '';
  ORDER.forEach(function (cid) {
    var cat = M.food.filter(function (c) { return c.id === cid; })[0];
    var inner = '';
    var ph = PHOTOS[cid];
    if (ph) inner += '<div class="menu-photo-band"><img src="' + ph.src + '" alt="' + esc(ph.alt) + '" width="' + ph.w + '" height="' + ph.h + '" loading="lazy"></div>';
    if (cid === 'wings') {
      var w = cat.items[0];
      inner += '<div class="menu-items"><div><div class="mi-head"><span class="mi-name">' + esc(w.name) + '</span><span class="mi-dots" aria-hidden="true"></span><span class="mi-price">' + w.price + '</span></div>' +
        '<p class="mi-desc">Choose a sauce or a dry rub.</p></div><div>' +
        '<p class="sub-head">Sauce</p><div class="chips" style="margin-bottom:20px">' + cat.sauces.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div>' +
        '<p class="sub-head">Dry Rubbed</p><div class="chips">' + cat.rubs.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div></div></div>';
    } else {
      inner += '<ul class="menu-items">' + cat.items.map(itemHTML).join('') + '</ul>';
    }
    var hasRaw = cat.raw || cat.items.some(function (i) { return i.raw; });
    html += section(cid, esc(cat.name), inner, cat.intro ? esc(cat.intro) : '', cat.note ? esc(cat.note) : '', hasRaw ? esc(M.rawNote) : '');
  });

  // Cocktails
  html += section('cocktails', 'Cocktails', '<ul class="menu-items">' + M.cocktails.map(function (c) {
    return '<li><div class="mi-head"><span class="mi-name">' + esc(c.name) + '</span><span class="mi-dots" aria-hidden="true"></span><span class="mi-price">' + c.price + '</span></div><p class="mi-desc">' + esc(c.desc) + '</p></li>';
  }).join('') + '</ul>');

  // Beer
  function chips(list) { return '<div class="chips">' + list.map(function (b) { return '<span class="chip">' + esc(b) + '</span>'; }).join('') + '</div>'; }
  html += section('beer', 'Beer &amp; Seltzers',
    '<div class="drink-cols">' +
      '<div><p class="sub-head">On Tap</p>' + chips(M.beer.taps) + '<p class="sub-head" style="margin-top:26px">Seasonal Selections <span class="muted" style="letter-spacing:.04em;text-transform:none;font-family:var(--sans);font-weight:400">(rotating)</span></p>' + chips(M.beer.seasonal) + '</div>' +
      '<div><p class="sub-head">Bottles</p>' + chips(M.beer.bottles) + '<p class="sub-head" style="margin-top:26px">Seltzers</p>' + chips(M.beer.seltzers) + '</div>' +
    '</div>', 'Ask your server about today&rsquo;s taps and pricing.');

  // Wine
  function wineList(list) {
    return '<p class="wine-legend">Glass / Bottle</p><div class="wine-list">' + list.map(function (w) {
      return '<div class="wine-row"><span class="mi-name">' + (w.tag ? '<span class="wine-tag">' + esc(w.tag) + '</span>' : '') + esc(w.name) + '</span>' +
        '<span class="wine-price">' + w.glass + ' / ' + w.bottle + '</span><span class="origin">' + esc(w.origin) + '</span></div>';
    }).join('') + '</div>';
  }
  html += section('wine', 'Wine', '<div class="drink-cols"><div><p class="sub-head">White</p>' + wineList(M.wine.white) + '</div><div><p class="sub-head">Red</p>' + wineList(M.wine.red) + '</div></div>');

  // Happy hour
  var hh = M.happyHour;
  var hhFood = hh.food.map(function (t) {
    return '<div class="hh-tier"><div class="hh-tier-head"><span class="hh-price">$' + t.price + '</span></div><ul>' + t.items.map(function (i) {
      return '<li><span class="mi-name">' + esc(i.name) + '</span><p class="mi-desc">' + esc(i.desc) + '</p></li>';
    }).join('') + '</ul></div>';
  }).join('');
  var hhDrinks = hh.drinks.map(function (t) {
    return '<div class="hh-tier"><div class="hh-tier-head"><span class="hh-price">$' + t.price + '</span></div><ul>' + t.items.map(function (i) {
      var m = /^(.*?) \((.*)\)$/.exec(i);
      return '<li><span class="mi-name">' + esc(m ? m[1] : i) + '</span>' + (m ? '<p class="mi-desc">' + esc(m[2]) + '</p>' : '') + '</li>';
    }).join('') + '</ul></div>';
  }).join('');
  html += section('happy-hour', 'Happy Hour', '<p class="sub-head">Bar Menu</p><div class="hh-grid">' + hhFood + '</div>' +
    '<p class="sub-head" style="margin-top:10px">Drinks</p><div class="hh-grid">' + hhDrinks +
    '<div class="hh-tier" style="align-self:center"><a class="link-arrow" href="specials.html#happy-hour">Happy hour &amp; weekly specials</a></div></div>', esc(hh.when));

  root.innerHTML = html;

  // Reveal newly inserted sections
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var secs = root.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) secs.forEach(function (s) { s.classList.add('is-in'); });
  else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.02 });
    secs.forEach(function (s) { io.observe(s); });
  }

  // Scroll-spy for the jump nav
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-jump-tabs] .tab'));
  var tabWrap = document.querySelector('[data-jump-tabs]');
  var sections = tabs.map(function (t) { return document.querySelector(t.getAttribute('href')); });
  function spy() {
    var line = (window.innerHeight * 0.3);
    var idx = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) idx = i; });
    tabs.forEach(function (t, i) {
      var on = i === idx;
      if (on && !t.classList.contains('is-active')) {
        var l = t.offsetLeft - tabWrap.clientWidth / 2 + t.clientWidth / 2;
        tabWrap.scrollTo({ left: l, behavior: reduce ? 'auto' : 'smooth' });
      }
      t.classList.toggle('is-active', on);
      if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { spy(); ticking = false; }); }
  }, { passive: true });
  spy();
  if (location.hash) { var t = document.querySelector(location.hash); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
})();
