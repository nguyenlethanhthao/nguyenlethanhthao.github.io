/* ============================================================
   [SỬA] THÔNG TIN LIÊN HỆ: chỉ cần sửa ở đây, toàn trang tự cập nhật
   ============================================================ */
var CONFIG = {
  phone:     '0336941887',                     // Số điện thoại (cũng dùng cho Zalo)
  email:     'thaonguyenle1887@gmail.com',     // Email nhận liên hệ
  linkedin:  'https://www.linkedin.com/in/nguy%E1%BB%85nth%E1%BA%A3o-8b1367234',
  // Form đặt lịch: dán link Formspree vào đây (xem HUONG-DAN.md).
  // Để trống thì form sẽ mở ứng dụng email với nội dung soạn sẵn.
  formEndpoint: ''                             // ví dụ: 'https://formspree.io/f/abcdwxyz'
};

(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- contact links ---------- */
  var tel = CONFIG.phone.replace(/[^\d+]/g, '');
  var pretty = tel.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
  var links = {
    zalo: 'https://zalo.me/' + tel,
    phone: 'tel:' + tel,
    email: 'mailto:' + CONFIG.email,
    linkedin: CONFIG.linkedin
  };
  $$('[data-contact]').forEach(function (a) { a.href = links[a.dataset.contact]; });
  $$('[data-show]').forEach(function (el) { el.textContent = el.dataset.show === 'phone' ? pretty : CONFIG.email; });
  $('#year').textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  var nav = $('#nav'), toggle = $('#navToggle');
  function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('#navLinks a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', false); });
  });

  // highlight current section in menu
  var navMap = {};
  $$('#navLinks a:not(.btn)').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && navMap[e.target.id]) {
          $$('#navLinks a').forEach(function (a) { a.classList.remove('is-active'); });
          navMap[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id]').forEach(function (s) { secObs.observe(s); });
  }

  /* ---------- reveal on scroll + counters ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null, dur = 1600;
    if (reduce) { el.textContent = end + suf; return; }
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e).toLocaleString('vi-VN') + suf;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sibs = $$('.rv', el.parentNode), i = sibs.indexOf(el);
        el.style.transitionDelay = Math.min(i, 5) * 80 + 'ms';
        el.classList.add('in');
        $$('[data-count]', el).forEach(countUp);
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(function (el) { obs.observe(el); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
    $$('[data-count]').forEach(countUp);
  }

  /* ---------- floating contact ---------- */
  var fab = $('#fab'), fabBtn = $('#fabBtn');
  fabBtn.addEventListener('click', function () {
    var open = fab.classList.toggle('is-open');
    fabBtn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', function (e) {
    if (!fab.contains(e.target)) { fab.classList.remove('is-open'); fabBtn.setAttribute('aria-expanded', false); }
  });

  /* ---------- service dialog ---------- */
  var dlg = $('#svcDialog'), body = $('#dlgBody'), current = '';
  var select = $('#serviceSelect');
  $$('.svc').forEach(function (card) {
    var name = card.dataset.service;
    var opt = document.createElement('option'); opt.value = opt.textContent = name; select.appendChild(opt);
    function open() {
      current = name;
      body.innerHTML = '';
      Array.prototype.forEach.call(card.children, function (c) {
        if (c.tagName === 'TEMPLATE') body.appendChild(c.content.cloneNode(true));
        else body.appendChild(c.cloneNode(true));
      });
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    card.addEventListener('click', open);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  var other = document.createElement('option'); other.value = other.textContent = 'Khác / chưa rõ, cần tư vấn thêm'; select.appendChild(other);
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $('#dlgClose').addEventListener('click', closeDlg);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
  $('#dlgBook').addEventListener('click', function () {
    closeDlg();
    select.value = current;
    $('#booking').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { $('#bookingForm [name=name]').focus({ preventScroll: true }); }, 700);
  });

  /* ---------- booking form ---------- */
  var form = $('#bookingForm'), msg = $('#formMsg'), date = $('#dateInput');
  var d = new Date(); d.setDate(d.getDate() + 1);
  date.min = d.toISOString().slice(0, 10);

  function say(text, ok) { msg.textContent = text; msg.className = 'form__msg ' + (ok ? 'ok' : 'err'); }

  form.addEventListener('input', function (e) {
    var t = e.target; t.classList.remove('is-invalid');
    if (t.type === 'checkbox') t.closest('label').classList.remove('is-invalid');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    $$('[required]', form).forEach(function (f) {
      var ok = f.type === 'checkbox' ? f.checked : f.checkValidity() && f.value.trim() !== '';
      var target = f.type === 'checkbox' ? f.closest('label') : f;
      target.classList.toggle('is-invalid', !ok);
      if (!ok) bad.push(f);
    });
    var em = form.email;
    if (em.value && !em.checkValidity()) { em.classList.add('is-invalid'); bad.push(em); }
    if (bad.length) { say('Vui lòng kiểm tra lại các ô được đánh dấu đỏ.', false); bad[0].focus(); return; }
    if (form._gotcha.value) return; // bot

    var data = {
      'Họ tên': form.name.value.trim(),
      'Điện thoại': form.phone.value.trim(),
      'Email': form.email.value.trim() || '(không có)',
      'Dịch vụ': form.service.value,
      'Ngày': form.date.value.split('-').reverse().join('/'),
      'Giờ': form.time.value,
      'Hình thức': form.mode.value,
      'Ghi chú': form.note.value.trim() || '(không có)'
    };

    if (CONFIG.formEndpoint) {
      var btn = $('button[type=submit]', form);
      btn.disabled = true; btn.textContent = 'Đang gửi...';
      var payload = Object.assign({ _subject: 'Đặt lịch tư vấn: ' + data['Họ tên'] }, data);
      if (form.email.value) payload._replyto = form.email.value;
      fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say('Cảm ơn ' + data['Họ tên'] + '! Tôi sẽ liên hệ xác nhận lịch trong vòng 24 giờ.', true);
      }).catch(function () {
        say('Gửi chưa thành công. Bạn vui lòng nhắn Zalo hoặc gọi ' + pretty + ' nhé.', false);
      }).then(function () { btn.disabled = false; btn.textContent = 'Gửi đăng ký'; });
    } else {
      var lines = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
      location.href = 'mailto:' + CONFIG.email +
        '?subject=' + encodeURIComponent('Đặt lịch tư vấn: ' + data['Họ tên']) +
        '&body=' + encodeURIComponent(lines);
      say('Ứng dụng email đã được mở với nội dung soạn sẵn. Bạn chỉ cần bấm Gửi.', true);
    }
  });
})();
