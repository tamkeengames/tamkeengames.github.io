(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  var I18N = {
    ar: { moreTitle: 'المزيد منا', moreGum: 'متجرنا على Gumroad', moreGumD: 'منتجات رقمية جاهزة للتحميل', moreLog: 'Income & Expense Log Book', moreLogD: 'كتاب على أمازون لتسجيل الدخل والمصروفات', moreCol: 'My Animal Coloring Adventure', moreColD: 'كتاب تلوين للأطفال على أمازون', moreYt: 'قناة يوتيوب', moreYtD: 'حكايات أطفال بالعامية المصرية', appTitle: 'أدوات بسيطة', tWords: 'تفقيط', tConvert: 'تحويل', tCalc: 'حاسبة', tQr: 'QR', amount: 'المبلغ', currency: 'العملة', copy: 'نسخ', copied: 'تم', open: 'فتح',
      wordsHint: 'صيغة الشيكات والفواتير. راجع النص قبل الاستخدام الرسمي.', category: 'النوع',
      qrCreate: 'إنشاء', qrScan: 'قراءة', qrText: 'النص أو الرابط', qrSaveHint: 'اضغط مطولا على الصورة لحفظها أو مشاركتها.', qrCam: 'فتح الكاميرا', qrImg: 'من صورة', qrFound: 'النتيجة',
      noCam: 'الكاميرا غير متاحة. جرب القراءة من صورة.', noQr: 'لم أجد كود QR في الصورة.', scanning: 'وجّه الكاميرا نحو الكود', stop: 'إيقاف الكاميرا',
      rateNote: 'الأسعار من exchangerate-api.com وقد تختلف عن سعر البنك أو السوق.', rateOff: 'لا يوجد اتصال. آخر أسعار محفوظة: ', rateNone: 'الأسعار تحتاج اتصالا بالإنترنت.', tooBig: 'الرقم كبير جدا', none: 'بدون عملة (رقم فقط)',
      cats: { length: 'الطول', weight: 'الوزن', area: 'المساحة', volume: 'الحجم', temp: 'الحرارة', speed: 'السرعة', currency: 'العملات' } },
    en: { moreTitle: 'More from us', moreGum: 'Our Gumroad store', moreGumD: 'Ready-to-download digital products', moreLog: 'Income & Expense Log Book', moreLogD: 'A book on Amazon to track income and expenses', moreCol: 'My Animal Coloring Adventure', moreColD: 'A coloring book for kids on Amazon', moreYt: 'YouTube channel', moreYtD: 'Kids stories in Egyptian Arabic', appTitle: 'Simple Tools', tWords: 'Words', tConvert: 'Convert', tCalc: 'Calc', tQr: 'QR', amount: 'Amount', currency: 'Currency', copy: 'Copy', copied: 'Copied', open: 'Open',
      wordsHint: 'Cheque and invoice style. Check the text before official use.', category: 'Type',
      qrCreate: 'Create', qrScan: 'Scan', qrText: 'Text or link', qrSaveHint: 'Long-press the image to save or share it.', qrCam: 'Open camera', qrImg: 'From image', qrFound: 'Result',
      noCam: 'Camera not available. Try reading from an image.', noQr: 'No QR code found in the image.', scanning: 'Point the camera at the code', stop: 'Stop camera',
      rateNote: 'Rates from exchangerate-api.com. They can differ from bank or market rates.', rateOff: 'Offline. Last saved rates: ', rateNone: 'Rates need an internet connection.', tooBig: 'Number too large', none: 'No currency (number only)',
      cats: { length: 'Length', weight: 'Weight', area: 'Area', volume: 'Volume', temp: 'Temperature', speed: 'Speed', currency: 'Currency' } }
  };
  var lang = store.get('lang') || ((navigator.language || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar');
  var T = function (k) { return I18N[lang][k]; };

  var CUR_NAMES = { EGP: ['جنيه مصري', 'Egyptian pound'], SAR: ['ريال سعودي', 'Saudi riyal'], AED: ['درهم إماراتي', 'UAE dirham'], USD: ['دولار أمريكي', 'US dollar'], EUR: ['يورو', 'Euro'], NONE: null };
  var UNITS = {
    length: { m: [1, 'متر', 'Meter'], km: [1000, 'كيلومتر', 'Kilometer'], cm: [0.01, 'سنتيمتر', 'Centimeter'], mm: [0.001, 'مليمتر', 'Millimeter'], mi: [1609.344, 'ميل', 'Mile'], yd: [0.9144, 'ياردة', 'Yard'], ft: [0.3048, 'قدم', 'Foot'], in: [0.0254, 'بوصة', 'Inch'] },
    weight: { kg: [1, 'كيلوجرام', 'Kilogram'], g: [0.001, 'جرام', 'Gram'], t: [1000, 'طن', 'Tonne'], lb: [0.45359237, 'رطل (باوند)', 'Pound'], oz: [0.028349523125, 'أوقية', 'Ounce'] },
    area: { m2: [1, 'متر مربع', 'Square meter'], km2: [1e6, 'كيلومتر مربع', 'Square km'], ha: [1e4, 'هكتار', 'Hectare'], feddan: [4200.833, 'فدان', 'Feddan'], qirat: [4200.833 / 24, 'قيراط', 'Qirat'], sahm: [4200.833 / 576, 'سهم', 'Sahm'], ft2: [0.09290304, 'قدم مربع', 'Square foot'], acre: [4046.8564224, 'إيكر', 'Acre'] },
    volume: { l: [1, 'لتر', 'Liter'], ml: [0.001, 'مليلتر', 'Milliliter'], m3: [1000, 'متر مكعب', 'Cubic meter'], gal: [3.785411784, 'جالون أمريكي', 'US gallon'], cup: [0.2365882365, 'كوب أمريكي', 'US cup'] },
    speed: { kmh: [1 / 3.6, 'كم/س', 'km/h'], ms: [1, 'م/ث', 'm/s'], mph: [0.44704, 'ميل/س', 'mph'], kn: [0.514444, 'عقدة', 'Knot'] },
    temp: { c: [0, 'مئوية °C', 'Celsius °C'], f: [0, 'فهرنهايت °F', 'Fahrenheit °F'], k: [0, 'كلفن K', 'Kelvin K'] }
  };
  var rates = null, ratesInfo = '';

  function fmt(n) {
    if (!isFinite(n)) return '';
    var a = Math.abs(n);
    if (a !== 0 && (a >= 1e12 || a < 1e-6)) return n.toExponential(6).replace(/\.?0+e/, 'e');
    return String(parseFloat(n.toPrecision(10)));
  }
  function normDigits(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/\u066B/g, '.').replace(/,/g, '.').trim();
  }

  /* ---- language / tabs ---- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    document.title = lang === 'ar' ? 'أدوات بسيطة | Simple Tools' : 'Simple Tools | أدوات بسيطة';
    document.querySelectorAll('[data-i]').forEach(function (el) { var v = T(el.getAttribute('data-i')); if (v) el.textContent = v; });
    var cur = $('wCur'), sel = cur.value || 'EGP';
    cur.innerHTML = '';
    Words.currencies.forEach(function (c) {
      var o = document.createElement('option'); o.value = c;
      o.textContent = c === 'NONE' ? T('none') : c + ' - ' + CUR_NAMES[c][lang === 'ar' ? 0 : 1];
      cur.appendChild(o);
    });
    cur.value = sel;
    var cc = $('cCat'), cs = cc.value || 'length';
    cc.innerHTML = '';
    Object.keys(UNITS).concat(['currency']).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = T('cats')[k]; cc.appendChild(o); });
    cc.value = cs;
    fillUnits(true);
    doWords();
    if (!camStream) $('qrMsg').textContent = '';
    $('qrCam').textContent = camStream ? T('stop') : T('qrCam');
  }
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang(); };
  $('tabs').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab); });
    if (b.dataset.tab !== 'qr') stopCam();
    store.set('tab', b.dataset.tab);
  };

  /* ---- copy ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return;
    var txt = $(b.getAttribute('data-copy')).textContent;
    var done = function () { var o = b.textContent; b.textContent = T('copied'); setTimeout(function () { b.textContent = T('copy'); }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (x) {} document.body.removeChild(ta);
    }
  });

  /* ---- words ---- */
  function doWords() {
    var v = $('wAmount').value, c = $('wCur').value;
    if (!v.trim()) { $('wAr').textContent = ''; $('wEn').textContent = ''; return; }
    var ar = Words.toArabic(v, c), en = Words.toEnglish(v, c);
    if (ar === null) { $('wAr').textContent = T('tooBig'); $('wEn').textContent = T('tooBig'); return; }
    $('wAr').textContent = ar; $('wEn').textContent = en;
  }
  $('wAmount').oninput = doWords; $('wCur').onchange = doWords;

  /* ---- converter ---- */
  function fillUnits(keep) {
    var cat = $('cCat').value, f = $('cFrom'), t = $('cTo');
    var pf = keep ? f.value : '', pt = keep ? t.value : '';
    f.innerHTML = ''; t.innerHTML = '';
    var keys;
    if (cat === 'currency') keys = Words.currencies.filter(function (c) { return c !== 'NONE'; }).concat(['GBP', 'KWD', 'QAR', 'TRY', 'CNY']);
    else keys = Object.keys(UNITS[cat]);
    keys.forEach(function (k) {
      var name = cat === 'currency' ? (CUR_NAMES[k] ? CUR_NAMES[k][lang === 'ar' ? 0 : 1] : '') : UNITS[cat][k][lang === 'ar' ? 1 : 2];
      var label = cat === 'currency' ? k + (name ? ' - ' + name : '') : name;
      [f, t].forEach(function (s) { var o = document.createElement('option'); o.value = k; o.textContent = label; s.appendChild(o); });
    });
    var firstOk = keys.indexOf(pf) > -1 && keep;
    f.value = firstOk ? pf : keys[0];
    t.value = (keep && keys.indexOf(pt) > -1) ? pt : keys[Math.min(1, keys.length - 1)];
    if (cat === 'currency' && !firstOk) { f.value = 'USD'; t.value = 'EGP'; }
    if (cat === 'currency') loadRates(); else $('cNote').textContent = '';
    doConvert();
  }
  function doConvert() {
    var cat = $('cCat').value, raw = normDigits($('cVal').value), x = parseFloat(raw), f = $('cFrom').value, t = $('cTo').value;
    if (raw === '' || isNaN(x)) { $('cOut').value = ''; return; }
    var r;
    if (cat === 'temp') {
      var c = f === 'c' ? x : f === 'f' ? (x - 32) * 5 / 9 : x - 273.15;
      r = t === 'c' ? c : t === 'f' ? c * 9 / 5 + 32 : c + 273.15;
    } else if (cat === 'currency') {
      if (!rates) { $('cOut').value = ''; return; }
      if (!rates[f] || !rates[t]) { $('cOut').value = ''; return; }
      r = x / rates[f] * rates[t];
      $('cOut').value = r.toLocaleString('en-US', { maximumFractionDigits: 4 }); return;
    } else r = x * UNITS[cat][f][0] / UNITS[cat][t][0];
    $('cOut').value = fmt(r);
  }
  function loadRates() {
    var cached = store.get('rates');
    if (cached) { try { var c = JSON.parse(cached); rates = c.r; ratesInfo = c.d; } catch (e) {} }
    $('cNote').textContent = rates ? T('rateNote') : T('rateNone');
    fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.result === 'success') {
        rates = j.rates; ratesInfo = (j.time_last_update_utc || '').slice(0, 16);
        store.set('rates', JSON.stringify({ r: rates, d: ratesInfo }));
        $('cNote').textContent = T('rateNote') + ' ' + ratesInfo;
        doConvert();
      }
    }).catch(function () {
      $('cNote').textContent = rates ? T('rateOff') + ratesInfo : T('rateNone');
      doConvert();
    });
  }
  $('cCat').onchange = function () { fillUnits(false); };
  ['cVal'].forEach(function (i) { $(i).oninput = doConvert; });
  ['cFrom', 'cTo'].forEach(function (i) { $(i).onchange = doConvert; });
  $('cSwap').onclick = function () { var a = $('cFrom').value; $('cFrom').value = $('cTo').value; $('cTo').value = a; doConvert(); };

  /* ---- calculator ---- */
  var expr = '', lastRes = '0', hist = [];
  var KEYS = [['C', 'fn'], ['⌫', 'fn'], ['%', 'fn'], ['÷', 'op'], ['7'], ['8'], ['9'], ['×', 'op'], ['4'], ['5'], ['6'], ['−', 'op'], ['1'], ['2'], ['3'], ['+', 'op'], ['0'], ['.'], ['( )', 'fn'], ['=', 'eq']];
  KEYS.forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = k[0]; if (k[1]) b.className = k[1];
    b.onclick = function () { press(k[0]); }; $('keys').appendChild(b);
  });
  function evalExpr(s) {
    var tokens = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').match(/\d+\.?\d*|\.\d+|[-+*\/()%]/g) || [];
    var pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function primary() {
      var t = next();
      if (t === undefined) throw 0;
      if (t === '(') { var v = add(); if (next() !== ')') throw 0; return postfix(v); }
      if (t === '-') return -primary();
      if (t === '+') return primary();
      if (/^[\d.]/.test(t)) return postfix(parseFloat(t));
      throw 0;
    }
    function postfix(v) { while (peek() === '%') { next(); v = v / 100; } return v; }
    function mul() { var v = primary(); while (peek() === '*' || peek() === '/') { var o = next(), r = primary(); v = o === '*' ? v * r : v / r; } return v; }
    function add() { var v = mul(); while (peek() === '+' || peek() === '-') { var o = next(), r = mul(); v = o === '+' ? v + r : v - r; } return v; }
    var out = add();
    if (pos < tokens.length) throw 0;
    return out;
  }
  function openParens(s) { return (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length; }
  function press(k) {
    var last = expr.slice(-1);
    if (k === 'C') { expr = ''; lastRes = '0'; }
    else if (k === '⌫') expr = expr.slice(0, -1);
    else if (k === '=') {
      if (!expr) return;
      try {
        var v = evalExpr(expr + ')'.repeat(Math.max(0, openParens(expr)))); if (!isFinite(v)) throw 0;
        var rs = fmt(v); hist.unshift(expr + ' = ' + rs); hist = hist.slice(0, 5); renderHist();
        expr = rs; lastRes = rs;
      } catch (e) { lastRes = '—'; }
    } else if (k === '( )') {
      expr += (openParens(expr) > 0 && /[\d)%]/.test(last)) ? ')' : ((/[\d)%]/.test(last)) ? '×(' : '(');
    } else if ('+−×÷'.indexOf(k) > -1) {
      if (!expr) { if (k === '−') expr = '−'; return upd(); }
      if ('+−×÷'.indexOf(last) > -1) expr = expr.slice(0, -1);
      expr += k;
    } else if (k === '.') {
      var seg = expr.split(/[+−×÷()%]/).pop(); if (seg.indexOf('.') > -1) return; expr += seg === '' ? '0.' : '.';
    } else expr += k;
    upd();
  }
  function upd() {
    $('calcExpr').textContent = expr;
    var live = '';
    if (expr) { try { var v = evalExpr(expr + ')'.repeat(Math.max(0, openParens(expr)))); if (isFinite(v)) live = fmt(v); } catch (e) {} }
    $('calcRes').textContent = live || (expr ? '' : '0') || lastRes;
  }
  function renderHist() { $('hist').innerHTML = ''; hist.forEach(function (h) { var d = document.createElement('div'); d.textContent = h; $('hist').appendChild(d); }); }
  document.addEventListener('keydown', function (e) {
    if (!$('tab-calc').classList.contains('active') || e.target.closest('input,select,textarea')) return;
    var m = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Escape: 'C', '(': '( )', ')': '( )' };
    var k = m[e.key] || e.key;
    if (/^[0-9.+%=]$|^[×÷−⌫C]$|^\( \)$/.test(k)) { e.preventDefault(); press(k); }
  });

  /* ---- QR ---- */
  function makeQR() {
    var t = $('qText').value, out = $('qrOut'); out.innerHTML = '';
    if (!t.trim()) return;
    try {
      var qr = qrcode(0, 'M'); qr.addData(t, 'Byte'); qr.make();
      var img = new Image(); img.alt = 'QR'; img.src = qr.createDataURL(8, 2); out.appendChild(img);
    } catch (e) { out.textContent = T('tooBig'); }
  }
  $('qText').oninput = makeQR;
  $('qrModeGen').onclick = function () { setMode(false); };
  $('qrModeScan').onclick = function () { setMode(true); };
  function setMode(scan) {
    $('qrGen').hidden = scan; $('qrScanBox').hidden = !scan;
    $('qrModeGen').classList.toggle('on', !scan); $('qrModeScan').classList.toggle('on', scan);
    if (!scan) stopCam();
  }
  var camStream = null, raf = 0, detector = null;
  function showResult(text) {
    $('qrResBox').hidden = false; $('qrRes').textContent = text;
    var a = $('qrOpen');
    if (/^https?:\/\//i.test(text)) { a.href = text; a.hidden = false; } else a.hidden = true;
  }
  function stopCam() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (camStream) { camStream.getTracks().forEach(function (t) { t.stop(); }); camStream = null; }
    $('qrVideo').classList.remove('live'); $('qrVideo').srcObject = null; $('qrCam').textContent = T('qrCam');
  }
  $('qrCam').onclick = function () {
    if (camStream) { stopCam(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('qrMsg').textContent = T('noCam'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
      camStream = s; var v = $('qrVideo'); v.srcObject = s; v.classList.add('live'); v.play();
      $('qrCam').textContent = T('stop'); $('qrMsg').textContent = T('scanning'); $('qrResBox').hidden = true;
      if ('BarcodeDetector' in window) { try { detector = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { detector = null; } }
      tick();
    }).catch(function () { $('qrMsg').textContent = T('noCam'); });
  };
  function tick() {
    var v = $('qrVideo');
    if (!camStream) return;
    if (v.readyState >= 2 && v.videoWidth) {
      var done = function (txt) { showResult(txt); $('qrMsg').textContent = ''; stopCam(); };
      if (detector) {
        detector.detect(v).then(function (r) { if (r && r.length) done(r[0].rawValue); else raf = requestAnimationFrame(tick); }).catch(function () { detector = null; raf = requestAnimationFrame(tick); });
        return;
      }
      var c = $('qrCanvas'), w = Math.min(640, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth);
      c.width = w; c.height = h; var ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(v, 0, 0, w, h);
      var code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
      if (code && code.data) { done(code.data); return; }
    }
    raf = requestAnimationFrame(tick);
  }
  $('qrFile').onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var s = Math.min(1, 1200 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s);
      var c = $('qrCanvas'); c.width = w; c.height = h; var ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      var code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
      if (code && code.data) { showResult(code.data); $('qrMsg').textContent = ''; } else { $('qrResBox').hidden = true; $('qrMsg').textContent = T('noQr'); }
    };
    img.src = url; this.value = '';
  };

  /* ---- start ---- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('st-nosw.js').catch(function () {});
  applyLang();
  var st = store.get('tab');
  if (st) { var tb = document.querySelector('.tabs button[data-tab="' + st + '"]'); if (tb) tb.click(); }
})();
