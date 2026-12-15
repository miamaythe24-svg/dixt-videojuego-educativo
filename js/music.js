/**
 * Música ambiental generativa (Web Audio): acordes suaves y notas en pentatónica,
 * al estilo "música para estudiar y trabajar". Se activa con el primer clic.
 */

const Music = (() => {
  let ctx, master, on = false, step = 0;
  const CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // Am - F - C - G
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function tone(m, t, d, v, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.1);
  }

  function pulse() {
    const t = ctx.currentTime + 0.05, ch = CH[Math.floor(step / 8) % 4];
    if (step % 8 === 0) ch.forEach((m) => tone(m - 12, t, 4.5, 0.05, "sine"));
    if (Math.random() < 0.65) tone(ch[Math.floor(Math.random() * 3)] + (Math.random() < 0.4 ? 24 : 12), t, 1.8, 0.045, "triangle");
    step++;
  }

  function label() { const b = document.getElementById("musicBtn"); if (b) b.textContent = on ? "🔊 Música" : "🔇 Música"; }

  function start() {
    if (ctx) { ctx.resume(); on = true; return label(); }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.9;
    const dl = ctx.createDelay(); dl.delayTime.value = 0.42;
    const fb = ctx.createGain(); fb.gain.value = 0.4;
    dl.connect(fb); fb.connect(dl); master.connect(ctx.destination); master.connect(dl); dl.connect(ctx.destination);
    on = true; setInterval(pulse, 750); pulse(); label();
  }

  function toggle() { if (!ctx) return start(); on = !on; on ? ctx.resume() : ctx.suspend(); label(); }

  addEventListener("pointerdown", (e) => { if (!ctx && !e.target.closest("#musicBtn")) start(); });
  document.getElementById("musicBtn").addEventListener("click", toggle);
  return { start, toggle };
})();
