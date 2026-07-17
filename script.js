/* =====================================================================
   AMBIENT PARTICLES — soft drifting gold specks behind the whole page
   ===================================================================== */
(function ambientParticles() {
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const COUNT = window.innerWidth < 600 ? 26 : 55;
  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      speed: Math.random() * 0.25 + 0.05,
      drift: Math.random() * 0.3 - 0.15,
      alpha: Math.random() * 0.5 + 0.15
    });
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#d4af37';
    for (const p of particles) {
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  tick();
})();

/* =====================================================================
   CONFETTI ENGINE — fires on load and on the "Celebrate" button
   ===================================================================== */
const Confetti = (function () {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let pieces = [];
  let w, h;
  let running = false;

  const COLORS = ['#d4af37', '#f4e1a6', '#e8b4b8', '#f5f0e6', '#9c7a25'];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function makePiece(originX) {
    return {
      x: originX !== undefined ? originX : Math.random() * w,
      y: -20 - Math.random() * 200,
      size: Math.random() * 8 + 5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      speedY: Math.random() * 2.5 + 2,
      speedX: Math.random() * 4 - 2,
      rotation: Math.random() * 360,
      rotSpeed: Math.random() * 8 - 4,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      life: 0
    };
  }

  function burst(count = 140) {
    for (let i = 0; i < count; i++) pieces.push(makePiece());
    if (!running) loop();
  }

  function loop() {
    running = true;
    ctx.clearRect(0, 0, w, h);
    pieces.forEach((p) => {
      p.life++;
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.life * 0.05) * 0.6;
      p.rotation += p.rotSpeed;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.life / 260);
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    pieces = pieces.filter((p) => p.y < h + 40 && p.life < 260);

    if (pieces.length > 0) {
      requestAnimationFrame(loop);
    } else {
      running = false;
      ctx.clearRect(0, 0, w, h);
    }
  }

  return { burst };
})();

/* =====================================================================
   INTERACTIONS
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Gentle confetti welcome on load
  setTimeout(() => Confetti.burst(90), 500);

  // "Celebrate" button — bigger burst
  const celebrateBtn = document.getElementById('celebrate-btn');
  celebrateBtn.addEventListener('click', () => Confetti.burst(180));

  // Envelope — click the wax seal (or the envelope itself) to open
  const envelope = document.getElementById('envelope');
  const waxSeal = document.getElementById('wax-seal');
  const hint = document.getElementById('envelope-hint');
  let envelopeOpened = false;

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    envelope.classList.add('is-open');
    hint.textContent = 'happy birthday, Yash 🤍';
    Confetti.burst(70);
  }

  waxSeal.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
  });

  // Gift — click to unwrap and reveal the hidden message
  const gift = document.getElementById('gift');
  const giftReveal = document.getElementById('gift-reveal');
  let giftOpened = false;

  function openGift() {
    if (giftOpened) return;
    giftOpened = true;
    gift.classList.add('is-open');
    setTimeout(() => giftReveal.classList.add('is-visible'), 250);
    Confetti.burst(120);
  }

  gift.addEventListener('click', openGift);
  gift.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); }
  });
});
