import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = resolve(import.meta.dirname, '..');
const ASSETS = join(ROOT, 'assets');
const OUT_DIR = join(ASSETS, 'sns');
mkdirSync(OUT_DIR, { recursive: true });

const stickerDataUri = (name) => {
  const buf = readFileSync(join(ASSETS, `sticker-${name}.webp`));
  return `data:image/webp;base64,${buf.toString('base64')}`;
};

const STICKERS = {
  headphones: stickerDataUri('headphones'),
  coffee: stickerDataUri('coffee'),
  camera: stickerDataUri('camera'),
  cassette: stickerDataUri('cassette'),
};

const LOGO_SVG = (size = 44) => `
<svg width="${size}" height="${size}" viewBox="0 0 68 68" fill="none">
  <g transform="rotate(-5 34 34)">
    <path d="M34 11C19.6 11 9 19.8 9 31C9 36.9 12 42 16.6 45.6L14 54.6L25.2 49.8C27.9 50.6 30.9 51 34 51C48.4 51 59 42.2 59 31C59 19.8 48.4 11 34 11Z" fill="#17171C" stroke="#17171C" stroke-width="3.6" stroke-linejoin="round" transform="translate(1.8 3.6)"/>
    <path d="M34 11C19.6 11 9 19.8 9 31C9 36.9 12 42 16.6 45.6L14 54.6L25.2 49.8C27.9 50.6 30.9 51 34 51C48.4 51 59 42.2 59 31C59 19.8 48.4 11 34 11Z" fill="#FF5C35" stroke="#17171C" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M21.5 33.5C25.2 23.4 29.8 23.4 34 31C38.2 38.6 42.8 38.6 46.5 28.5" stroke="#FFFDF8" stroke-width="5" stroke-linecap="round"/>
    <path d="M51 8.5L53.1 14.4L59 16.5L53.1 18.6L51 24.5L48.9 18.6L43 16.5L48.9 14.4Z" fill="#D8FF3F" stroke="#17171C" stroke-width="2.4" stroke-linejoin="round"/>
  </g>
</svg>`;

const WORDMARK = `<span class="wm display">Off<em class="wm-script">script</em></span>`;

const BASE_HEAD = (w, h) => `
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@700;800&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; width: ${w}px; height: ${h}px; overflow: hidden;
    font-family: "Zen Kaku Gothic New", "Hiragino Sans", sans-serif;
    color: #17171c;
    background-color: #fffdf8;
    background-image:
      radial-gradient(circle at 8% 15%, rgba(255, 216, 77, 0.24), transparent 36%),
      radial-gradient(circle at 92% 12%, rgba(58, 91, 255, 0.12), transparent 34%),
      radial-gradient(rgba(23, 23, 28, 0.08) 1.5px, transparent 1.5px);
    background-size: auto, auto, 24px 24px;
  }
  .serif { font-family: "Instrument Serif", Georgia, serif; font-style: italic; }
  .display { font-family: "Plus Jakarta Sans", sans-serif; }
  .wm { display: inline-flex; align-items: baseline; font-weight: 800; letter-spacing: -0.03em; line-height: 1; }
  .wm-script { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; font-size: 1.32em; line-height: 0.85; letter-spacing: -0.01em; color: #ff5c35; margin-left: 1px; }
  .sticker { filter: drop-shadow(0 8px 14px rgba(23, 23, 28, 0.14)); }
</style>`;

