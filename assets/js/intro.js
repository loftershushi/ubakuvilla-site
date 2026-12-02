/* =========================================================
   トップのイントロ「雪」（2026-11-07 mashuさんが雪に決定）
   流れ（2026-12-03 mashuさん：白い丘をなくした「案B」に決定）：静かに雪が降り、
     画面の真ん中に小さめのロゴがにじむように現れ、その下に英文が一文字ずつ降りてくる
     → ロゴが少し上へ浮きながら消え、全体がふわっと消えて写真が現れる
     （前は下に白い丘が積もり、最後に白が画面を覆っていた。控え：assets/js/old/intro_白い丘あり_20261203.js）
   ・1回出したら、その端末では7日間出さない（2026-11-24 mashuさん。3サイト共通・UBAKU Letter の札と同じ。
     前は「開くたびに毎回」だった）。4言語のトップで共通。確認は URL の最後に ?intro（必ず出す）／?nointro（出さない）
   ・画面を押すと飛ばせる。「動きを減らす」設定の人には出さない
   ========================================================= */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // 7日に1回だけ（最後に出した日時を、この端末のブラウザに覚えておく）
  var q = location.search, KEY = 'ubakuIntro', last = 0;
  try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
  if (q.indexOf('nointro') >= 0) return;
  if (q.indexOf('intro') < 0 && Date.now() - last < 7 * 864e5) return;
  try { localStorage.setItem(KEY, Date.now()); } catch (e) {}
  document.documentElement.classList.add('is-intro');   // main.js がこれを見て、hero の切り替えを待つ

  var css = document.createElement('style');
  css.textContent =
    '.op{position:fixed;inset:0;z-index:100;overflow:hidden;cursor:pointer;background:#DFE5E4}' +
    '.op.fade{opacity:0;pointer-events:none;transition:opacity 1.6s ease}' +
    '.op canvas{position:absolute;inset:0;width:100%;height:100%}' +
    // ロゴ：少しぼけた状態から、にじむように現れる
    '.op-logo{position:absolute;left:50%;top:44%;width:min(clamp(88px,16vh,140px),24vw);height:auto;transform:translate(-50%,calc(-50% + 10px));opacity:0;filter:blur(8px);transition:opacity 1.8s ease,filter 1.8s ease,transform 2.2s cubic-bezier(.2,.7,.2,1)}' +
    '.op.show .op-logo{opacity:1;filter:none;transform:translate(-50%,-50%)}' +
    // 英文：雪のように一文字ずつ降りてくる
    '.op-word{position:absolute;left:0;right:0;top:56%;margin:0;padding-left:.28em;text-align:center;font-family:"Jost",sans-serif;font-weight:300;font-size:clamp(12px,1.7vh,15px);letter-spacing:.28em;color:#29463D;white-space:pre}' +
    '.op-word span{display:inline-block;opacity:0;filter:blur(3px);transform:translateY(-9px);transition:opacity .9s ease var(--d),filter .9s ease var(--d),transform 1.1s cubic-bezier(.2,.7,.2,1) var(--d)}' +
    '.op.show .op-word span{opacity:1;filter:none;transform:none}' +
    '.op.out .op-logo,.op.out .op-word{opacity:0;transition:opacity .7s ease}' +
    '.op.out .op-logo{transform:translate(-50%,calc(-50% - 8px));filter:blur(4px);transition:opacity 1s ease,filter 1s ease,transform 1.2s ease}' +
    // 写真のゆっくりした動きも、intro が終わるまで始めない
    'html.is-intro .hero-top .slide.is-active img{transform:scale(1.08);transition:none}';
  document.head.appendChild(css);

  var op = document.createElement('div');
  op.className = 'op';
  var chars = 'Life, with Margin.'.split('').map(function (c, i) {
    return '<span style="--d:' + (0.7 + i * 0.05).toFixed(2) + 's">' + (c === ' ' ? '&nbsp;' : c) + '</span>';
  }).join('');
  op.innerHTML =
    '<canvas></canvas>' +
    '<img class="op-logo" src="/assets/img/logo-dark.svg" alt=""><p class="op-word" lang="en" aria-label="Life, with Margin.">' + chars + '</p>';

  // 雪：画面いっぱいに静かに降る
  var cv = op.querySelector('canvas'), cx = cv.getContext('2d'), W, H, flakes = [], live = true;
  W = cv.width = window.innerWidth; H = cv.height = window.innerHeight;
  for (var k = 0; k < 150; k++) flakes.push({ x: Math.random() * W, y: Math.random() * H - H, r: 0.8 + Math.random() * 2.4, v: 0.3 + Math.random() * 0.9, s: Math.random() * 6.28 });
  var fall = function () {
    if (!live) return;
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = 'rgba(255,255,255,.95)';
    flakes.forEach(function (f) {
      f.y += f.v; f.s += 0.012; f.x += Math.sin(f.s) * 0.35;
      if (f.y > H) { f.y = -6; f.x = Math.random() * W; }
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.3); cx.fill();
    });
    requestAnimationFrame(fall);
  };
  fall();

  document.body.appendChild(op);
  // 英文の位置：ロゴの見える下の端（絵の真ん中から高さの約28%下）から、ロゴの高さの約42%（40px 以上）あける
  // （2026-12-03 mashuさん「文字はもうちょっと下に」。前は約26px）。画面の高さでロゴの大きさが変わるので、出した後に測る
  var lg = op.querySelector('.op-logo'), wd = op.querySelector('.op-word');
  var place = function () { wd.style.top = (lg.offsetTop + lg.offsetHeight * 0.28 + Math.max(40, lg.offsetHeight * 0.42)) + 'px'; };
  if (lg.complete) place(); else lg.addEventListener('load', place);
  document.documentElement.style.overflow = 'hidden';
  var done = false;
  var finish = function () {
    if (done) return; done = true;
    op.classList.add('out');                         // ロゴと文字が消える
    setTimeout(function () {
      op.classList.add('fade');                      // 全体がふわっと消えて、写真が現れる
      document.documentElement.style.overflow = '';
      document.documentElement.classList.remove('is-intro');
      document.dispatchEvent(new Event('ubaku-intro-done'));   // ここから hero の時間を数える
    }, 550);
    setTimeout(function () { live = false; op.remove(); }, 2300);
  };
  requestAnimationFrame(function () { requestAnimationFrame(function () { op.classList.add('go'); }); });
  setTimeout(function () { op.classList.add('show'); }, 1100);
  setTimeout(finish, 4700);
  op.addEventListener('click', finish);
})();
