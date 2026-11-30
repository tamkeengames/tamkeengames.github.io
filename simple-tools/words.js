/* Number to words: Arabic (cheque style) and English. */
(function (root) {
  var AR_U_M = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  var AR_U_F = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
  var AR_T_M = ['', '', 'اثنا', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  var AR_TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var AR_H = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  var AR_SCALE = [
    null,
    { s: 'ألف', d: 'ألفان', p: 'آلاف' },
    { s: 'مليون', d: 'مليونان', p: 'ملايين' },
    { s: 'مليار', d: 'ملياران', p: 'مليارات' },
    { s: 'تريليون', d: 'تريليونان', p: 'تريليونات' }
  ];

  function arBelow100(n, fem) {
    if (n === 0) return '';
    if (n <= 10) return (fem ? AR_U_F : AR_U_M)[n];
    if (n === 11) return fem ? 'إحدى عشرة' : 'أحد عشر';
    if (n === 12) return fem ? 'اثنتا عشرة' : 'اثنا عشر';
    if (n <= 19) {
      var u = n - 10;
      return fem ? AR_U_F[u] + ' عشرة' : AR_T_M[u] + ' عشر';
    }
    var t = Math.floor(n / 10), o = n % 10;
    return o ? (fem ? AR_U_F : AR_U_M)[o] + ' و' + AR_TENS[t] : AR_TENS[t];
  }
  function arGroup(n, fem) {
    var h = Math.floor(n / 100), r = n % 100, parts = [];
    if (h) parts.push(AR_H[h]);
    if (r) parts.push(arBelow100(r, fem));
    return parts.join(' و');
  }
  // Integer (string or BigInt) to Arabic words. fem: gender of the counted noun.
  function arInt(big, fem) {
    big = BigInt(big);
    if (big === 0n) return 'صفر';
    var groups = [];
    while (big > 0n) { groups.push(Number(big % 1000n)); big = big / 1000n; }
    if (groups.length > AR_SCALE.length) throw new Error('too big');
    var out = [];
    for (var i = groups.length - 1; i >= 0; i--) {
      var v = groups[i];
      if (!v) continue;
      if (i === 0) { out.push(arGroup(v, fem)); continue; }
      var sc = AR_SCALE[i], r = v % 100;
      if (v === 1) out.push(sc.s);
      else if (v === 2) out.push(sc.d);
      else if (r >= 3 && r <= 10) out.push(arGroup(v, false) + ' ' + sc.p);
      else if (r >= 11) out.push(arGroup(v, false) + ' ' + sc.s + 'اً');
      else out.push(arGroup(v, false) + ' ' + sc.s);
    }
    return out.join(' و');
  }

  var CUR = {
    EGP: { ar: { one: 'جنيه', two: 'جنيهان', pl: 'جنيهات', acc: 'جنيهاً', adj: 'مصرياً', adj2: 'مصريان', adjp: 'مصرية', f: false },
           sub: { one: 'قرش', two: 'قرشان', pl: 'قروش', acc: 'قرشاً', f: false }, en: ['pound', 'pounds', 'Egyptian', 'piastre', 'piastres'] },
    SAR: { ar: { one: 'ريال', two: 'ريالان', pl: 'ريالات', acc: 'ريالاً', adj: 'سعودياً', adj2: 'سعوديان', adjp: 'سعودية', f: false },
           sub: { one: 'هللة', two: 'هللتان', pl: 'هللات', acc: 'هللة', f: true }, en: ['riyal', 'riyals', 'Saudi', 'halala', 'halalas'] },
    AED: { ar: { one: 'درهم', two: 'درهمان', pl: 'دراهم', acc: 'درهماً', adj: 'إماراتياً', adj2: 'إماراتيان', adjp: 'إماراتية', f: false },
           sub: { one: 'فلس', two: 'فلسان', pl: 'فلوس', acc: 'فلساً', f: false }, en: ['dirham', 'dirhams', 'UAE', 'fils', 'fils'] },
    USD: { ar: { one: 'دولار', two: 'دولاران', pl: 'دولارات', acc: 'دولاراً', adj: 'أمريكياً', adj2: 'أمريكيان', adjp: 'أمريكية', f: false },
           sub: { one: 'سنت', two: 'سنتان', pl: 'سنتات', acc: 'سنتاً', f: false }, en: ['dollar', 'dollars', 'US', 'cent', 'cents'] },
    EUR: { ar: { one: 'يورو', two: 'يورو', pl: 'يورو', acc: 'يورو', adj: '', adj2: '', adjp: '', f: false },
           sub: { one: 'سنت', two: 'سنتان', pl: 'سنتات', acc: 'سنتاً', f: false }, en: ['euro', 'euros', '', 'cent', 'cents'] },
    NONE: null
  };

  function arCounted(n, noun) {
    // n: BigInt, returns "<number words> <noun>" with cheque-style agreement
    var r = Number(n % 100n);
    if (n === 1n) return noun.one + ' واحد'.replace('واحد', noun.f ? 'واحدة' : 'واحد');
    if (n === 2n) return noun.two;
    var w = arInt(n, noun.f).replace(/(مائتان|ألفان|مليونان|ملياران|تريليونان)$/, function (m) { return m.slice(0, -1); });
    if (r >= 3 && r <= 10) return w + ' ' + noun.pl;
    if (r >= 11) return w + ' ' + noun.acc;
    return w + ' ' + noun.one;
  }

  function parse(str) {
    var s = String(str).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x6F0; })
      .replace(/[,\u066C\s]/g, '').replace(/\u066B/g, '.');
    if (!/^\d*\.?\d*$/.test(s) || s === '' || s === '.') return null;
    var p = s.split('.');
    var ip = (p[0] || '0').replace(/^0+(?=\d)/, '');
    if (ip.length > 15) return { error: 'big' };
    var fp = (p[1] || '');
    return { int: BigInt(ip), frac: (fp + '00').slice(0, 2), fracRaw: fp };
  }

  function toArabic(str, code) {
    var p = parse(str); if (!p) return '';
    if (p.error) return null;
    var cur = CUR[code];
    if (!cur) {
      var t = arInt(p.int, false);
      if (p.fracRaw && /[1-9]/.test(p.fracRaw)) {
        var digits = p.fracRaw.split('').map(function (d) { return d === '0' ? 'صفر' : AR_U_M[+d]; }).join(' ');
        t += ' فاصلة ' + digits;
      }
      return t;
    }
    var sub = parseInt(p.frac, 10), out;
    var main = p.int;
    var noun = cur.ar;
    var intText;
    if (main === 0n && sub > 0) intText = '';
    else {
      intText = arCounted(main, { one: noun.one, two: noun.two, pl: noun.pl, acc: noun.acc, f: noun.f });
      if (main === 0n) intText = 'صفر ' + noun.one;
      // adjective after the noun group: attach nationality
      if (noun.adj) {
        var r2 = Number(main % 100n);
        if (main === 2n) intText += ' ' + noun.adj2;
        else if (r2 >= 3 && r2 <= 10) intText += ' ' + noun.adjp;
        else if (main === 1n || r2 < 11) intText += ' ' + noun.adj.replace(/اً$/, '');
        else intText += ' ' + noun.adj;
      }
    }
    out = intText;
    if (sub > 0) {
      var st = arCounted(BigInt(sub), cur.sub);
      out = out ? out + ' و' + st : st;
    }
    return 'فقط ' + out + ' لا غير';
  }

  // English
  var EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var EN_S = ['', 'thousand', 'million', 'billion', 'trillion'];
  function enBelow1000(n) {
    var o = [];
    if (n >= 100) { o.push(EN_U[Math.floor(n / 100)] + ' hundred'); n %= 100; }
    if (n >= 20) { o.push(EN_T[Math.floor(n / 10)] + (n % 10 ? '-' + EN_U[n % 10] : '')); }
    else if (n > 0) o.push(EN_U[n]);
    return o.join(' ');
  }
  function enInt(big) {
    big = BigInt(big);
    if (big === 0n) return 'zero';
    var g = [];
    while (big > 0n) { g.push(Number(big % 1000n)); big /= 1000n; }
    var o = [];
    for (var i = g.length - 1; i >= 0; i--) if (g[i]) o.push(enBelow1000(g[i]) + (EN_S[i] ? ' ' + EN_S[i] : ''));
    return o.join(' ');
  }
  function toEnglish(str, code) {
    var p = parse(str); if (!p) return '';
    if (p.error) return null;
    var cur = CUR[code], sub = parseInt(p.frac, 10);
    if (!cur) {
      var t = enInt(p.int);
      if (p.fracRaw && /[1-9]/.test(p.fracRaw)) t += ' point ' + p.fracRaw.split('').map(function (d) { return EN_U[+d]; }).join(' ');
      return t;
    }
    var e = cur.en, adj = e[2] ? e[2] + ' ' : '';
    var out = (p.int === 0n && sub > 0) ? '' : enInt(p.int) + ' ' + adj + (p.int === 1n ? e[0] : e[1]);
    if (sub > 0) out += (out ? ' and ' : '') + enInt(BigInt(sub)) + ' ' + (sub === 1 ? e[3] : e[4]);
    return out.charAt(0).toUpperCase() + out.slice(1) + ' only';
  }
  root.Words = { toArabic: toArabic, toEnglish: toEnglish, parse: parse, currencies: ['EGP', 'SAR', 'AED', 'USD', 'EUR', 'NONE'] };
  if (typeof module !== 'undefined') module.exports = root.Words;
})(typeof window !== 'undefined' ? window : globalThis);
