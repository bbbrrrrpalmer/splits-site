(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) document.documentElement.classList.add('rm');

  /* 1. Night to morning as you scroll */
  var night = document.querySelector('.night');
  var header = document.querySelector('.site-header');
  var clock = document.querySelector('[data-clock]');
  var line = document.querySelector('[data-line]');
  if (night && !reduce) {
    var ticking = false;
    var lastLine = '';
    var update = function () {
      ticking = false;
      var rect = night.getBoundingClientRect();
      var span = night.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -rect.top / span));
      night.style.setProperty('--p', p.toFixed(4));
      var mins = Math.round(23 * 60 + 42 + p * (7 * 60 + 22)) % 1440;
      var h = Math.floor(mins / 60), m = mins % 60;
      clock.textContent = (((h + 11) % 12) + 1) + ':' + (m < 10 ? '0' : '') + m;
      var text = p < 0.03 ? 'Your team is asleep.' : (p < 0.86 ? 'Fast-forwarding the night\u2026' : 'Good morning.');
      if (text !== lastLine) { line.textContent = text; lastLine = text; }
      if (header) header.classList.toggle('over-night', rect.bottom > 64 && p < 0.9);
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* 2. The board lands, sorts, then plays a week */
  var list = document.querySelector('[data-shuffle]');
  if (list) {
    var rows = Array.prototype.slice.call(list.children);
    var step = 59;
    var crown = list.querySelector('.crown');
    var days = ['Wednesday, December 23', 'Thursday, December 24', 'Friday, December 25', 'Saturday, December 26'];
    var values = {
      Cabe: [18, 6, 11, -2],
      You: [12, 15, 7, 9],
      Charlie: [4, 9, 14, 3],
      Hatcher: [-1, -4, 2, 12],
      Braxton: [-9, 1, -6, 5]
    };
    var ordinal = function (n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); };
    var fmt = function (v) { return (v >= 0 ? '+' : '\u2212') + Math.abs(v) + '%'; };
    var dateEl = document.querySelector('[data-date]');
    var meEl = document.querySelector('[data-me]');
    var capEl = document.querySelector('[data-cap]');
    var rankEl = document.querySelector('[data-rank]');
    var place = function (key) { rows.forEach(function (r) { r.style.top = (Number(r.dataset[key]) * step) + 'px'; }); };

    var showDay = function (d) {
      var order = rows.slice().sort(function (a, b) {
        return values[b.querySelector('[data-who]').dataset.who][d] - values[a.querySelector('[data-who]').dataset.who][d];
      });
      order.forEach(function (r, i) {
        var who = r.querySelector('[data-who]').dataset.who;
        var v = values[who][d];
        r.dataset.final = String(i);
        var medal = r.querySelector('.medal');
        medal.className = 'medal m' + Math.min(i + 1, 4);
        medal.firstChild.nodeValue = String(i + 1);
        var val = r.querySelector('.val');
        val.textContent = fmt(v);
        val.className = 'val ' + (v >= 0 ? 'up' : 'down');
        if (i === 0) medal.appendChild(crown);
        if (who === 'You') {
          meEl.textContent = fmt(v);
          capEl.textContent = (v >= 0 ? 'above' : 'below') + ' your normal';
          rankEl.textContent = ordinal(i + 1);
          rankEl.className = 'rank r' + Math.min(i + 1, 4);
          var mk = document.querySelector('[data-mark]');
          if (mk) mk.dataset.place = String(Math.min(i + 1, 4));
        }
      });
      dateEl.textContent = days[d];
      place('final');
    };

    list.classList.add('js');
    place('final');

    var day = 0, timer = null, started = false, visible = false;
    var tick = function () {
      if (!visible || document.hidden) return;
      day = (day + 1) % days.length;
      list.classList.add('flip');
      setTimeout(function () { list.classList.remove('flip'); }, 500);
      showDay(day);
    };
    var start = function () {
      started = true;
      list.classList.add('still');
      place('start');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          list.classList.remove('still');
          list.classList.add('landed');
          setTimeout(function () {
            place('final');
            list.classList.add('sorted');
            timer = setInterval(tick, 3600);
          }, 1100);
        });
      });
    };

    if (reduce) {
      list.classList.add('sorted');
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !started) start();
      }, { threshold: 0.45 }).observe(list);
    } else {
      list.classList.add('sorted');
    }
  }

  /* 3. Stat bars grow and the Split counts up */
  var card = document.querySelector('[data-grow]');
  if (card) {
    var counter = card.querySelector('[data-count]');
    var run = function () {
      card.classList.add('in');
      if (!counter || reduce) return;
      var target = Number(counter.dataset.count), t0 = null;
      var frame = function (t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / 1100);
        var eased = 1 - Math.pow(1 - k, 3);
        counter.textContent = '+' + Math.round(target * eased) + '%';
        if (k < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    if (reduce || !('IntersectionObserver' in window)) {
      card.classList.add('in');
    } else {
      card.classList.add('pre');
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { io.disconnect(); run(); }
      }, { threshold: 0.5 });
      io.observe(card);
    }
  }
})();

// FAQ slide for browsers without interpolate-size (Safari): animate the answer's height.
(function () {
  if (window.CSS && CSS.supports && CSS.supports('interpolate-size', 'allow-keywords')) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  document.querySelectorAll('details').forEach(function (d) {
    var s = d.querySelector('summary');
    var body = d.querySelector('summary ~ *');
    if (!s || !body || !body.animate) return;
    var anim = null;
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) anim.cancel();
      body.style.overflow = 'hidden';
      if (!d.open) {
        d.open = true;
        var h = body.scrollHeight;
        anim = body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 350, easing: ease });
      } else {
        var h2 = body.scrollHeight;
        anim = body.animate([{ height: h2 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: ease });
        anim.onfinish = function () { d.open = false; };
      }
      var a = anim;
      a.addEventListener('finish', function () { body.style.overflow = ''; if (anim === a) anim = null; });
    });
  });
})();
