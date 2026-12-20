import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = resolve(import.meta.dirname);
const SVG_DIR = join(DIR, 'svg');
const PNG_DIR = join(DIR, 'png');
mkdirSync(PNG_DIR, { recursive: true });

const svgUri = (file) => `data:image/svg+xml;base64,${readFileSync(join(SVG_DIR, file)).toString('base64')}`;

const ITEMS = [
  { id: 'a-refined-bubble', short: 'A', label: 'A · Refined Bubble', tag: '正統進化', editorial: false, note: '現行の段差を解消した一筆吹き出し＋勢いあるS字' },
  { id: 'b-sticker-bubble', short: 'B', label: 'B · Sticker Bubble', tag: 'ステッカー感', editorial: false, note: '黒枠＋立体影＋傾き＋ライムの点でLPと完全統一' },
  { id: 'c-off-the-script', short: 'C', label: 'C · Off the Script', tag: 'コンセプト重視', editorial: false, note: '「台本の横線」からはみ出す波線で名前を図形化' },
  { id: 'd-wave-o', short: 'D', label: 'D · Wave “O”', tag: 'アプリ向き', editorial: false, note: '円の中に「O」× 波線を収めた洗練モノグラム' },
  { id: 'e-voice-wave', short: 'E', label: 'E · Voice Wave', tag: '音・音楽寄り', editorial: false, note: 'コバルトの吹き出し＋波形バーで音声らしさを強調' },
  { id: 'f-os-monogram', short: 'F', label: 'F · Editorial Os', tag: '雑誌・大人感', editorial: true, note: '黒角丸「Os」＋ゴシック×斜体セリフのロゴタイプ' },
  { id: 'g-hybrid-wave-o', short: 'G', label: 'G · Hybrid（D×F）', tag: 'イチオシ', editorial: true, note: 'ステッカー風 Wave “O” × 雑誌風「Off + 斜体 script」' },
];

