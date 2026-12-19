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
<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
  <rect x="2" y="3" width="20" height="15" rx="6" fill="#FF5C35"/>
  <path d="M8 18L6 22L12.5 18H8Z" fill="#FF5C35"/>
  <path d="M7.5 10.5C8.7 8.8 10.5 8.8 12 10.5C13.5 12.2 15.3 12.2 16.5 10.5" stroke="#FFFDF8" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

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
      .wrap { display: grid; place-items: center; transform: translateY(14px); }
    </style></head><body><div class="wrap">${LOGO_SVG(470)}</div></body></html>`,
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
          <div class="brand display">${LOGO_SVG(40)} Offscript</div>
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
            <div class="brand display">${LOGO_SVG(36)} Offscript</div>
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
          <div class="brand display">${LOGO_SVG(36)} Offscript</div>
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
];

for (const tpl of templates) {
  const tmpDir = mkdtempSync(join(tmpdir(), 'offscript-sns-'));
  const htmlPath = join(tmpDir, 'card.html');
  const outPath = join(OUT_DIR, tpl.name);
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
