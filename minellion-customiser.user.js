// ==UserScript==
// @name         Minellion Customiser
// @namespace    oogway.minellion.customiser
// @version      4.0.9
// @description  Change how minellion.io looks for you: backgrounds, colours, buttons and text. Try on every name style from the shop. Both are in the game's menu, or press Alt+C and Alt+V.
// @match        https://minellion.io/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_getResourceURL
// @updateURL    https://merolmuspi.dev/minellion-customiser.user.js
// @downloadURL  https://merolmuspi.dev/minellion-customiser.user.js
// @resource     thumbs   https://merolmuspi.dev/customiser/thumbs.webp?22
// @resource     paleoak  https://merolmuspi.dev/customiser/paleoak.webp?2
// @resource     mushroom https://merolmuspi.dev/customiser/mushroom.webp?2
// @resource     ice      https://merolmuspi.dev/customiser/ice.webp?2
// @resource     dappled  https://merolmuspi.dev/customiser/dappled.webp?2
// @resource     desert   https://merolmuspi.dev/customiser/desert.webp
// @resource     grass    https://merolmuspi.dev/customiser/grass.webp
// @resource     cherry   https://merolmuspi.dev/customiser/cherry.webp
// @resource     nether   https://merolmuspi.dev/customiser/nether.webp
// @resource     deepdark https://merolmuspi.dev/customiser/deepdark.webp
// @resource     snow     https://merolmuspi.dev/customiser/snow.webp
// @resource     end      https://merolmuspi.dev/customiser/end.webp
// @resource     meadow   https://merolmuspi.dev/customiser/meadow.webp?2
// @resource     jungle   https://merolmuspi.dev/customiser/jungle.webp
// @resource     junglesunset https://merolmuspi.dev/customiser/junglesunset.webp
// @resource     aether   https://merolmuspi.dev/customiser/aether.webp
// @resource     aethersunset https://merolmuspi.dev/customiser/aethersunset.webp
// @resource     badlands https://merolmuspi.dev/customiser/badlands.webp
// @resource     badlandssunset https://merolmuspi.dev/customiser/badlandssunset.webp
// @resource     badlandsnight https://merolmuspi.dev/customiser/badlandsnight.webp
// @resource     basalt   https://merolmuspi.dev/customiser/basalt.webp
// @resource     bastion  https://merolmuspi.dev/customiser/bastion.webp
// @resource     theend   https://merolmuspi.dev/customiser/theend.webp
// ==/UserScript==