const renderHtmlToPng = (html, w, h, outPath) => {
  const tmpDir = mkdtempSync(join(tmpdir(), 'offscript-logo-'));
  const htmlPath = join(tmpDir, 'render.html');
  writeFileSync(htmlPath, html, 'utf8');
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--user-data-dir=${join(tmpDir, 'profile')}`,
      `--window-size=${w},${h}`,
      '--virtual-time-budget=3500',
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' }
  );
  rmSync(tmpDir, { recursive: true, force: true });
};

const FONT_HEAD = `
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@700;800&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; overflow: hidden;
    font-family: "Zen Kaku Gothic New", "Hiragino Sans", sans-serif;
    color: #17171c;
    background-color: #fffdf8;
    background-image: radial-gradient(rgba(23, 23, 28, 0.08) 1.5px, transparent 1.5px);
    background-size: 24px 24px;
  }
  .display { font-family: "Plus Jakarta Sans", sans-serif; }
  .serif { font-family: "Instrument Serif", Georgia, serif; font-style: italic; }
  .wm { font-family: "Plus Jakarta Sans", sans-serif; font-weight: 800; letter-spacing: -0.03em; line-height: 1; }
  .wm em { font-family: "Instrument Serif", Georgia, serif; font-style: italic; font-weight: 400; color: #ff5c35; margin-left: 1px; letter-spacing: -0.01em; }
</style>`;

// 1. Render 512x512 individual PNG icon for every candidate
for (const item of ITEMS) {
  const uri = svgUri(`${item.id}.svg`);
  const html = `<!doctype html><html><head>${FONT_HEAD}<style>
    html, body { width: 512px; height: 512px; background-image: radial-gradient(rgba(23,23,28,0.06) 2px, transparent 2px); background-size: 28px 28px; display: grid; place-items: center; }
    img { width: 356px; height: 356px; display: block; }
  </style></head><body><img src="${uri}" alt=""></body></html>`;
  renderHtmlToPng(html, 512, 512, join(PNG_DIR, `${item.id}.png`));
  console.log(`Rendered png/${item.id}.png (512x512)`);
}

// 2. Render master icon overview sheet (all 7 side by side)
const iconCards = ITEMS.map((it, idx) => {
  const uri = svgUri(`${it.id}.svg`);
  const isHot = it.id === 'g-hybrid-wave-o';
  return `
  <div class="card ${isHot ? 'hot' : ''} ${idx === 6 ? 'wide' : ''}">
    <div class="ch">
      <span class="badge display">${it.label}</span>
      <span class="tag">${it.tag}</span>
    </div>
    <div class="row-main">
      <img class="big" src="${uri}" alt="">
      <div class="right-col">
        <div class="lockup">
          <img src="${uri}" alt="">
          <span class="wm" style="font-size:${it.editorial ? 30 : 28}px">${it.editorial ? 'Off<em style="font-size:38px">script</em>' : 'Offscript'}</span>
        </div>
        <div class="sizes">
          <div class="ios"><img src="${uri}" alt=""></div>
          <div class="circ"><img src="${uri}" alt=""></div>
          <div class="circ dark"><img src="${uri}" alt=""></div>
          <img class="fav" src="${uri}" alt="">
          <span class="cap-s">20px</span>
        </div>
        <p class="note">${it.note}</p>
      </div>
    </div>
  </div>`;
}).join('');

const sheetIconsHtml = `<!doctype html><html lang="ja"><head>${FONT_HEAD}<style>
  html, body { width: 1440px; height: 1120px; }
  .wrap { padding: 36px 46px; height: 100%; display: flex; flex-direction: column; gap: 20px; }
  .hd { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2.5px solid #17171c; padding-bottom: 14px; }
  .hd h1 { margin: 0; font-size: 30px; font-weight: 900; letter-spacing: -0.025em; }
  .hd p { margin: 4px 0 0; font-size: 14px; font-weight: 700; color: #555562; }
  .pill { padding: 6px 14px; border-radius: 999px; border: 2px solid #17171c; background: #d8ff3f; font-size: 13px; font-weight: 900; box-shadow: 0 3px 0 #17171c; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; flex: 1; }
  .card { background: #fff; border: 2.5px solid #17171c; border-radius: 22px; padding: 18px 22px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 0 rgba(23,23,28,0.1); }
  .card.hot { background: #fffdf2; box-shadow: 0 7px 0 #ff5c35; }
  .card.wide { grid-column: 1 / -1; }
  .ch { display: flex; align-items: center; justify-content: space-between; }
  .badge { padding: 4px 12px; border-radius: 999px; border: 2px solid #17171c; background: #f7f3ea; font-size: 13px; font-weight: 800; }
  .card.hot .badge { background: #ff5c35; color: #fff; }
  .tag { padding: 3px 10px; border-radius: 999px; border: 1.5px solid #17171c; background: #d8ff3f; font-size: 11px; font-weight: 900; }
  .row-main { display: flex; align-items: center; gap: 24px; padding-top: 8px; }
  .big { width: 108px; height: 108px; flex-shrink: 0; }
  .card.wide .big { width: 118px; height: 118px; }
  .right-col { display: flex; flex-direction: column; gap: 10px; flex: 1; }
  .lockup { display: flex; align-items: center; gap: 10px; }
  .lockup img { width: 32px; height: 32px; }
  .sizes { display: flex; align-items: center; gap: 10px; }
  .ios { width: 42px; height: 42px; border-radius: 11px; border: 1.5px solid rgba(23,23,28,0.16); background: #fffdf8; display: grid; place-items: center; }
  .ios img { width: 30px; height: 30px; }
  .circ { width: 38px; height: 38px; border-radius: 50%; border: 2px solid #17171c; background: #fffdf8; display: grid; place-items: center; }
  .circ.dark { background: #17171c; }
  .circ img { width: 25px; height: 25px; }
  .fav { width: 20px; height: 20px; margin-left: 6px; }
  .cap-s { font-size: 11px; font-weight: 800; color: #555562; }
  .note { margin: 0; font-size: 13px; font-weight: 700; color: #474754; }
</style></head><body><div class="wrap">
  <div class="hd">
    <div><h1>Offscript — 全7案マスター比較シート</h1><p>左: 大アイコン / 右上: ロゴタイプ横組み / 右中: アプリアイコン・X丸型(ライト/ダーク)・20pxタブ表示</p></div>
    <span class="pill display">7 CANDIDATES · A–G</span>
  </div>
  <div class="grid">${iconCards}</div>
</div></body></html>`;

renderHtmlToPng(sheetIconsHtml, 1440, 1120, join(PNG_DIR, 'sheet-all-logos.png'));
console.log('Rendered png/sheet-all-logos.png (1440x1120)');

// 3. Render real LP header mockup comparison sheet
const headerRows = ITEMS.map((it) => {
  const uri = svgUri(`${it.id}.svg`);
  const isHot = it.id === 'g-hybrid-wave-o';
  return `
  <div class="hrow ${isHot ? 'hot' : ''}">
    <div class="hlabel display">${it.short}</div>
    <div class="fake-header">
      <div class="fb">
        <img src="${uri}" alt="">
        <span class="wm" style="font-size:${it.editorial ? 25 : 23}px">${it.editorial ? 'Off<em style="font-size:31px">script</em>' : 'Offscript'}</span>
        <span class="beta display">BETA</span>
      </div>
      <div class="fn">
        <span>ミニデモ</span><span>こなれログ</span><span>よくある質問</span>
        <span class="cta">先行アクセスに登録</span>
      </div>
    </div>
    <div class="fake-sns">
      <div class="sns-top">
        <img src="${uri}" alt="">
        <span class="wm" style="font-size:${it.editorial ? 19 : 17}px">${it.editorial ? 'Off<em style="font-size:24px">script</em>' : 'Offscript'}</span>
      </div>
      <span class="sns-tag display">5 WAYS / #02</span>
    </div>
  </div>`;
}).join('');

const sheetContextHtml = `<!doctype html><html lang="ja"><head>${FONT_HEAD}<style>
  html, body { width: 1440px; height: 960px; }
  .wrap { padding: 36px 46px; height: 100%; display: flex; flex-direction: column; gap: 18px; }
  .hd { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2.5px solid #17171c; padding-bottom: 14px; }
  .hd h1 { margin: 0; font-size: 30px; font-weight: 900; letter-spacing: -0.025em; }
  .hd p { margin: 4px 0 0; font-size: 14px; font-weight: 700; color: #555562; }
  .pill { padding: 6px 14px; border-radius: 999px; border: 2px solid #17171c; background: #d8ff3f; font-size: 13px; font-weight: 900; box-shadow: 0 3px 0 #17171c; }
  .rows { display: grid; gap: 14px; flex: 1; align-content: center; }
  .hrow { display: grid; grid-template-columns: 50px 1fr 300px; gap: 16px; align-items: center; }
  .hlabel {
    width: 44px; height: 44px; border-radius: 50%; border: 2.5px solid #17171c; background: #fff;
    display: grid; place-items: center; font-size: 18px; font-weight: 800; box-shadow: 0 3px 0 #17171c;
  }
  .hrow.hot .hlabel { background: #ff5c35; color: #fff; }
  .fake-header {
    background: #fffdf8; border: 2.5px solid #17171c; border-radius: 18px; padding: 14px 24px;
    display: flex; align-items: center; justify-content: space-between; box-shadow: 0 4px 0 rgba(23,23,28,0.1);
  }
  .hrow.hot .fake-header { box-shadow: 0 5px 0 #ff5c35; }
  .fb { display: flex; align-items: center; gap: 9px; }
  .fb img { width: 32px; height: 32px; }
  .beta { padding: 2px 9px; border-radius: 999px; background: #3a5bff; color: #fff; font-size: 11px; font-weight: 800; }
  .fn { display: flex; align-items: center; gap: 20px; font-size: 14px; font-weight: 700; color: #363642; }
  .cta { padding: 7px 14px; border-radius: 999px; background: #ff5c35; color: #fff; border: 2px solid #17171c; box-shadow: 0 2px 0 #17171c; font-weight: 800; font-size: 13px; }
  .fake-sns {
    background: #fff; border: 3px solid #3a5bff; border-radius: 16px; padding: 16px 18px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .hrow.hot .fake-sns { border-color: #17171c; box-shadow: 0 4px 0 #d8ff3f; }
  .sns-top { display: flex; align-items: center; gap: 8px; }
  .sns-top img { width: 24px; height: 24px; }
  .sns-tag { padding: 3px 9px; border-radius: 999px; border: 1.5px solid #17171c; background: #d8ff3f; font-size: 10px; font-weight: 800; }
  .col-heads { display: grid; grid-template-columns: 50px 1fr 300px; gap: 16px; font-size: 12px; font-weight: 900; color: #555562; letter-spacing: 0.04em; margin-bottom: -8px; }
</style></head><body><div class="wrap">
  <div class="hd">
    <div><h1>Offscript — 実画面の試着比較（ヘッダー / SNSカード）</h1><p>実際の LP ヘッダーと X 投稿カードの左上に置いたときの見え方・バランスを比較</p></div>
    <span class="pill display">IN-CONTEXT PREVIEW</span>
  </div>
  <div class="col-heads display"><span></span><span>LP ヘッダー試着</span><span>SNS カード右上/左上</span></div>
  <div class="rows">${headerRows}</div>
</div></body></html>`;

renderHtmlToPng(sheetContextHtml, 1440, 960, join(PNG_DIR, 'sheet-real-contexts.png'));
console.log('Rendered png/sheet-real-contexts.png (1440x960)');
