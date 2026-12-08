/* Persistent background music: continues across pages, time-compensated resume,
   fade in/out, volume + mute/pause remembered, control pill. */
(() => {
  'use strict';
  const KEY = 'bgMusicV2', SRC = 'audio/1.mp3', DEF_VOL = 0.35;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
  const st = { t: 0, at: Date.now(), playing: null, vol: DEF_VOL, ...load() };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...st, t: a.currentTime, at: Date.now() })); } catch {} };

  const a = new Audio(SRC); a.loop = true; a.preload = 'auto'; a.volume = 0;
  let fade = 0;
  const ramp = (to, ms = 500) => {
    cancelAnimationFrame(fade);
    const from = a.volume, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) fade = requestAnimationFrame(step);
    };
    fade = requestAnimationFrame(step);
  };

  // UI
  const ui = document.createElement('div');
  ui.id = 'music-pill';
  ui.innerHTML = `<button type="button" class="mp-btn" aria-label="Play or pause music" title="Music">
      <i class="bi bi-play-fill mp-play"></i><span class="mp-eq"><i></i><i></i><i></i><i></i></span></button>
    <input class="mp-vol" type="range" min="0" max="100" aria-label="Music volume">`;
  const btn = ui.querySelector('.mp-btn'), vol = ui.querySelector('.mp-vol');
  vol.value = Math.round(st.vol * 100);
  const render = () => { ui.classList.toggle('on', !a.paused); btn.setAttribute('aria-pressed', String(!a.paused)); };

  const play = async () => {
    try { await a.play(); st.playing = true; ramp(st.vol, 700); } catch { return false; }
    render(); save(); return true;
  };
  const pause = () => { st.playing = false; ramp(0, 250); setTimeout(() => { a.pause(); render(); save(); }, 260); };

  btn.addEventListener('click', e => { e.stopPropagation(); a.paused ? play() : pause(); });
  vol.addEventListener('input', () => { st.vol = vol.value / 100; if (!a.paused) a.volume = st.vol; save(); });

  const start = () => {
    document.body.appendChild(ui); render();
    // resume where the previous page left off, compensating for time spent loading
    const seek = () => {
      if (st.t && a.duration) a.currentTime = (st.t + (st.playing ? (Date.now() - st.at) / 1000 : 0)) % a.duration;
    };
    a.readyState > 0 ? seek() : a.addEventListener('loadedmetadata', seek, { once: true });

    if (st.playing === false) return;               // user paused earlier: stay paused
    play().then(ok => {
      if (ok) return;
      // autoplay blocked: start on first real gesture (new visitors or fresh sessions)
      const go = () => { if (st.playing !== false && a.paused) play(); ['pointerdown', 'keydown', 'touchend'].forEach(ev => removeEventListener(ev, go, true)); };
      ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, go, { capture: true, passive: true }));
    });
  };
  document.readyState !== 'loading' ? start() : document.addEventListener('DOMContentLoaded', start);

  // keep position fresh; fade out when leaving; mute while tab hidden
  setInterval(() => { if (!a.paused) save(); }, 400);
  addEventListener('pagehide', () => { if (!a.paused) { ramp(0, 120); } save(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (!a.paused) a.volume = 0; save(); }
    else if (!a.paused) ramp(st.vol, 400);
  });
})();