const templates = [
  {
    name: 'x-icon.png',
    w: 800,
    h: 800,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(800, 800)}<style>
      body {
        background-image:
          radial-gradient(circle at 50% 50%, rgba(255, 92, 53, 0.12), transparent 60%),
          radial-gradient(rgba(23, 23, 28, 0.07) 2px, transparent 2px);
        background-size: auto, 30px 30px;
        display: grid; place-items: center;
      }
      .wrap { display: grid; place-items: center; transform: translateY(6px); }
    </style></head><body><div class="wrap">${LOGO_SVG(520)}</div></body></html>`,
  },
  {
    name: 'x-header.png',
    w: 1500,
    h: 500,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1500, 500)}<style>
      .canvas {
        position: relative; width: 1500px; height: 500px;
        padding: 0 96px; display: flex; align-items: center; justify-content: space-between;
        border-bottom: 8px solid #17171c;
      }
      .canvas::before {
        content: ""; position: absolute; top: 0; left: 0; right: 0; height: 8px;
        background: linear-gradient(90deg, #ff5c35 0%, #ff5c35 42%, #3a5bff 42%, #3a5bff 76%, #d8ff3f 76%, #d8ff3f 100%);
      }
      .copy { position: relative; z-index: 2; padding-left: 110px; }
      .eyebrow {
        display: inline-flex; align-items: center; gap: 10px;
        padding: 7px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #d8ff3f; box-shadow: 0 3px 0 #17171c;
        font-size: 16px; font-weight: 900; margin-bottom: 22px;
      }
      .title { margin: 0; font-size: 86px; line-height: 0.96; color: #3a5bff; letter-spacing: -0.01em; }
      .sub { margin: 18px 0 0; font-size: 26px; font-weight: 900; letter-spacing: -0.02em; color: #17171c; }
      .stickers { position: relative; width: 520px; height: 420px; }
      .s1 { position: absolute; width: 182px; top: 24px; left: 10px; transform: rotate(-10deg); }
      .s2 { position: absolute; width: 126px; top: 10px; right: 70px; transform: rotate(8deg); }
      .s3 { position: absolute; width: 196px; bottom: 26px; left: 95px; transform: rotate(-6deg); }
      .s4 { position: absolute; width: 188px; bottom: 38px; right: 0; transform: rotate(9deg); }
    </style></head><body>
      <div class="canvas">
        <div class="copy">
          <div class="eyebrow">Offscript · Issue 01</div>
          <h1 class="title serif">Go off script.</h1>
          <p class="sub">英語でも、自分らしく。</p>
        </div>
        <div class="stickers">
          <img class="sticker s1" src="${STICKERS.headphones}" alt="">
          <img class="sticker s2" src="${STICKERS.coffee}" alt="">
          <img class="sticker s3" src="${STICKERS.cassette}" alt="">
          <img class="sticker s4" src="${STICKERS.camera}" alt="">
        </div>
      </div>
    </body></html>`,
  },
  {
    name: 'post-01.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 62px 76px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #ff5c35;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 26px; }
      .badge {
        padding: 7px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #ffe8e1; color: #b72d0b; font-size: 16px; font-weight: 800;
      }
      .center { padding-block: 10px; }
      .kicker { font-size: 38px; color: #3a5bff; margin: 0 0 18px; }
      h1 { margin: 0; font-size: 74px; font-weight: 900; line-height: 1.24; letter-spacing: -0.03em; }
      .wave { position: relative; display: inline-block; z-index: 0; padding-inline: 4px; }
      .wave::after {
        content: ""; position: absolute; left: -4px; right: -4px; bottom: 2px; height: 28px; z-index: -1;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 18' preserveAspectRatio='none'%3E%3Cpath d='M2 12C14 4 26 4 38 11C50 18 62 18 74 10C86 2 98 2 118 11' stroke='%23FFD84D' stroke-width='7' stroke-linecap='round' fill='none'/%3E%3C/svg%3E") no-repeat center / 100% 100%;
      }
      .foot { display: flex; align-items: flex-end; justify-content: space-between; }
      .sub { margin: 0; font-size: 24px; font-weight: 700; color: #555562; }
      .stk { width: 170px; transform: rotate(-8deg); position: absolute; right: 70px; bottom: 56px; }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(46)} ${WORDMARK}</div>
          <span class="badge display">ISSUE 01 / #01</span>
        </div>
        <div class="center">
          <p class="kicker serif">Go off script.</p>
          <h1>意味は通じる。<br>でも、<span class="wave">なんか硬い。</span></h1>
        </div>
        <div class="foot">
          <p class="sub">いつもの英語に、自分らしい言い方をもう1つ。</p>
        </div>
        <img class="sticker stk" src="${STICKERS.headphones}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-02.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 50px 68px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #3a5bff;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #d8ff3f; color: #17171c; font-size: 15px; font-weight: 800;
      }
      h1 { margin: 16px 0 20px; font-size: 40px; font-weight: 900; letter-spacing: -0.025em; }
      .list { display: grid; gap: 11px; max-width: 910px; }
      .row {
        display: grid; grid-template-columns: 76px 1fr auto; align-items: center; gap: 18px;
        padding: 13px 22px; border-radius: 18px; border: 2.5px solid rgba(23, 23, 28, 0.16);
        background: #fff;
      }
      .row.hot { border-color: #17171c; background: #ffe8e1; box-shadow: 0 5px 0 #17171c; }
      .lv {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 4px 10px; border-radius: 999px; border: 2px solid #17171c;
        background: #f7f3ea; font-size: 15px; font-weight: 800;
      }
      .row.hot .lv { background: #ff5c35; color: #fff; }
      .ja { font-size: 21px; font-weight: 700; }
      .en { font-size: 25px; font-weight: 800; letter-spacing: -0.02em; }
      .stk { position: absolute; width: 112px; right: 56px; bottom: 52px; transform: rotate(8deg); }
    </style></head><body>
      <div class="card">
        <div>
          <div class="top">
            <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
            <span class="badge display">5 WAYS / #02</span>
          </div>
          <h1>「今日疲れた」だけでも、5通りある。</h1>
          <div class="list">
            <div class="row"><span class="lv display">Lv.1</span><span class="ja">普通に疲れた</span><span class="en display">I’m tired.</span></div>
            <div class="row"><span class="lv display">Lv.2</span><span class="ja">かなり疲れた</span><span class="en display">I’m pretty beat.</span></div>
            <div class="row hot"><span class="lv display">Lv.3</span><span class="ja">もうヘトヘト</span><span class="en display">I’m wiped.</span></div>
            <div class="row"><span class="lv display">Lv.4</span><span class="ja">今日はもう何もしたくない</span><span class="en display">I’m done for the day.</span></div>
            <div class="row"><span class="lv display">Lv.5</span><span class="ja">気持ちまでクタクタ</span><span class="en display">I’m completely drained.</span></div>
          </div>
        </div>
        <img class="sticker stk" src="${STICKERS.coffee}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-03.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 56px 72px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #ff5c35;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #ffe8e1; color: #b72d0b; font-size: 15px; font-weight: 800;
      }
      .stack { display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 820px; margin-inline: auto; width: 100%; }
      .box {
        width: 100%; border-radius: 28px; border: 3.5px solid #17171c; padding: 26px 36px; background: #fff;
      }
      .box-a { background: #fffcf2; box-shadow: 0 7px 0 #17171c; }
      .box-b { background: #fff; box-shadow: 0 11px 0 #ff5c35; }
      .meta { font-size: 16px; font-weight: 800; color: #555562; margin-bottom: 6px; }
      .en-a { margin: 0; font-size: 38px; font-weight: 800; letter-spacing: -0.02em; }
      .en-b { margin: 0; font-size: 64px; font-weight: 800; color: #ff5c35; letter-spacing: -0.03em; }
      .tip { margin: 12px 0 0; font-size: 20px; font-weight: 700; color: #0a6845; }
      .pill {
        padding: 7px 22px; border-radius: 999px; background: #17171c; color: #d8ff3f;
        font-size: 18px; font-weight: 800;
      }
      .stk { position: absolute; width: 148px; right: 54px; top: 108px; transform: rotate(9deg); }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
          <span class="badge display">OFF SCRIPT / #03</span>
        </div>
        <div class="stack">
          <div class="box box-a">
            <div class="meta">はっきり伝えるなら</div>
            <p class="en-a display">“I cannot go today.”</p>
          </div>
          <div class="pill display">↓ また今度にしよう、なら</div>
          <div class="box box-b">
            <div class="meta">角を立てずに、明るく</div>
            <p class="en-b display">“Rain check?”</p>
            <p class="tip">このひとことだけで、次の誘いにもつながる。</p>
          </div>
        </div>
        <img class="sticker stk" src="${STICKERS.camera}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-04.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 52px 68px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #18b57c;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #dff8ee; color: #0a6845; font-size: 15px; font-weight: 800;
      }
      .grid {
        display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 44px; align-items: center;
      }
      .kicker { font-size: 32px; color: #18b57c; margin: 0 0 12px; }
      h1 { margin: 0 0 20px; font-size: 56px; font-weight: 900; line-height: 1.24; letter-spacing: -0.03em; }
      .wave { position: relative; display: inline-block; z-index: 0; padding-inline: 2px; }
      .wave::after {
        content: ""; position: absolute; left: -2px; right: -2px; bottom: 0; height: 22px; z-index: -1;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 18' preserveAspectRatio='none'%3E%3Cpath d='M2 12C14 4 26 4 38 11C50 18 62 18 74 10C86 2 98 2 118 11' stroke='%23D8FF3F' stroke-width='8' stroke-linecap='round' fill='none'/%3E%3C/svg%3E") no-repeat center / 100% 100%;
      }
      .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
      .chip {
        padding: 7px 16px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #fff; font-size: 17px; font-weight: 800; box-shadow: 0 3px 0 #17171c;
      }
      .chip.lime { background: #d8ff3f; }
      .url {
        display: inline-flex; align-items: center; gap: 8px;
        font-size: 19px; font-weight: 800; color: #0a6845;
      }
      .player {
        position: relative; background: #fff; border: 3.5px solid #17171c;
        border-radius: 28px; padding: 28px 30px; box-shadow: 0 11px 0 #18b57c;
      }
      .player-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
      .speed-group { display: inline-flex; gap: 6px; padding: 4px; border-radius: 999px; border: 2px solid #17171c; background: #f7f3ea; }
      .spd { padding: 4px 12px; border-radius: 999px; font-size: 14px; font-weight: 800; color: #555562; }
      .spd.on { background: #17171c; color: #d8ff3f; }
      .play-tag {
        display: inline-flex; align-items: center; gap: 6px;
        font-size: 15px; font-weight: 800; color: #0a6845;
      }
      .phrase { margin: 0 0 8px; font-size: 46px; font-weight: 800; letter-spacing: -0.03em; color: #17171c; }
      .mean { margin: 0 0 22px; font-size: 19px; font-weight: 700; color: #555562; }
      .wave-row {
        display: flex; align-items: center; gap: 16px;
        padding: 14px 18px; border-radius: 18px; background: #eefbf5; border: 2px solid #18b57c;
      }
      .play-btn {
        width: 44px; height: 44px; border-radius: 50%; background: #17171c; color: #d8ff3f;
        display: grid; place-items: center; flex-shrink: 0;
      }
      .bars { display: flex; align-items: center; justify-content: space-between; gap: 4px; flex: 1; height: 32px; }
      .bar { width: 5px; border-radius: 999px; background: #18b57c; }
      .bar.dim { background: #b4e8d3; }
      .stk { position: absolute; width: 138px; right: -26px; bottom: -46px; transform: rotate(-9deg); }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
          <span class="badge display">PREVIEW / #04</span>
        </div>
        <div class="grid">
          <div>
            <p class="kicker serif">Try it with sound.</p>
            <h1>声の感じまで、<br><span class="wave">音で試せる。</span></h1>
            <div class="chips">
              <span class="chip">5つの場面</span>
              <span class="chip">5通りの言い方</span>
              <span class="chip lime display">0.8x · 1.0x</span>
            </div>
            <p class="url display">マイク不要・1分 → shunsuke-max.github.io/offscript-lp</p>
          </div>
          <div class="player">
            <div class="player-top">
              <span class="play-tag">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H2V15H6L11 19V5Z" fill="currentColor"/><path d="M15.5 8.5C16.5 9.5 17 10.7 17 12C17 13.3 16.5 14.5 15.5 15.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
                先行ページで聴く
              </span>
              <div class="speed-group display">
                <span class="spd">0.8x</span>
                <span class="spd on">1.0x</span>
              </div>
            </div>
            <p class="phrase display">“I’m wiped.”</p>
            <p class="mean">もうヘトヘト、の自然な言い方</p>
            <div class="wave-row">
              <div class="play-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
              <div class="bars">
                <span class="bar" style="height:12px"></span><span class="bar" style="height:22px"></span><span class="bar" style="height:30px"></span><span class="bar" style="height:18px"></span><span class="bar" style="height:26px"></span><span class="bar" style="height:14px"></span><span class="bar" style="height:28px"></span><span class="bar" style="height:20px"></span><span class="bar" style="height:12px"></span><span class="bar dim" style="height:24px"></span><span class="bar dim" style="height:16px"></span><span class="bar dim" style="height:28px"></span><span class="bar dim" style="height:18px"></span><span class="bar dim" style="height:24px"></span><span class="bar dim" style="height:12px"></span><span class="bar dim" style="height:26px"></span><span class="bar dim" style="height:18px"></span><span class="bar dim" style="height:14px"></span><span class="bar dim" style="height:22px"></span><span class="bar dim" style="height:12px"></span><span class="bar dim" style="height:18px"></span><span class="bar dim" style="height:10px"></span>
              </div>
              <span class="display" style="font-size:14px;font-weight:800;color:#0a6845;flex-shrink:0;">0:02</span>
            </div>
            <img class="sticker stk" src="${STICKERS.cassette}" alt="">
          </div>
        </div>
        <div style="height: 8px"></div>
      </div>
    </body></html>`,
  },
  {
    name: 'post-05.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      body {
        background-color: #d8ff3f;
        background-image:
          radial-gradient(circle at 12% 18%, rgba(255, 255, 255, 0.36), transparent 36%),
          radial-gradient(rgba(23, 23, 28, 0.1) 1.6px, transparent 1.6px);
        background-size: auto, 24px 24px;
      }
      .card {
        position: relative; width: 1200px; height: 675px; padding: 50px 68px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #17171c;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #17171c; color: #d8ff3f; font-size: 15px; font-weight: 800;
      }
      .prompt-wrap { text-align: center; }
      .prompt-pill {
        display: inline-block; padding: 10px 26px; border-radius: 999px;
        border: 2.5px solid #17171c; background: #fffdf8; box-shadow: 0 4px 0 #17171c;
        font-size: 22px; font-weight: 800; margin-bottom: 14px;
      }
      h1 { margin: 0; font-size: 38px; font-weight: 900; letter-spacing: -0.025em; }
      .vs-grid {
        display: grid; grid-template-columns: 1fr auto 1fr; gap: 22px; align-items: center;
      }
      .choice {
        background: #fffdf8; border: 3.5px solid #17171c; border-radius: 28px;
        padding: 36px 32px; text-align: center;
      }
      .choice.left { box-shadow: 0 10px 0 #ff5c35; }
      .choice.right { box-shadow: 0 10px 0 #3a5bff; }
      .tag {
        display: inline-block; padding: 5px 14px; border-radius: 999px;
        border: 2px solid #17171c; font-size: 16px; font-weight: 800; margin-bottom: 16px;
      }
      .choice.left .tag { background: #ffe8e1; color: #b72d0b; }
      .choice.right .tag { background: #e8ecff; color: #2039c4; }
      .word { margin: 0; font-size: 56px; font-weight: 800; line-height: 1.08; letter-spacing: -0.03em; }
      .vs {
        width: 68px; height: 68px; border-radius: 50%; background: #17171c; color: #fffdf8;
        display: grid; place-items: center; font-size: 24px; font-weight: 800;
        border: 3px solid #d8ff3f; box-shadow: 0 4px 0 rgba(23, 23, 28, 0.25);
      }
      .foot { display: flex; align-items: center; justify-content: space-between; }
      .note { margin: 0; font-size: 19px; font-weight: 800; color: #17171c; }
      .stk { position: absolute; width: 112px; right: 44px; bottom: 26px; transform: rotate(10deg); }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
          <span class="badge display">SOUND CHECK / #05</span>
        </div>
        <div class="prompt-wrap">
          <div class="prompt-pill display">“Working from a café beats the office.”</div>
          <h1>ぱっと同意するなら、どっちが自分っぽい？</h1>
        </div>
        <div class="vs-grid">
          <div class="choice left">
            <span class="tag">軽快に「ほんとそれ」</span>
            <p class="word display">Totally!</p>
          </div>
          <div class="vs serif">vs</div>
          <div class="choice right">
            <span class="tag">落ち着いて共感</span>
            <p class="word display">I’m with you.</p>
          </div>
        </div>
        <div class="foot">
          <p class="note">ほかの選択肢（So true, honestly. / I agree with you.）も含めて、本文で投票できます →</p>
        </div>
        <img class="sticker stk" src="${STICKERS.camera}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-06.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 50px 72px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #ff5c35;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #ffe8e1; color: #b72d0b; font-size: 15px; font-weight: 800;
      }
      .prompt {
        text-align: center; font-size: 20px; font-weight: 800; color: #555562; margin: 0 0 10px;
      }
      .prompt strong { color: #17171c; }
      .stack { display: flex; flex-direction: column; align-items: center; gap: 14px; max-width: 820px; margin-inline: auto; width: 100%; }
      .box {
        width: 100%; border-radius: 28px; border: 3.5px solid #17171c; padding: 24px 36px; background: #fff;
      }
      .box-a { background: #fffcf2; box-shadow: 0 7px 0 #17171c; }
      .box-b { background: #fff; box-shadow: 0 11px 0 #ff5c35; }
      .meta { font-size: 16px; font-weight: 800; color: #555562; margin-bottom: 6px; }
      .en-a { margin: 0; font-size: 38px; font-weight: 800; letter-spacing: -0.02em; }
      .en-b { margin: 0; font-size: 64px; font-weight: 800; color: #ff5c35; letter-spacing: -0.03em; }
      .tip { margin: 10px 0 0; font-size: 20px; font-weight: 700; color: #0a6845; }
      .pill {
        padding: 7px 22px; border-radius: 999px; background: #17171c; color: #d8ff3f;
        font-size: 18px; font-weight: 800;
      }
      .stk { position: absolute; width: 120px; right: 52px; bottom: 58px; transform: rotate(8deg); }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
          <span class="badge display">OFF SCRIPT / #06</span>
        </div>
        <div>
          <p class="prompt">友達のひとこと <strong class="display">“Wanna grab coffee after work?”</strong></p>
          <div class="stack">
            <div class="box box-a">
              <div class="meta">丁寧に返すなら</div>
              <p class="en-a display">“That is a good idea.”</p>
            </div>
            <div class="pill display">↓ 気軽にOKするなら</div>
            <div class="box box-b">
              <div class="meta">ぱっと乗るなら</div>
              <p class="en-b display">“I’m down!”</p>
              <p class="tip">もう少し落ち着いて返すなら “Sounds good!”</p>
            </div>
          </div>
        </div>
        <div style="height: 2px"></div>
        <img class="sticker stk" src="${STICKERS.coffee}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-07.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 50px 68px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #3a5bff;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #d8ff3f; color: #17171c; font-size: 15px; font-weight: 800;
      }
      h1 { margin: 16px 0 20px; font-size: 40px; font-weight: 900; letter-spacing: -0.025em; }
      .list { display: grid; gap: 11px; max-width: 900px; }
      .row {
        display: grid; grid-template-columns: 62px 1fr auto; align-items: center; gap: 18px;
        padding: 13px 22px; border-radius: 18px; border: 2.5px solid rgba(23, 23, 28, 0.16);
        background: #fff;
      }
      .row.hot { border-color: #17171c; background: #eef1ff; box-shadow: 0 5px 0 #17171c; }
      .num {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 4px 10px; border-radius: 999px; border: 2px solid #17171c;
        background: #f7f3ea; font-size: 15px; font-weight: 800;
      }
      .row.hot .num { background: #3a5bff; color: #fff; }
      .ja { font-size: 21px; font-weight: 700; display: inline-flex; align-items: center; gap: 10px; }
      .fav {
        padding: 2px 10px; border-radius: 999px; border: 2px solid #17171c;
        background: #d8ff3f; font-size: 13px; font-weight: 900; color: #17171c;
      }
      .en { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
      .stk { position: absolute; width: 146px; right: 44px; bottom: 48px; transform: rotate(-9deg); }
    </style></head><body>
      <div class="card">
        <div>
          <div class="top">
            <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
            <span class="badge display">5 WAYS / #07</span>
          </div>
          <h1>「ちょっと待って」の5通り。</h1>
          <div class="list">
            <div class="row"><span class="num display">01</span><span class="ja">丁寧な場面</span><span class="en display">Could you wait a moment?</span></div>
            <div class="row"><span class="num display">02</span><span class="ja">いつもの定番</span><span class="en display">Wait a moment.</span></div>
            <div class="row"><span class="num display">03</span><span class="ja">友達との会話</span><span class="en display">Hold on a sec.</span></div>
            <div class="row"><span class="num display">04</span><span class="ja">一瞬だけ止める</span><span class="en display">Give me a second.</span></div>
            <div class="row hot"><span class="num display">05</span><span class="ja">言葉が出ないとき <span class="fav">お気に入り</span></span><span class="en display">My brain just blanked.</span></div>
          </div>
        </div>
        <img class="sticker stk" src="${STICKERS.headphones}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-08.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 50px 68px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #18b57c;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #dff8ee; color: #0a6845; font-size: 15px; font-weight: 800;
      }
      h1 { margin: 10px 0 6px; font-size: 42px; font-weight: 900; letter-spacing: -0.025em; }
      .compare {
        display: grid; grid-template-columns: 0.86fr auto 1.14fr; gap: 20px; align-items: center;
      }
      .panel {
        border-radius: 26px; padding: 28px 30px; min-height: 256px;
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .before {
        border: 3px dashed rgba(23, 23, 28, 0.28);
        background: rgba(244, 240, 232, 0.72);
      }
      .now {
        border: 3.5px solid #17171c; background: #fff; box-shadow: 0 9px 0 #18b57c;
      }
      .label {
        display: inline-flex; align-self: flex-start; padding: 4px 12px; border-radius: 999px;
        font-size: 13px; font-weight: 800; letter-spacing: 0.04em;
      }
      .before .label { background: rgba(23, 23, 28, 0.08); color: #555562; }
      .now .label { background: #18b57c; color: #fff; }
      .ghost-row { display: flex; gap: 12px; align-items: center; padding-block: 16px; }
      .ghost {
        width: 52px; height: 52px; border-radius: 50%;
        border: 2.5px dashed rgba(23, 23, 28, 0.24);
        background: linear-gradient(135deg, rgba(255, 200, 90, 0.35), rgba(255, 130, 110, 0.25));
        display: grid; place-items: center;
      }
      .ghost-dot { width: 18px; height: 18px; border-radius: 50%; background: rgba(23, 23, 28, 0.14); }
      .ghost-bar { width: 22px; height: 7px; border-radius: 999px; background: rgba(23, 23, 28, 0.14); transform: rotate(-18deg); }
      .ghost-sq { width: 16px; height: 16px; border-radius: 4px; background: rgba(23, 23, 28, 0.14); transform: rotate(22deg); }
      .icon-row { display: flex; gap: 12px; align-items: center; padding-block: 14px; flex-wrap: nowrap; }
      .ic-pill {
        width: 58px; height: 58px; border-radius: 16px; border: 2.5px solid #17171c;
        background: #fffdf8; color: #17171c; display: grid; place-items: center;
        box-shadow: 0 3px 0 #17171c;
      }
      .ic-pill.accent { background: #d8ff3f; }
      .cap { margin: 0; font-size: 19px; font-weight: 700; color: #555562; line-height: 1.5; }
      .now .cap { color: #17171c; font-weight: 800; }
      .arrow {
        width: 48px; height: 48px; border-radius: 50%; background: #17171c; color: #d8ff3f;
        display: grid; place-items: center;
      }
      .foot-bar {
        display: flex; align-items: center; gap: 14px;
        font-size: 19px; font-weight: 800; color: #0a6845; padding-right: 170px;
      }
      .stk { position: absolute; width: 160px; right: 48px; bottom: 32px; transform: rotate(-7deg); }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
          <span class="badge display">DAY 01 → 14 / #08</span>
        </div>
        <h1>Offscript の画面から、絵文字を全部外した。</h1>
        <div class="compare">
          <div class="panel before">
            <span class="label display">BEFORE</span>
            <div class="ghost-row" aria-hidden="true">
              <span class="ghost"><span class="ghost-dot"></span></span>
              <span class="ghost"><span class="ghost-bar"></span></span>
              <span class="ghost"><span class="ghost-sq"></span></span>
              <span class="ghost"><span class="ghost-dot"></span></span>
            </div>
            <p class="cap">絵文字だらけの案。<br>少し賑やかすぎて、落ち着かない。</p>
          </div>
          <div class="arrow">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
          <div class="panel now">
            <span class="label display">NOW</span>
            <div class="icon-row" aria-hidden="true">
              <span class="ic-pill"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2.5"/><path d="M21 10.5v3"/><path d="M6 10.5v3"/></svg></span>
              <span class="ic-pill accent"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg></span>
              <span class="ic-pill"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.8"/><path d="M12 17.2h.01"/></svg></span>
              <span class="ic-pill"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a3.5 3.5 0 1 1 0 7h-1"/><path d="M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z"/><path d="M7 2v3M11 2v3M15 2v3"/></svg></span>
              <span class="ic-pill"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg></span>
            </div>
            <p class="cap">好きなノートや音楽アプリみたいに、<br>静かで、開きたくなる場所へ。</p>
          </div>
        </div>
        <div class="foot-bar">
          <span>代わりに作ったのは、4枚のステッカー。ヘッドホン · コーヒー · カメラ · カセット</span>
        </div>
        <img class="sticker stk" src="${STICKERS.cassette}" alt="">
      </div>
    </body></html>`,
  },
  {
    name: 'post-09.png',
    w: 1200,
    h: 675,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 675)}<style>
      .card {
        position: relative; width: 1200px; height: 675px; padding: 48px 64px;
        display: flex; flex-direction: column; justify-content: space-between;
        border: 14px solid #18b57c;
      }
      .top { display: flex; align-items: center; justify-content: space-between; }
      .brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
      .badge {
        padding: 6px 18px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #dff8ee; color: #0a6845; font-size: 15px; font-weight: 800;
      }
      .title-row { display: flex; align-items: baseline; justify-content: space-between; }
      h1 { margin: 8px 0 0; font-size: 40px; font-weight: 900; letter-spacing: -0.025em; }
      .sub-kicker { font-size: 28px; color: #18b57c; margin: 0; }
      .timeline { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; align-items: stretch; }
      .day {
        border-radius: 22px; border: 2.5px solid rgba(23, 23, 28, 0.18);
        background: #fff; padding: 22px 22px 20px; display: flex; flex-direction: column; gap: 12px;
      }
      .day.final {
        border: 3.5px solid #17171c; background: #eefbf5; box-shadow: 0 8px 0 #18b57c;
      }
      .day-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .day-pill {
        padding: 4px 12px; border-radius: 999px; border: 2px solid #17171c;
        background: #f7f3ea; font-size: 14px; font-weight: 800;
      }
      .day.final .day-pill { background: #18b57c; color: #fff; }
      .day-stage { font-size: 15px; font-weight: 800; color: #555562; }
      .day.final .day-stage { color: #0a6845; }
      .line {
        padding: 10px 12px; border-radius: 14px; background: #fffdf8; border: 1.5px solid rgba(23, 23, 28, 0.12);
      }
      .day.final .line { background: #fff; border-color: rgba(24, 181, 124, 0.45); }
      .who { font-size: 12px; font-weight: 800; color: #555562; margin-bottom: 2px; letter-spacing: 0.03em; }
      .who.sam { color: #ff5c35; }
      .say { margin: 0; font-size: 18px; font-weight: 800; line-height: 1.35; letter-spacing: -0.015em; }
      .say mark { background: #d8ff3f; padding: 0 4px; border-radius: 5px; }
      .toast {
        display: flex; align-items: center; justify-content: center; gap: 12px;
        padding: 16px 26px; border-radius: 999px; background: #17171c; color: #fffdf8;
        font-size: 21px; font-weight: 800; box-shadow: 0 6px 0 #d8ff3f;
      }
      .toast-star { color: #d8ff3f; font-size: 22px; }
    </style></head><body>
      <div class="card">
        <div class="top">
          <div class="brand display">${LOGO_SVG(42)} ${WORDMARK}</div>
          <span class="badge display">ISSUE 01 / #09</span>
        </div>
        <div class="title-row">
          <h1>作りたいのは、この瞬間。</h1>
          <p class="sub-kicker serif">Day 01 <span style="margin-inline:4px">→</span> Day 14</p>
        </div>
        <div class="timeline">
          <div class="day">
            <div class="day-head">
              <span class="day-pill display">Day 1</span>
              <span class="day-stage">初めて出会う</span>
            </div>
            <div class="line">
              <div class="who display">You</div>
              <p class="say display">“I’m very tired today.”</p>
            </div>
            <div class="line">
              <div class="who sam display">Sam</div>
              <p class="say display">“You could also say<br>‘I’m wiped!’”</p>
            </div>
          </div>
          <div class="day">
            <div class="day-head">
              <span class="day-pill display">Day 3</span>
              <span class="day-stage">意識して使う</span>
            </div>
            <div class="line">
              <div class="who display">You</div>
              <p class="say display">“I’m... wiped!”</p>
            </div>
            <div class="line">
              <div class="who sam display">Sam</div>
              <p class="say display">“Exactly!”</p>
            </div>
          </div>
          <div class="day final">
            <div class="day-head">
              <span class="day-pill display">Day 14</span>
              <span class="day-stage">自然に出る</span>
            </div>
            <div class="line">
              <div class="who sam display">Sam</div>
              <p class="say display">“Wanna grab dinner tonight?”</p>
            </div>
            <div class="line">
              <div class="who display">You</div>
              <p class="say display">“Maybe tomorrow.<br><mark>I’m wiped.</mark>”</p>
            </div>
          </div>
        </div>
        <div class="toast">
          <span class="toast-star">✦</span>
          <span>14日前に出会った表現を、今日はヒントなしで使えました。</span>
        </div>
      </div>
    </body></html>`,
  },
  {
    name: 'og-image.png',
    outDir: ASSETS,
    w: 1200,
    h: 630,
    html: `<!doctype html><html lang="ja"><head>${BASE_HEAD(1200, 630)}<style>
      .og {
        position: relative; width: 1200px; height: 630px; padding: 54px 66px;
        display: grid; grid-template-columns: 1.06fr 0.94fr; gap: 38px; align-items: center;
        border-bottom: 10px solid #17171c;
      }
      .og::before {
        content: ""; position: absolute; top: 0; left: 0; right: 0; height: 9px;
        background: linear-gradient(90deg, #ff5c35 0%, #ff5c35 40%, #3a5bff 40%, #3a5bff 76%, #d8ff3f 76%, #d8ff3f 100%);
      }
      .brand-row { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 24px; }
      .brand-row .wm { font-size: 36px; }
      .beta {
        margin-left: 6px; padding: 4px 12px; border-radius: 999px; background: #3a5bff; color: #fff;
        font-size: 13px; font-weight: 800; letter-spacing: 0.05em;
      }
      .kicker-row { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
      .eyebrow {
        display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 999px;
        border: 2.5px solid #17171c; background: #d8ff3f; box-shadow: 0 3px 0 #17171c;
        font-size: 15px; font-weight: 900;
      }
      .dot { width: 10px; height: 10px; border-radius: 50%; background: #ff5c35; }
      .kicker { font-size: 32px; color: #3a5bff; }
      h1 { margin: 0 0 20px; font-size: 56px; font-weight: 900; line-height: 1.24; letter-spacing: -0.03em; }
      .wave { position: relative; display: inline-block; z-index: 0; padding-inline: 2px; }
      .wave::after {
        content: ""; position: absolute; left: -3px; right: -3px; bottom: 0; height: 24px; z-index: -1;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 18' preserveAspectRatio='none'%3E%3Cpath d='M2 12C14 4 26 4 38 11C50 18 62 18 74 10C86 2 98 2 118 11' stroke='%23FFD84D' stroke-width='7' stroke-linecap='round' fill='none'/%3E%3C/svg%3E") no-repeat center / 100% 100%;
      }
      .sub { margin: 0 0 18px; font-size: 20px; font-weight: 700; color: #474754; line-height: 1.6; }
      .url { margin: 0; font-size: 16px; font-weight: 800; color: #555562; }
      .right { position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; }
      .card { width: 100%; border-radius: 24px; border: 3px solid #17171c; padding: 22px 26px; background: #fff; }
      .card-a { background: #fffcf2; box-shadow: 0 6px 0 #17171c; }
      .card-b { background: #fff; box-shadow: 0 9px 0 #ff5c35; }
      .meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
      .who-wrap { display: inline-flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 800; color: #555562; }
      .av {
        width: 30px; height: 30px; border-radius: 50%; border: 2px solid #17171c;
        display: grid; place-items: center; font-size: 12px; font-weight: 800; color: #17171c; background: #ffd84d;
      }
      .av.sam { background: #ff5c35; color: #fff; }
      .chip {
        padding: 3px 11px; border-radius: 999px; border: 2px solid #17171c; background: #ffd84d;
        font-size: 12px; font-weight: 800;
      }
      .chip.mint { border-color: #18b57c; background: #eefbf5; color: #0a6845; }
      .en-a { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.02em; }
      .en-b { margin: 0; font-size: 40px; font-weight: 800; letter-spacing: -0.03em; color: #ff5c35; }
      .tip {
        margin: 12px 0 0; padding: 9px 14px; border-radius: 12px; background: #dff8ee;
        font-size: 15px; font-weight: 800; color: #0a6845;
      }
      .mid-pill {
        padding: 6px 18px; border-radius: 999px; background: #17171c; color: #d8ff3f;
        font-size: 14px; font-weight: 800;
      }
      .log-sticker {
        position: absolute; left: -18px; bottom: -22px; transform: rotate(-5deg);
        padding: 7px 16px; border-radius: 999px; border: 2.5px solid #17171c;
        background: #18b57c; color: #fff; font-size: 15px; font-weight: 900; box-shadow: 0 3px 0 #17171c;
      }
      .stk-hp { position: absolute; width: 84px; right: -16px; top: -78px; transform: rotate(9deg); }
    </style></head><body>
      <div class="og">
        <div>
          <div class="brand-row">${LOGO_SVG(54)} ${WORDMARK} <span class="beta display">BETA</span></div>
          <div class="kicker-row">
            <span class="eyebrow"><span class="dot"></span>先行メンバー募集中</span>
            <span class="kicker serif">Go off script.</span>
          </div>
          <h1>意味は通じる。<br>でも、なんか硬い。<br>英語でも、<span class="wave">自分らしく。</span></h1>
          <p class="sub">いつもの英語に、自分らしい言い方をもう1つ。<br>14日前の表現が、ヒントなしで口から出る。</p>
          <p class="url display">shunsuke-max.github.io/offscript-lp</p>
        </div>
        <div class="right">
          <img class="sticker stk-hp" src="${STICKERS.headphones}" alt="">
          <div class="card card-a">
            <div class="meta">
              <span class="who-wrap"><span class="av display">You</span>いつものひとこと</span>
              <span class="chip">そのまま通じる</span>
            </div>
            <p class="en-a display">“I am very tired today.”</p>
          </div>
          <div class="mid-pill display">↓ Sound like yourself.</div>
          <div class="card card-b">
            <div class="meta">
              <span class="who-wrap"><span class="av sam display">Sam</span>もう1つの言い方</span>
              <span class="chip mint">自然！</span>
            </div>
            <p class="en-b display">“I’m wiped today.”</p>
            <p class="tip">もうヘトヘト、がそのまま伝わる。</p>
          </div>
          <div class="log-sticker">✦ こなれログ</div>
        </div>
      </div>
    </body></html>`,
  },
];

const filters = new Set(process.argv.slice(2).map((s) => s.replace(/\.png$/, '')));
const selected = filters.size
  ? templates.filter((t) => filters.has(t.name.replace(/\.png$/, '')))
  : templates;

if (!selected.length) {
  console.error(`No matching templates for: ${[...filters].join(', ')}`);
  process.exit(1);
}

for (const tpl of selected) {
  const tmpDir = mkdtempSync(join(tmpdir(), 'offscript-sns-'));
  const htmlPath = join(tmpDir, 'card.html');
  const outPath = join(tpl.outDir || OUT_DIR, tpl.name);
  writeFileSync(htmlPath, tpl.html, 'utf8');
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--user-data-dir=${join(tmpDir, 'profile')}`,
      `--window-size=${tpl.w},${tpl.h}`,
      '--virtual-time-budget=3500',
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' }
  );
  rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Rendered ${tpl.name} (${tpl.w}x${tpl.h})`);
}
