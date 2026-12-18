// ---------- content ----------
const pages = [
  {
    kicker: 'a tiny secret',
    title: 'Hi, Francine',
    text: "I'm honestly way too shy to say this out loud, so I made a little corner of the internet just for you.",
    next: 'Keep reading'
  },
  {
    kicker: 'just so you know',
    title: 'You brighten my days',
    text: "Somehow, my day always gets a little brighter whenever I see you or talk to you. You probably don't even realize how easily you make people smile.",
    next: 'There’s more…'
  },
  {
    kicker: 'the confession',
    title: 'I have a little but crush on you',
    text: "No pressure at all. I just couldn't keep it to myself anymore. Would you maybe let me take you out sometime?",
    ask: true
  },
  {
    kicker: 'wait… really?!',
    title: 'You made my whole week',
    text: 'Go ahead and text me so we can plan our little date.',
    done: true
  }
];

const noLines = ['No', 'Are you sure?', 'Really?', 'Think again…', 'Wrong button!', 'Okay… fine, yes 💗'];

// ---------- elements ----------
const $ = (id) => document.getElementById(id);
const envelope = $('envelope');
const envelopeScene = $('envelopeScene');
const letterScene = $('letterScene');
const dotsEl = $('dots');
const kickerEl = $('kicker');
const titleEl = $('title');
const textEl = $('text');
const actionsEl = $('actions');
const signEl = $('sign');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let pageIndex = 0;
let typer = null;
let noTries = 0;

// ---------- falling petals ----------
(function makePetals() {
  const box = $('petals');
  const glyphs = ['♥', '❀', '✿', '♡'];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.textContent = glyphs[i % glyphs.length];
    p.style.left = Math.random() * 100 + 'vw';
    p.style.fontSize = 12 + Math.random() * 18 + 'px';
    p.style.animationDuration = 9 + Math.random() * 10 + 's';
    p.style.animationDelay = -Math.random() * 18 + 's';
    p.style.setProperty('--sway', (Math.random() - 0.5) * 160 + 'px');
    box.appendChild(p);
  }
})();

// ---------- open envelope ----------
envelope.addEventListener('click', () => {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');
  setTimeout(() => {
    envelopeScene.classList.add('hidden');
    letterScene.classList.remove('hidden');
    buildDots();
    show(0);
  }, reduceMotion ? 0 : 1100);
});

// ---------- letter rendering ----------
function buildDots() {
  dotsEl.innerHTML = '';
  pages.forEach(() => {
    const d = document.createElement('span');
    d.className = 'dot';
    d.textContent = '♥';
    dotsEl.appendChild(d);
  });
}

function typeText(el, full, done) {
  clearInterval(typer);
  if (reduceMotion) { el.textContent = full; done && done(); return; }
  el.textContent = '';
  el.classList.add('caret');
  let i = 0;
  typer = setInterval(() => {
    el.textContent = full.slice(0, ++i);
    if (i >= full.length) finishTyping(el, done);
  }, 22);
  // tap the paragraph to skip ahead
  el.onclick = () => { if (i < full.length) { i = full.length; el.textContent = full; finishTyping(el, done); } };
}

function finishTyping(el, done) {
  clearInterval(typer);
  el.classList.remove('caret');
  el.onclick = null;
  done && done();
}

function button(label, cls, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn ' + cls;
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

function show(i) {
  pageIndex = i;
  const page = pages[i];

  [...dotsEl.children].forEach((d, n) => d.classList.toggle('on', n <= i));

  kickerEl.textContent = page.kicker;
  titleEl.textContent = page.title;
  [kickerEl, titleEl].forEach((el) => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });

  actionsEl.innerHTML = '';
  signEl.style.visibility = page.done ? 'visible' : 'hidden';

  typeText(textEl, page.text, () => {
    actionsEl.classList.remove('swap');
    void actionsEl.offsetWidth;
    actionsEl.classList.add('swap');

    if (page.ask) renderAsk();
    else if (page.done) renderDone();
    else actionsEl.appendChild(button(page.next, 'btn-main', () => show(i + 1)));
  });
}

// ---------- the question ----------
function renderAsk() {
  noTries = 0;
  const yes = button('Yes', 'btn-main', celebrate);
  const no = button(noLines[0], 'btn-ghost', () => dodge(no, yes));
  no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(no, yes); });
  actionsEl.append(yes, no);
}

function dodge(no, yes) {
  noTries++;

  // after the last line, "No" gives up and becomes a yes
  if (noTries >= noLines.length - 1) {
    no.textContent = noLines[noLines.length - 1];
    no.style.transform = '';
    no.onclick = celebrate;
    no.addEventListener('click', celebrate, { once: true });
    return;
  }

  no.textContent = noLines[noTries];

  const scale = Math.min(1 + noTries * 0.1, 1.5);
  yes.style.transform = `scale(${scale})`;

  const box = actionsEl.getBoundingClientRect();
  const maxX = Math.max(0, (box.width - no.offsetWidth) / 2 - 8);
  const maxY = 26;
  const x = (Math.random() * 2 - 1) * maxX;
  const y = (Math.random() * 2 - 1) * maxY;
  no.style.transform = `translate(${x}px, ${y}px)`;
}

// ---------- the happy ending ----------
function renderDone() {
  const proof = document.createElement('div');
  proof.className = 'proof';
  proof.textContent = 'Screenshot this and send it to me as proof hehe';
  const again = button('Read it again ↺', 'btn-line', () => show(0));
  actionsEl.style.flexDirection = 'column';
  actionsEl.append(proof, again);
}

function celebrate() {
  actionsEl.style.flexDirection = '';
  show(3);
  burst();
}

// ---------- heart confetti (canvas) ----------
const canvas = $('fx');
const ctx = canvas.getContext('2d');
let parts = [];
let raf = null;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

function burst() {
  if (reduceMotion) return;
  const colors = ['#ff4d88', '#ff7aa8', '#ffb3cd', '#e84f86', '#ffe0ea', '#b52a5f'];
  for (let i = 0; i < 110; i++) {
    const angle = Math.random() * Math.PI - Math.PI; // upward fan
    const speed = 6 + Math.random() * 9;
    parts.push({
      x: innerWidth / 2,
      y: innerHeight * 0.6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 12 + Math.random() * 18,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[(Math.random() * colors.length) | 0],
      life: 0
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}

function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 260);
  for (const p of parts) {
    p.vy += 0.22;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life++;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.life / 260);
    ctx.fillStyle = p.color;
    ctx.font = `${p.size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♥', 0, 0);
    ctx.restore();
  }
  raf = parts.length ? requestAnimationFrame(tick) : null;
}