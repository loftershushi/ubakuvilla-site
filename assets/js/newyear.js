/* =========================================================
   新年の札（2027-01-01 mashuさん「イントロが終わってから真ん中に」「1人で1回」）
   ・4言語のトップだけ。1月15日まで（日本時間の16日0時から自動で出なくなる）
   ・雪のイントロ（intro.js）が出る人には、消えて写真が現れたあとに。出ない人には、開いて約1秒後に
   ・1人1回：出したら、この端末のブラウザに覚えておき、次からは出さない
   ・約5秒で消える。押す・スクロールする・キーを押すとすぐ消える（下のボタンやリンクはそのまま押せる）
   ・確認は URL の最後に ?newyear（必ず出す）／?newyear=hold（押すまで残る）／?nonewyear（出さない）
   ・来年も使うとき：YEAR と UNTIL を直す（覚えておく名前に年が入るので、また1回ずつ出る）
   ========================================================= */
(function () {
  var YEAR = 2027, UNTIL = Date.parse('2027-01-16T00:00:00+09:00');
  var KEY = 'ubakuNewYear' + YEAR, q = location.search, root = document.documentElement;
  var force = /[?&]newyear\b/.test(q);
  if (/[?&]nonewyear\b/.test(q)) return;
  if (!force) {
    if (Date.now() >= UNTIL) return;
    try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  }

  // 言葉（言語ごと）。1行目の英語は4言語とも同じ
  var T = {
    ja: '本年も美瑛でお待ちしております。',
    en: 'We look forward to welcoming you to Biei.',
    ko: '올해도 비에이에서 기다리고 있겠습니다.',
    'zh-Hant': '新的一年，期待在美瑛與您相見。'
  };
  var text = T[root.lang] || T.en;

  var css = document.createElement('style');
  css.textContent =
    // 外側は画面いっぱいの見えない枠。押しても下のページにそのまま届く
    '.ny{position:fixed;inset:0;z-index:55;display:flex;align-items:center;justify-content:center;padding:0 24px;pointer-events:none;opacity:0;transition:opacity 1.2s ease}' +
    '.ny.show{opacity:1}' +
    '.ny.out{opacity:0;transition:opacity .7s ease}' +
    // 札：白い紙に細い真鍮の線を1本だけ
    '.ny-card{position:relative;box-sizing:border-box;width:min(400px,100%);padding:44px 28px 60px;background:#fff;text-align:center;pointer-events:auto;cursor:pointer;box-shadow:0 10px 40px rgba(20,32,28,.14);transform:translateY(10px);transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}' +
    '.ny.show .ny-card{transform:none}' +
    '.ny-line{position:absolute;inset:9px;width:calc(100% - 18px);height:calc(100% - 18px);overflow:visible;pointer-events:none;fill:none;stroke:#B9975B;stroke-width:1;opacity:.8}' +
    '.ny-card .ny-en{margin:0;font-family:"Jost",sans-serif;font-weight:300;font-size:22px;line-height:1.3;letter-spacing:.06em;color:#29463D;white-space:nowrap;text-align:center}' +
    '.ny-card .ny-tx{margin:16px 0 0;font-family:"Zen Old Mincho",serif;font-weight:400;font-size:14px;line-height:1.8;letter-spacing:.06em;color:#333;text-align:center;text-wrap:balance}' +
    'html[lang="en"] .ny-card .ny-tx{font-family:"Jost",sans-serif;font-weight:300;font-size:15px;letter-spacing:.02em}' +
    'html:is([lang="ko"],[lang="zh-Hant"]) .ny-card .ny-tx{font-family:var(--cjk,var(--f-body,sans-serif));font-weight:300;letter-spacing:.03em;word-break:keep-all}' +
    '@media (max-width:360px){.ny-card{padding-left:20px;padding-right:20px}.ny-card .ny-en{font-size:20px}.ny-card .ny-tx{font-size:13px;letter-spacing:.03em}}' +
    '@media (prefers-reduced-motion:reduce){.ny-card{transform:none;transition:none}}' +
    '@media print{.ny{display:none}}';

  // 四周の真鍮の線：下の線だけが美瑛の丘（2027-01-01 mashuさん決定。角を丸く切る案・結び目の案の控えは
  //   確認用_新年の札_20270101/old/）。札の幅と高さに合わせて描く
  var frame = function (w, h) {
    var X = function (v) { return (w * v).toFixed(1); }, Y = function (v) { return (h - v).toFixed(1); };
    return [
      // 手前の丘＋左・上・右の線（ひと続き）
      'M' + w + ' ' + Y(4) + 'V0H0V' + Y(7) + 'C' + X(.14) + ' ' + Y(20) + ' ' + X(.26) + ' ' + Y(24) + ' ' + X(.4) + ' ' + Y(17) + 'S' + X(.74) + ' ' + Y(-3) + ' ' + w + ' ' + Y(4),
      // 奥の丘（手前の丘のかげから出て、右の線まで）
      'M' + X(.44) + ' ' + Y(14.6) + 'C' + X(.58) + ' ' + Y(24) + ' ' + X(.7) + ' ' + Y(33) + ' ' + X(.82) + ' ' + Y(27) + 'S' + X(.95) + ' ' + Y(17) + ' ' + w + ' ' + Y(16)
    ];
  };

  var show = function () {
    // 裏のタブで開いているあいだは待つ（見ていないうちに1回を使ってしまわないように）
    if (document.hidden) {
      document.addEventListener('visibilitychange', function f() {
        if (!document.hidden) { document.removeEventListener('visibilitychange', f); setTimeout(show, 600); }
      });
      return;
    }
    // もう下まで読み始めている人の文章には重ねない（覚えないので、次に開いたときに出る）
    if (window.scrollY > window.innerHeight * 0.5) return;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}

    document.head.appendChild(css);
    var box = document.createElement('div');
    box.className = 'ny';
    box.setAttribute('role', 'status');
    box.innerHTML = '<div class="ny-card"><svg class="ny-line" aria-hidden="true"></svg><p class="ny-en" lang="en">Happy New Year ' + YEAR + '</p><p class="ny-tx"></p></div>';
    box.querySelector('.ny-tx').textContent = text;
    document.body.appendChild(box);
    // 線を札の大きさに合わせて描く（字の読み込みや画面の向きで大きさが変わったら描き直す）
    var card = box.firstChild, svg = card.firstChild;
    var draw = function () {
      svg.innerHTML = frame(card.offsetWidth - 18, card.offsetHeight - 18).map(function (d) { return '<path d="' + d + '"/>'; }).join('');
    };
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(card);

    var y0 = window.scrollY, done = false, timer;
    var onScroll = function () { if (Math.abs(window.scrollY - y0) > 40) close(); };
    var close = function () {
      if (done) return; done = true;
      clearTimeout(timer);
      box.classList.add('out');
      document.removeEventListener('click', close, true);
      document.removeEventListener('keydown', close, true);
      window.removeEventListener('scroll', onScroll);
      setTimeout(function () { box.remove(); }, 800);
    };
    document.addEventListener('click', close, true);
    document.addEventListener('keydown', close, true);
    window.addEventListener('scroll', onScroll, { passive: true });
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('show'); }); });
    if (!/[?&]newyear=hold\b/.test(q)) timer = setTimeout(close, 6000);   // 現れるのに約1秒＋読む時間 約5秒
  };

  if (root.classList.contains('is-intro')) {
    document.addEventListener('ubaku-intro-done', function () { setTimeout(show, 1700); });   // イントロの白が消えきってから
  } else {
    setTimeout(show, 1000);
  }
})();