(() => {
  'use strict';

  // ---- helpers ----

  // an element with a class, properties and children: h('p.gray', { textContent: 'hi' })
  function h(what, props = {}, ...children) {
    const [tag, ...classes] = what.split('.');
    const e = document.createElement(tag);
    e.className = classes.join(' ');
    Object.assign(e, props);
    e.append(...children);
    return e;
  }
  const button = (text, onclick, cls = 'btn') => h('button', { type: 'button', className: cls, textContent: text, onclick });
  const addStyle = () => document.head.appendChild(document.createElement('style'));
  // text that goes between quotes in CSS
  const quoted = v => String(v).replace(/["\\\n\r\f]/g, '');

  // ---- settings ----

  const SETTINGS = 'mc-settings', PICTURE = 'mc-custom-bg', WORN = 'mc-wear';
  // in the order of the thumbnails in thumbs.webp
  const ARENAS = [
    ['paleoak', 'Pale Oak'], ['mushroom', 'Mushroom'], ['ice', 'Ice'], ['dappled', 'Dappled Forest'], ['desert', 'Desert'], ['grass', 'Grass'],
    ['cherry', 'Cherry'], ['nether', 'Nether'], ['deepdark', 'Deep Dark'], ['snow', 'Snow'], ['end', 'End'], ['meadow', 'Meadow Sunset'],
    ['jungle', 'Jungle'], ['junglesunset', 'Jungle Sunset'], ['aether', 'Aether'], ['aethersunset', 'Aether Sunset'],
    ['badlands', 'Badlands'], ['badlandssunset', 'Badlands Sunset'], ['badlandsnight', 'Badlands Night'], ['basalt', 'Basalt Deltas'],
    ['bastion', 'Bastion Remnant'], ['theend', 'The End']
  ];
  // [title, [key, label, type, default, min, max]...]
  const GROUPS = [
    ['Background', ['arena', 'Background', 'arena', ''], ['arenaPage', 'Also show outside games', 'checkbox', false], ['noWorld', 'Hide the 3D scene', 'checkbox', false],
      ['bg', 'Background colour', 'color', ''], ['bgImg', 'Background image link', 'text', '']],
    ['Colours', ['menu', 'Menus', 'color', ''], ['text', 'Text', 'color', ''], ['btn', 'Buttons', 'color', ''], ['btnText', 'Button text', 'color', ''],
      ['input', 'Text boxes', 'color', ''], ['answer', 'Answer box', 'color', ''], ['prompt', 'Prompt', 'color', ''], ['link', 'Links', 'color', '']],
    ['Size and filters', ['uiSize', 'UI size', 'range', 0, 0, 4], ['radius', 'Button roundness', 'range', -1, -1, 30], ['hue', 'Hue shift', 'range', 0, 0, 360],
      ['sat', 'Saturation %', 'range', 100, 0, 250], ['bright', 'Brightness %', 'range', 100, 40, 160], ['contrast', 'Contrast %', 'range', 100, 50, 180]],
    ['Hide', ['noLogo', 'Logo', 'checkbox', false], ['noSplash', 'Yellow splash text', 'checkbox', false], ['noFoot', 'Title footer', 'checkbox', false],
      ['noImg', 'Images', 'checkbox', false], ['noAnim', 'Animations', 'checkbox', false], ['noShadowText', 'Text shadows', 'checkbox', false],
      ['noModelShadow', 'Player shadows', 'checkbox', false]],
    ['Font, cursor and title', ['font', 'Font installed on your PC', 'text', ''], ['cursor', 'Cursor image link, 32px PNG', 'text', ''], ['title', 'Tab title', 'text', '']],
    ['Your own CSS', ['css', 'Your own CSS', 'textarea', '']]
  ];
  const FIELDS = GROUPS.flatMap(([, ...fields]) => fields);
  const DEFAULTS = Object.fromEntries(FIELDS.map(f => [f[0], f[3]]));
  const THEMES = {
    Purple: { bg: '#120a22', menu: '#1a0f30', btn: '#4c2a8c', btnText: '#e4d9ff', input: '#21103f', prompt: '#c4a8ff', noWorld: true },
    Ocean: { bg: '#06202b', menu: '#0a2c3a', btn: '#12647a', btnText: '#e6fbff', input: '#06202b', prompt: '#7ee8ff', noWorld: true },
    Jade: { bg: '#0b1f17', menu: '#10261e', btn: '#1f6b47', btnText: '#fff3c4', input: '#0b1f17', prompt: '#ffd96b', noWorld: true }
  };
  // links and CSS can load things from other sites, so someone else's theme only gets them after a question
  const RISKY = ['bgImg', 'cursor', 'css'];

  // the settings in an object that make sense, with the risky ones apart. null when there are none
  const isPicture = v => typeof v === 'string' && /^data:image\//i.test(v);
  function isLink(v) {
    if (isPicture(v.trim())) return true;
    try { return /^https?:$/.test(new URL(v.trim()).protocol); } catch { return false; }
  }

  function clean(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    // before 4.0.9 the size was kept as ui, where 2 stood for the game's own
    if (Object.hasOwn(raw, 'ui') && !Object.hasOwn(raw, 'uiSize')) raw = { ...raw, uiSize: +raw.ui === 2 ? 0 : raw.ui };
    const safe = {}, risky = {};
    let known = false;
    for (const [key, , type, , min, max] of FIELDS) {
      if (!Object.hasOwn(raw, key)) continue;
      known = true;
      const v = raw[key];
      if (type === 'color') { if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) safe[key] = v; }
      else if (type === 'checkbox') safe[key] = v === true;
      else if (type === 'range') { if (['number', 'string'].includes(typeof v) && v !== '' && Number.isFinite(+v)) safe[key] = Math.min(max, Math.max(min, +v)); }
      else if (type === 'arena') { if (v === 'custom' || ARENAS.some(a => a[0] === v)) safe[key] = v; }
      else if (typeof v === 'string' && v.trim() && (!['bgImg', 'cursor'].includes(key) || isLink(v))) (RISKY.includes(key) ? risky : safe)[key] = v;
    }
    return known ? { safe, risky } : null;
  }

  // says if it worked: storage can be full or blocked
  function save(key, value) {
    try { GM_setValue(key, value); return true; }
    catch (e) { console.warn('Minellion Customiser: could not save', key, e); return false; }
  }

  const stored = clean(GM_getValue(SETTINGS, null));
  let s = { ...DEFAULTS, ...stored?.safe, ...stored?.risky };
  let picture = GM_getValue(PICTURE, '');
  if (!isPicture(picture)) picture = '';

  // once: the picture of the older Custom Background script
  if (!GM_getValue('mc-moved', false)) {
    let old = null;
    try { old = localStorage.getItem('minellion_custom_background'); } catch { /* storage is blocked */ }
    if (isPicture(old) && !picture) {
      picture = old;
      save(PICTURE, old);
      if (!s.arena) { s.arena = 'custom'; save(SETTINGS, s); }
    }
    save('mc-moved', true);
  }

  // false: a data link in Violentmonkey too, like Tampermonkey gives
  const resource = name => { try { return GM_getResourceURL(name, false) || ''; } catch { return ''; } };
  const arenaUrl = () => s.arena === 'custom' ? picture : s.arena ? resource(s.arena) : '';

  // ---- the look of the game ----

  const lookStyle = addStyle(), arenaStyle = addStyle(), ownStyle = addStyle();

  function lookCss() {
    const css = [];
    const add = (selector, rules) => css.push(`${selector}{${rules.split(';').map(r => r + '!important').join(';')}}`);
    if (s.bg) add('html,body', `background:${s.bg}`);
    if (s.noWorld) add('#world', 'visibility:hidden');
    if (s.uiSize) add(':root', `--u:${s.uiSize}px`);
    if (s.menu) {
      add('.screen:not(.page)::before,.screen:not(.page)::after,.screen.page,.screen.page .screen-body,.nav-panel,.nav-body,html.about #about', `background:${s.menu}`);
      add('.tip', `border-image:none;background:${s.menu}`);
      add('.tip::after', 'display:none');
    }
    if (s.text) add('body,.white', `color:${s.text}`);
    if (s.font) add('body,.btn,.field', `font-family:"${quoted(s.font)}",MC,monospace`);
    // the game's buttons and boxes are pictures, which have to go before a colour or a round corner shows
    const round = s.radius >= 0;
    if (s.btn || round) add('.btn', `border-image:none;border-color:#0008;background:${s.btn || '#6b6b6b'}`);
    if (s.btn || round) add('.btn:hover,.btn:focus-visible', 'filter:brightness(1.25)');
    if (s.input || round) add('.field', `border-image:none;border-color:#888;background:${s.input || '#000'}`);
    if (s.answer) add('#answerBar .field', `border-image:none;border-color:#888;background:${s.answer}`);
    if (round) add('.btn,.field', `border-radius:${s.radius}px`);
    if (s.btnText) add('.btn', `color:${s.btnText}`);
    if (s.btn || round || s.btnText) add('.btn:disabled', 'filter:brightness(.55)');
    if (s.prompt) add('#promptText', `color:${s.prompt}`);
    if (s.link) add('a:not(.btn)', `color:${s.link}`);
    if (s.noShadowText) add('body,body *', 'text-shadow:none');
    if (s.noModelShadow) add('.shadow', 'display:none');
    if (s.noLogo) add('.logo h1', 'visibility:hidden');
    if (s.noSplash) add('.splash,.reveal-splash,.splash-tip', 'display:none');
    if (s.noFoot) add('.title-foot', 'display:none');
    if (s.noAnim) add('*,*::before,*::after', 'animation:none;transition:none');
    if (s.noImg) add('img', 'visibility:hidden');
    // a link can hold a ; so these two are not split
    if (s.bgImg && isLink(s.bgImg)) css.push(`html,body{background:url("${quoted(s.bgImg)}") center/cover fixed!important}`);
    if (s.cursor && isLink(s.cursor)) css.push(`body,body *{cursor:url("${quoted(s.cursor)}"),auto!important}`);
    return css.join('\n');
  }

  function filterCss() {
    if (!s.hue && s.sat === 100 && s.bright === 100 && s.contrast === 100) return '';
    return `html{filter:hue-rotate(${s.hue}deg) saturate(${s.sat}%) brightness(${s.bright}%) contrast(${s.contrast}%)}`;
  }

  // the pictures are large, so their style is only written when the choice changes
  let arenaShown = [];
  function applyArena() {
    const now = [s.arena, s.arenaPage, s.arena === 'custom' ? picture : ''];
    if (now.every((v, i) => v === arenaShown[i])) return;
    arenaShown = now;
    const url = quoted(arenaUrl());
    arenaStyle.textContent = !url ? '' : `:root{--mc-arena:url("${url}")}
      #room{--arena:var(--mc-arena)!important}
      .shop-arena{background:#000 var(--mc-arena) center 62%/cover!important}
      ${s.arenaPage ? 'html,body{background:var(--mc-arena) center/cover fixed!important}#world{visibility:hidden!important}' : ''}`;
  }

  // the tab title, kept when the game sets another one
  let gameTitle = document.title, ownTitle = null;
  const titleWatch = new MutationObserver(() => applyTitle());
  function applyTitle() {
    if (document.title !== ownTitle) gameTitle = document.title;
    titleWatch.disconnect();
    if (s.title) {
      document.title = s.title;
      ownTitle = document.title;
      titleWatch.observe(document.head, { childList: true, subtree: true, characterData: true });
    } else if (ownTitle !== null) {
      document.title = gameTitle;
      ownTitle = null;
    }
  }

  function apply() {
    const look = lookCss();
    lookStyle.textContent = look + filterCss();
    ownStyle.textContent = s.css;
    applyArena();
    applyTitle();
    drawSample(look);
  }

  let saving = 0;
  function saveNow() {
    clearTimeout(saving);
    if (saving) save(SETTINGS, s);
    saving = 0;
  }
  function change(settings) {
    s = { ...s, ...settings };
    apply();
    // a slider changes many times a second
    clearTimeout(saving);
    saving = setTimeout(saveNow, 300);
  }
  addEventListener('pagehide', saveNow);

  // ---- pages, drawn with the game's own stylesheet in a shadow root so no theme breaks them ----

  const PAGE_CSS = `
    .screen{position:fixed;inset:0;z-index:2147483647;outline:none;--rail:0px;--adedge:0px;--adside:0px;--adfoot:0px;--adshift:0px;--s:var(--u);
      font:400 calc(var(--u)*8)/calc(var(--u)*10) MC,ui-monospace,monospace;color:#fff;text-shadow:var(--s) var(--s) 0 #3f3f3f;color-scheme:dark}
    .snow .btn{border-image-slice:7 6 3 12 fill;border-image-width:calc(var(--u)*7) calc(var(--u)*6) calc(var(--u)*3) calc(var(--u)*12)}
    .btn.on{border-image-source:var(--btn-hi)}
    .screen-foot .btn{flex-basis:calc(var(--u)*110)}
    /* the game's picture for this loses its sides on half pixels */
    .field{--edge:#60636b;display:block;border:0;border-image:none;background:#000;height:calc(var(--u)*18);padding:calc(var(--u)*4) calc(var(--u)*3);margin:var(--u);width:calc(100% - var(--u)*2);
      box-shadow:0 calc(var(--u)*-1) var(--edge),0 var(--u) var(--edge),calc(var(--u)*-1) 0 var(--edge),var(--u) 0 var(--edge)}
    .field:focus{--edge:#c8cbd2}
    label .field{margin-top:calc(var(--u)*3)}
    .shop-tile.on{outline:var(--u) solid #ff5;outline-offset:var(--u)}

    .customiser{--u:2px;--us:2px}
    .customiser .col{display:flex;flex-direction:column;gap:24px;width:min(720px,calc(100% - 32px));margin:0 auto;padding:16px 0 24px}
    .sample{display:block;width:100%;border:0;box-shadow:0 0 0 2px #444}
    .themes,.arenas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
    .arenas{grid-template-columns:repeat(4,1fr);grid-column:1/-1;padding:2px}
    .arenas .shop-tile{padding:6px 6px 8px;gap:6px}
    .arenas i{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:16/9;background:#0006 center/cover;font-style:normal}
    .shop-sw{color:#fff;text-shadow:inherit;min-width:0}
    .shop-sw i{width:100%}
    .rows{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;padding-top:16px}
    .rows label{display:flex;align-items:center;gap:8px;min-height:32px}
    .rows label.text{display:block}
    .name{flex:1}
    .all{grid-column:1/-1}
    textarea.field{height:140px;line-height:20px;resize:vertical}
    input[type=color]{appearance:none;width:44px;height:28px;margin:2px;padding:0;border:0;background:none;cursor:pointer;box-shadow:0 0 0 2px #000}
    input[type=color]:hover,input[type=color]:focus-visible{box-shadow:0 0 0 2px #fff;outline:none}
    input[type=color]::-webkit-color-swatch-wrapper{padding:0}
    input[type=color]::-webkit-color-swatch{border:2px solid #ffffff80;border-radius:0}
    input[type=color]::-moz-color-swatch{border:2px solid #ffffff80;border-radius:0}
    .unset .btn{display:none}
    .unset input:not(:hover){opacity:.4}
    .check{position:relative;cursor:pointer}
    .check input{position:absolute;opacity:0;width:0;height:0;margin:0}
    .check .btn{width:56px}
    .check input:focus-visible+.btn{border-image-source:var(--btn-hi)}
    .ask{display:flex;flex-direction:column;gap:8px}
    .ask:empty{display:none}
    .ask .themes{grid-template-columns:1fr 1fr}

    .previews .cols{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*110);gap:calc(var(--u)*8);width:min(calc(var(--u)*560),calc(100% - var(--u)*16));margin:0 auto;padding:calc(var(--u)*8) 0 calc(var(--u)*12)}
    .find{display:grid;grid-template-columns:repeat(auto-fit,minmax(calc(var(--u)*92),1fr));gap:calc(var(--u)*4);align-items:end;white-space:nowrap}
    .tabs{display:flex;flex-wrap:wrap;gap:calc(var(--u)*2);padding:calc(var(--u)*4) 0}
    .tabs .btn{flex:1 1 0;min-width:max-content;padding:0 calc(var(--u)*4)}
    .shop-grid-items{grid-template-columns:repeat(auto-fill,minmax(calc(var(--u)*96),1fr))}
    .previews .shop-tile{justify-content:center}
    .shop-nm{white-space:nowrap}
    .worn{position:sticky;top:calc(var(--u)*8);align-self:start;text-align:center;display:flex;flex-direction:column;gap:calc(var(--u)*4)}
    .coins{color:#ff5}
    .note{grid-row:2;align-self:center;text-align:center}
    /* the game steps its own names by hand and keeps these paused */
    .mc-live,.mc-live::before,.mc-live::after,.mc-live .ns-l{animation-play-state:running!important}`;

  addStyle().textContent = `html[data-mc-page] #ui{visibility:hidden!important}
    .mc-live,.mc-live::before,.mc-live::after,.mc-live .ns-l{animation-play-state:running!important}`;

  const gameSheets = () => [...document.querySelectorAll('link[rel~="stylesheet"]')].map(l => l.href).filter(href => href.startsWith(location.origin + '/'));
  const isSnowing = () => document.documentElement.classList.contains('snow');

  const host = h('div'), wrap = h('div');
  let ready = null;
  // the shadow root, made when a page is first opened
  function prepare() {
    return ready ??= (() => {
      const root = host.attachShadow({ mode: 'open' });
      const sheets = gameSheets().map(href => new Promise(done => root.append(h('link', { rel: 'stylesheet', href, onload: done, onerror: done }))));
      root.append(h('style', { textContent: PAGE_CSS }), moves, wrap);
      const snow = () => { wrap.className = isSnowing() ? 'snow' : ''; };
      new MutationObserver(snow).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      snow();
      // typing here is not for the game
      for (const type of ['keydown', 'keyup', 'keypress']) host.addEventListener(type, e => e.stopPropagation());
      document.documentElement.append(host);
      return Promise.all(sheets);
    })();
  }

  // the game makes the animations of some effects as it needs them, in a sheet that does not reach in here
  const moves = h('style'), movesHere = new Set();
  function copyMoves() {
    for (const sheet of document.styleSheets) {
      if (sheet.href) continue;
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSKeyframesRule) || !rule.name.startsWith('ns-') || movesHere.has(rule.name)) continue;
        movesHere.add(rule.name);
        moves.append(rule.cssText);
      }
    }
  }

  // a page covers the game, so opening one leaves the ranked queue, like the game's shop does.
  // A match that was found just before that still opens, and then the page goes away. So it does
  // when a game starts, which is when the game shows the answer bar
  const gameWatch = new MutationObserver(records => {
    if (!records.some(r => ['room', 'answerBar'].includes(r.target.id) && !r.target.hidden)) return leaveQueue();
    openPage?.close();
    if (!document.getElementById('answerBar')?.hidden) document.getElementById('answer')?.focus();
  });
  function leaveQueue() {
    // the game turns its Ranked button off while it searches
    if (document.getElementById('rankedBtn')?.disabled) document.getElementById('rankedCancel')?.click();
  }
  function watchGame() {
    leaveQueue();
    for (const [id, attribute] of [['room', 'hidden'], ['answerBar', 'hidden'], ['rankedBtn', 'disabled']]) {
      const e = document.getElementById(id);
      if (e) gameWatch.observe(e, { attributes: true, attributeFilter: [attribute] });
    }
  }

  // a page like the game's own: title, scrolling middle and a row of buttons
  function page(name, build) {
    const el = h(`div.screen.${name.toLowerCase()}`, { tabIndex: -1, hidden: true });
    let built = false;
    const p = {
      name, el,
      async open() {
        if (openPage === p) return;
        openPage?.close();
        openPage = p;
        before = document.activeElement;
        watchGame();
        await prepare();
        if (openPage !== p) return;
        if (!built) { built = true; wrap.append(el); build(el, p.close); }
        el.hidden = false;
        document.documentElement.toggleAttribute('data-mc-page', true);
        el.focus();
      },
      close() {
        if (openPage !== p) return;
        openPage = null;
        gameWatch.disconnect();
        el.hidden = true;
        document.documentElement.removeAttribute('data-mc-page');
        before?.focus?.();
      }
    };
    return p;
  }
  let openPage = null, before = null;

  function layout(el, title, middle, ...buttons) {
    const body = h('div.screen-body', {}, middle);
    el.replaceChildren(h('div.screen-head', {}, h('h2', { textContent: title })), body, h('div.screen-foot', {}, ...buttons));
    return body;
  }

  // ---- customiser ----

  let sample = null;
  // the page covers the game, so this shows a small piece of it with the changes on
  function makeSample() {
    const links = gameSheets().map(href => h('link', { rel: 'stylesheet', href }).outerHTML).join('');
    return h('iframe.sample', {
      title: 'Preview', tabIndex: -1, onload: apply,
      srcdoc: `<!DOCTYPE html><html><head>${links}<style>
        #ui{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*70);gap:calc(var(--u)*8);align-items:center;padding:0 calc(var(--u)*8)}
        .tip{position:relative;text-align:center;margin:0 0 calc(var(--u)*10)}.answer-bar{margin:0}#world{background:#000 url(/img/arena30-wide.jpg) center/cover}
        .nav-panel{grid-template-rows:calc(var(--u)*20) auto}.nav-body{display:grid;gap:calc(var(--u)*4);justify-items:center}
        </style><style id="mc"></style></head><body><div id="world"></div><div id="ui">
        <div><div class="tip"><span id="promptText">Something in a cave</span></div><div id="answerBar" class="answer-bar"><input class="field" value="Answer" tabindex="-1"><button class="btn" tabindex="-1">Dig</button></div></div>
        <div class="nav-panel"><div class="nav-head">Menu</div><div class="nav-body"><button class="btn wide" tabindex="-1">Button</button><span>Text</span><a>Link</a></div></div>
        </div></body></html>`
    });
  }
  function drawSample(look) {
    const doc = sample?.contentDocument, style = doc?.getElementById('mc');
    if (!style) return;
    // without the filter, which is on this whole page already
    style.textContent = look + s.css;
    doc.documentElement.classList.toggle('snow', isSnowing());
    const url = quoted(arenaUrl());
    doc.getElementById('world').style.backgroundImage = url ? `url("${url}")` : '';
    if (url && s.arenaPage) doc.getElementById('world').style.setProperty('visibility', 'visible', 'important');
    else doc.getElementById('world').style.removeProperty('visibility');
    sample.style.height = `${(s.uiSize || 2) * 100}px`;
  }

  // smaller, so it stays quick to load and to store, and the middle of it in 16:9: the game stretches
  // a background to that shape
  async function readPicture(file) {
    const image = await createImageBitmap(file);
    const wide = Math.min(image.width, image.height * 16 / 9), high = wide * 9 / 16;
    const width = Math.max(1, Math.round(Math.min(1920, wide)));
    const canvas = h('canvas', { width, height: Math.max(1, Math.round(width * 9 / 16)) });
    canvas.getContext('2d').drawImage(image, (image.width - wide) / 2, (image.height - high) / 2, wide, high, 0, 0, canvas.width, canvas.height);
    image.close();
    return canvas.toDataURL('image/jpeg', 0.85);
  }

  const customiser = page('Customiser', (el, close) => {
    const ask = h('div.ask'), settings = h('div'), themes = h('div.themes');
    settings.style.display = 'contents';
    const say = (text, cls, ...more) => {
      ask.replaceChildren(h('p', { className: cls, textContent: text }), ...more);
      ask.scrollIntoView({ block: 'nearest' });
    };
    const set = all => { change(all); draw(); };
    // a first picture shows right away, not only in the next game
    const setArena = id => set({ arena: id, ...(id && !s.arena ? { arenaPage: true } : {}) });
    const switches = {}; // key -> shows a checkbox as it is now

    for (const [name, theme] of Object.entries(THEMES)) {
      const strip = h('i');
      strip.style.background = `linear-gradient(90deg,${['bg', 'menu', 'btn', 'prompt'].map((k, i) => `${theme[k]} ${i * 25}% ${i * 25 + 25}%`)})`;
      const b = button('', () => set(theme), 'shop-sw');
      b.append(strip, name);
      themes.append(b);
    }

    function arenaPicker() {
      const file = h('input', { type: 'file', accept: 'image/*', hidden: true });
      file.onchange = async () => {
        const chosen = file.files[0];
        if (!chosen) return;
        if (chosen.size > 20e6) say('That picture is over 20 MB. Choose a smaller one.', 'red');
        else {
          let next = '';
          try { next = await readPicture(chosen); } catch { /* said below */ }
          if (!isPicture(next)) say('Could not read that picture. Try a PNG or JPG.', 'red');
          else {
            picture = next;
            setArena('custom');
            if (save(PICTURE, next)) ask.replaceChildren();
            else say('The picture shows now but could not be saved. It is gone after a reload.', 'red');
          }
        }
        file.value = ''; // or choosing the same file again does nothing
      };
      const tile = (name, id, pic, onclick = () => setArena(id)) => {
        const b = button('', onclick, 'btn shop-tile');
        b.classList.toggle('on', s.arena === id);
        b.append(pic, name);
        return b;
      };
      const thumb = url => { const i = h('i'); i.style.backgroundImage = `url("${quoted(url)}")`; return i; };
      const sheet = resource('thumbs');
      return h('div.arenas', {},
        tile('Default', '', thumb('/img/arena30-wide.jpg')),
        ...ARENAS.map(([id, name], n) => {
          const pic = thumb(sheet);
          pic.style.backgroundSize = '100% auto';
          pic.style.backgroundPosition = `0 ${n / (ARENAS.length - 1) * 100}%`;
          return tile(name, id, pic);
        }),
        ...(picture ? [tile('Your picture', 'custom', thumb(picture))] : []),
        tile(picture ? 'Change picture' : 'Your picture', null, h('i', { textContent: '+' }), () => file.click()),
        file);
    }

    function field([key, name, type, , min, max]) {
      if (type === 'arena') return arenaPicker();
      const tag = h('span.name', { textContent: name });
      if (type === 'checkbox') {
        const state = h('span.btn.slim'), box = h('input', { type, oninput: () => { change({ [key]: box.checked }); switches[key](); } });
        switches[key] = () => { box.checked = s[key]; state.textContent = s[key] ? 'ON' : 'OFF'; };
        switches[key]();
        return h('label.check', {}, tag, box, state);
      }
      if (type === 'color') {
        const box = h('input', { type, value: s[key] || '#000000', oninput: () => { change({ [key]: box.value }); label.classList.remove('unset'); } });
        const label = h('label', {}, tag, button('Reset', e => {
          e.preventDefault();
          change({ [key]: '' });
          box.value = '#000000';
          label.classList.add('unset');
        }, 'btn slim'), box);
        label.classList.toggle('unset', !s[key]);
        return label;
      }
      if (type === 'range') {
        const text = h('span.slider-text');
        const show = () => { text.textContent = `${name}: ${s[key] === DEFAULTS[key] ? 'default' : s[key]}`; };
        const box = h('input', { type, min, max, value: s[key], oninput: () => { change({ [key]: +box.value }); show(); } });
        // setting the ends after the value would have moved it
        box.value = s[key];
        show();
        return h('label.slider', { ariaLabel: name }, box, text);
      }
      const box = h(`${type === 'textarea' ? 'textarea' : 'input'}.field`, { value: s[key], placeholder: ['bgImg', 'cursor'].includes(key) ? 'https://' : '', spellcheck: false, ariaLabel: name, oninput: () => {
        // the picture of a link is behind the 3D scene
        const first = key === 'bgImg' && !isLink(s.bgImg) && isLink(box.value);
        change({ [key]: box.value, ...(first ? { noWorld: true } : {}) });
        if (first) switches.noWorld();
      } });
      return type === 'textarea' ? h('div.all', {}, box) : h('label.text', {}, tag, box);
    }

    function draw() {
      settings.replaceChildren(...GROUPS.map(([title, ...fields]) =>
        h('section', {}, h('div.part-head', { textContent: title }), h('div.rows', {}, ...fields.map(field)))));
    }

    async function load() {
      let theme = null;
      try { theme = clean(JSON.parse(await navigator.clipboard.readText())); } catch { /* not a theme */ }
      if (!theme) return say('There is no theme on the clipboard.', 'red');
      if (theme.safe.arena === 'custom') delete theme.safe.arena; // their picture is not in the theme
      if (!RISKY.some(k => s[k].trim())) return use(theme);
      say('This replaces your own CSS and links.', '',
        h('div.themes', {}, button('Cancel', () => ask.replaceChildren()), button('Load it', () => use(theme))));
    }
    function use(theme) {
      set({ ...DEFAULTS, ...theme.safe });
      const extra = RISKY.filter(k => theme.risky[k]);
      if (!extra.length) return say('Theme loaded.', '');
      const labels = Object.fromEntries(FIELDS.map(f => [f[0], f[1]]));
      say('Colours and settings are loaded. The theme also has these. They can load things from other sites, which then see your IP.', '',
        h('textarea.field', { readOnly: true, value: extra.map(k => `${labels[k]}:\n${theme.risky[k]}`).join('\n\n') }),
        h('div.themes', {}, button('Leave out', () => ask.replaceChildren()), button('Use them', () => { ask.replaceChildren(); set(theme.risky); })));
    }

    const reset = button('Reset all', () => {
      if (reset.textContent === 'Reset all') {
        reset.textContent = 'Sure?';
        setTimeout(() => { reset.textContent = 'Reset all'; }, 3000);
        return;
      }
      reset.textContent = 'Reset all';
      ask.replaceChildren();
      set(DEFAULTS);
    });
    const copy = () => navigator.clipboard.writeText(JSON.stringify(s)).then(() => say('Theme copied.', ''), () => say('Could not copy the theme.', 'red'));

    sample = makeSample();
    draw();
    layout(el, 'Customiser', h('div.col', {}, sample, ask, themes, settings), reset, button('Copy theme', copy), button('Load theme', load), button('Done', close));
  });

  // ---- trying on the shop's name styles, with the game's own code for drawing names ----

  let worn = { name: '', list: [], ...GM_getValue(WORN, {}) };
  worn.list = Array.isArray(worn.list) ? worn.list.filter(id => typeof id === 'string') : [];
  if (typeof worn.name !== 'string') worn.name = '';
  let names = null, shop = null, itemOf = new Map();
  const loadShop = async () => {
    if (shop) return;
    [names, shop] = await Promise.all([import(location.origin + '/namestyle.js'), import(location.origin + '/shop-catalog.js')]);
    itemOf = new Map(shop.SHOP_ITEMS.map(i => [i.id, i]));
  };
  const wornItems = () => worn.list.map(id => itemOf.get(id)).filter(Boolean);
  const wearing = () => wornItems().reduce((look, item) => names.wearWith(look, item), null);
  function drawName(e, text, look, color = '#FFFFFF') {
    names.styleName(e, text, look, { color, own: true });
    e.classList.add('mc-live');
  }

  const marked = new Map(); // element -> what was in it
  function unmark(e) {
    const old = marked.get(e), ours = old.span.parentNode === e;
    if (ours) e.replaceChildren(...old.nodes);
    // when the game has drawn something else in it since, the class goes by that
    if (ours ? !old.plated : !e.matches('.ns-plated') && !e.querySelector('.ns-plated')) e.classList.remove('plated');
    e.removeAttribute('data-mc-me');
    marked.delete(e);
  }

  // the game can still change what was taken out, so then it goes back
  const keptWatch = new MutationObserver(records => {
    const back = [...marked].filter(([, old]) => records.some(r => old.nodes.some(n => n.contains(r.target)))).map(([e]) => e);
    back.forEach(unmark);
    mark(back);
  });

  // draws your name in the elements that hold it and nothing else
  function mark(elements) {
    for (const [e, old] of marked) if (!e.isConnected || old.span.parentNode !== e) unmark(e);
    const name = worn.name.trim(), look = wearing();
    if (!name || !look) return;
    const plate = !!names.wearItems(look)?.p;
    for (const e of elements) {
      if (!e.isConnected || e.textContent.trim() !== name || e.closest('[data-mc-me],script,style,textarea,option')) continue;
      if ([...e.children].some(c => c.textContent.trim() === name)) continue;
      const span = h('span');
      const nodes = [...e.childNodes];
      marked.set(e, { span, nodes, plated: e.classList.contains('plated') });
      for (const n of nodes) keptWatch.observe(n, { childList: true, subtree: true, characterData: true });
      drawName(span, name, look, getComputedStyle(e).color);
      e.replaceChildren(span);
      e.setAttribute('data-mc-me', '');
      if (plate) e.classList.add('plated');
    }
  }

  // the elements a change can have turned into the name: what was added and what it was added to
  let changed = new Map();
  function markChanged() {
    const nodes = changed, found = new Set(), longest = worn.name.trim().length;
    changed = new Map();
    for (const [node, added] of nodes) {
      if (!node.isConnected) continue;
      const e = node.nodeType === 1 ? node : node.parentElement;
      if (added && e === node) for (const child of node.querySelectorAll('*')) found.add(child);
      for (let up = e; up && up !== document.body && up.textContent.trim().length <= longest; up = up.parentElement) found.add(up);
    }
    mark(found);
  }
  const nameWatch = new MutationObserver(records => {
    if (!changed.size) setTimeout(markChanged, 200);
    for (const r of records) {
      if (!changed.has(r.target)) changed.set(r.target, false);
      for (const n of r.addedNodes) changed.set(n, true);
    }
  });

  let drawWorn = () => {};
  function dress() {
    nameWatch.disconnect();
    keptWatch.disconnect();
    for (const e of [...marked.keys()]) unmark(e);
    if (worn.name.trim() && worn.list.length) {
      mark(document.body.querySelectorAll('*'));
      nameWatch.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }
  let wornLater = 0;
  function wornNow() {
    clearTimeout(wornLater);
    wornLater = 0;
    save(WORN, worn);
    dress();
  }
  // while typing a name the page is only searched once it is there
  function setWorn(now, typing = false) {
    worn = { ...worn, ...now };
    drawWorn();
    clearTimeout(wornLater);
    if (typing) wornLater = setTimeout(wornNow, 400);
    else wornNow();
  }
  addEventListener('pagehide', () => { if (wornLater) wornNow(); });
  // on, or off when it is on already. A colour and a palette both colour the name, so only one of them fits
  function toggleItem(item) {
    const slot = i => i.type === 'palette' ? 'colour' : i.type;
    const others = wornItems().filter(i => item.type !== 'set' && i.type !== 'set' && slot(i) !== slot(item)).map(i => i.id);
    setWorn({ list: worn.list.includes(item.id) ? worn.list.filter(id => id !== item.id) : [...others, item.id] });
  }

  // the name on the account when signed in, asked the way the game asked. The rest of the reply is not kept
  async function accountName() {
    try {
      const asked = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.split('?')[0] === location.origin + '/api/me').pop();
      const me = await (await fetch(asked ?? '/api/me', { headers: { 'x-minellion': '1' } })).json();
      return me.signedIn && typeof me.name === 'string' ? me.name.trim() : '';
    } catch { return ''; }
  }

  const TYPES = [['plate', 'Name plates'], ['badge', 'Badges'], ['colour', 'Colours'], ['palette', 'Palettes'], ['effect', 'Effects'], ['set', 'Sets']];
  const FILTERS = [['Show: all', () => true], ['Show: for sale', i => !i.earned && i.sold !== false], ['Show: earned', i => !!i.earned]];
  const EARN = { streak: n => `Streak of ${n}`, place: n => `Place ${n} or better`, reached: n => `Reach the top ${n}` };
  function howToGet(item) {
    if (item.earned) { const [how, n] = Object.entries(item.earned)[0]; return EARN[how]?.(n) ?? 'Earned'; }
    return item.sold === false ? 'Not sold on its own' : `${shop.coinsOf(item) ?? '?'} coins`;
  }

  const previews = page('Previews', async (el, close) => {
    const done = button('Done', close);
    layout(el, 'Previews', h('p.note.gray', { textContent: 'Loading' }), done);
    try { await loadShop(); }
    catch {
      layout(el, 'Previews', h('p.note.red', { textContent: 'Could not load the shop. Reload the page to try again.' }), done);
      return;
    }

    let type = 'plate', filter = 0;
    const who = h('input.field', { value: worn.name, spellcheck: false, oninput: () => setWorn({ name: who.value }, true) });
    const find = h('input.field', { spellcheck: false, oninput: () => draw() });
    const show = button('', () => { filter = (filter + 1) % FILTERS.length; draw(); });
    const tabs = TYPES.map(([id, title]) => button(title, () => { type = id; find.value = ''; draw(); }));
    const grid = h('div'), none = h('p.gray.center', { textContent: 'Nothing found' }), side = h('div.worn');

    const tiles = shop.SHOP_ITEMS.filter(i => TYPES.some(t => t[0] === i.type)).map(item => {
      const parts = (item.parts ?? []).map(id => itemOf.get(id)?.name).filter(Boolean).join(', ');
      const name = h('span.shop-nm'), tag = h('span.shop-wear', { textContent: 'Wearing' });
      // Shimmer is white, so on a white name it does not show
      const under = item.type === 'effect' ? names.wearWith(null, itemOf.get('c-sky')) : null;
      drawName(name, item.name, names.wearWith(under, item));
      const tile = button('', () => toggleItem(item), 'btn shop-tile');
      tile.append(h('span.shop-top', {}, tag), name, ...[parts, howToGet(item)].filter(Boolean).map(t => h('span.shop-in.shop-sm', { textContent: t })));
      return { item, tile, tag, words: `${item.name} ${parts}`.toLowerCase() };
    });

    function draw() {
      const words = find.value.trim().toLowerCase();
      const hits = tiles.filter(t => FILTERS[filter][1](t.item) && (words ? t.words.includes(words) : t.item.type === type));
      show.textContent = FILTERS[filter][0];
      tabs.forEach((b, i) => b.classList.toggle('on', !words && TYPES[i][0] === type));
      grid.className = `shop-grid ${hits.length && hits.every(t => t.item.type === 'set') ? 'shop-grid-sets' : 'shop-grid-items'}`;
      grid.replaceChildren(...hits.map(t => t.tile));
      none.hidden = hits.length > 0;
      body.scrollTop = 0;
    }

    drawWorn = () => {
      for (const t of tiles) {
        const on = worn.list.includes(t.item.id);
        t.tile.classList.toggle('on', on);
        t.tag.hidden = !on;
      }
      const items = wornItems(), look = wearing(), name = h('span'), tag = h('p.shop-tag', {}, name), arena = h('div.shop-arena', {}, tag);
      drawName(name, worn.name.trim() || 'Your name', look);
      tag.classList.toggle('plated', !!names.wearItems(look)?.p);
      copyMoves();
      const url = quoted(arenaUrl());
      if (url) arena.style.backgroundImage = `url("${url}")`;
      const bought = items.filter(FILTERS[1][1]), drawn = names.wearItems(look);
      const unseen = drawn?.e?.effect === 'shimmer' && !drawn.n;
      side.replaceChildren(arena, h('p.gray', { textContent: items.map(i => i.name + (i.earned ? ' (earned)' : i.sold === false ? ' (not sold)' : '')).join(', ') || 'Nothing on' }),
        ...(bought.length ? [h('p.coins', { textContent: `${bought.reduce((sum, i) => sum + (shop.coinsOf(i) ?? 0), 0)} coins` })] : []),
        ...(unseen ? [h('p', { textContent: 'Shimmer is white. Put on a colour or palette to see it.' })] : []));
    };

    const labelled = (text, input) => h('label', {}, text, input);
    const main = h('div', {}, h('div.find', {}, labelled('Your name', who), labelled('Search', find), show), h('div.tabs', {}, ...tabs), grid, none);
    const body = layout(el, 'Previews', h('div.cols', {}, main, side), button('Take everything off', () => setWorn({ list: [] })), done);
    draw();
    drawWorn();
    if (!worn.name) accountName().then(name => {
      if (!name || worn.name) return;
      who.value = name;
      setWorn({ name });
    });
  });

  // ---- the game's menu ----

  const TILES = [[customiser, 'brush', true], [previews, 'name_tag', false]];
  const menus = document.getElementsByClassName('nav-tiles');
  function addTiles() {
    for (const menu of menus) {
      if (menu.querySelector('[data-mc-tile]')) continue;
      // the main menu is the one with the shop in it
      const own = [...menu.children];
      if (own.length < 7 && !own.some(t => /shop/i.test(t.textContent + (t.getAttribute('href') ?? '')))) continue;
      for (const [to, icon, wide] of TILES) {
        const pic = h('span.pic'), tile = button('', e => {
          e.stopPropagation();
          tile.closest('.nav-panel')?.querySelector('.nav-foot .btn')?.click(); // the menu's own Done
          to.open();
        }, 'btn nav-tile');
        pic.style.cssText = `background:url(/mc/tex/item/${icon}.png) 0 0/100% 100%;image-rendering:pixelated`;
        if (wide) tile.style.cssText = 'grid-column:span 2;flex-direction:row;gap:calc(var(--u)*4)';
        tile.dataset.mcTile = to.name;
        tile.append(pic, h('span.nav-label', { textContent: to.name }));
        menu.append(tile);
      }
    }
  }
  new MutationObserver(addTiles).observe(document.body, { childList: true, subtree: true });
  addTiles();

  // before the game sees them. AltGr is Ctrl+Alt on Windows and types letters
  addEventListener('keydown', e => {
    const to = e.altKey && !e.ctrlKey && !e.metaKey && { KeyC: customiser, KeyV: previews }[e.code];
    if (to) { if (!e.repeat) openPage === to ? to.close() : to.open(); } // held down it would flicker
    else if (e.key === 'Escape' && openPage) openPage.close();
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  apply();
  if (worn.name.trim() && worn.list.length) loadShop().then(dress, e => console.warn('Minellion Customiser: could not load the shop', e));
})();
