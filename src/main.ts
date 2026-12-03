import './style.css';
import {
  getLocalSiderealTime,
  getSolarSystemBodies,
  projectSky,
  raDecToAltAz,
  toJulianDate
} from './astro';
import {
  CONSTELLATION_LINES,
  generateBackgroundStars,
  NAMED_STARS,
  Star
} from './catalog';

const canvas = document.getElementById('sky') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

interface HitTarget {
  name: string;
  type: string;
  mag: number;
  az: number;
  alt: number;
  x: number;
  y: number;
}

const MIN_SCALE = 180;
const MAX_SCALE = 25000;
const DEFAULT_SCALE = 420;

const state = {
  centerAz: 180,
  centerAlt: 35,
  fovScale: DEFAULT_SCALE,
  lat: 53.2,
  lon: -105.7,
  simTime: Date.now(),
  timeSpeed: 1,
  paused: false,
  showGrid: true,
  showConstellations: true,
  showLabels: true,
  showAtmosphere: true,
  selectedName: ''
};

const bgStars = generateBackgroundStars(4500);
const allStars: Star[] = [...NAMED_STARS, ...bgStars];
let hitTargets: HitTarget[] = [];

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function applyZoom(factor: number) {
  state.fovScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, state.fovScale * factor));
}

function bindHoldZoom(id: string, factorPerFrame: number) {
  const btn = document.getElementById(id)!;
  let rafId = 0;
  const step = () => {
    applyZoom(factorPerFrame);
    rafId = requestAnimationFrame(step);
  };
  btn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    step();
  });
  const stop = () => cancelAnimationFrame(rafId);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
}

bindHoldZoom('btn-zoom-in', 1.035);
bindHoldZoom('btn-zoom-out', 0.966);

document.getElementById('btn-zoom-reset')!.addEventListener('click', () => {
  state.fovScale = DEFAULT_SCALE;
});

const activePointers = new Map<number, { x: number; y: number }>();
let dragMoved = false;
let lastPinchDist = 0;

canvas.addEventListener('pointerdown', (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragMoved = false;
  if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }
});

window.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  const prev = activePointers.get(e.pointerId)!;
  const curr = { x: e.clientX, y: e.clientY };

  if (activePointers.size === 1) {
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    if (Math.hypot(dx, dy) > 3) dragMoved = true;

    const sensitivity = 110 / state.fovScale;
    state.centerAz = (state.centerAz - dx * sensitivity + 360) % 360;
    state.centerAlt = Math.max(-85, Math.min(89, state.centerAlt + dy * sensitivity));
  } else if (activePointers.size === 2) {
    dragMoved = true;
    activePointers.set(e.pointerId, curr);
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (lastPinchDist > 0 && dist > 0) {
      applyZoom(dist / lastPinchDist);
    }
    lastPinchDist = dist;
  }

  activePointers.set(e.pointerId, curr);
});

window.addEventListener('pointerup', (e) => {
  if (activePointers.has(e.pointerId) && activePointers.size === 1 && !dragMoved) {
    handleSelect(e.clientX, e.clientY);
  }
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = 0;
});

window.addEventListener('pointercancel', (e) => {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = 0;
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  applyZoom(e.deltaY < 0 ? 1.15 : 0.87);
}, { passive: false });

function handleSelect(px: number, py: number) {
  let closest: HitTarget | null = null;
  let minDist = 18;
  for (const t of hitTargets) {
    const d = Math.hypot(t.x - px, t.y - py);
    if (d < minDist) {
      minDist = d;
      closest = t;
    }
  }
  const info = document.getElementById('object-info')!;
  if (closest) {
    state.selectedName = closest.name;
    info.textContent = `${closest.name} (${closest.type}) • Mag ${closest.mag.toFixed(2)} • Az ${closest.az.toFixed(1)}° Alt ${closest.alt.toFixed(1)}°`;
  } else {
    state.selectedName = '';
    info.textContent = 'Click any star or planet to inspect';
  }
}

function bindToggle(id: string, key: 'showGrid' | 'showConstellations' | 'showLabels' | 'showAtmosphere') {
  const btn = document.getElementById(id)!;
  btn.addEventListener('click', () => {
    state[key] = !state[key];
    btn.classList.toggle('active', state[key]);
  });
}
bindToggle('btn-grid', 'showGrid');
bindToggle('btn-constellations', 'showConstellations');
bindToggle('btn-labels', 'showLabels');
bindToggle('btn-atmosphere', 'showAtmosphere');

const btnPlay = document.getElementById('btn-play')!;
btnPlay.addEventListener('click', () => {
  state.paused = !state.paused;
  btnPlay.textContent = state.paused ? 'Play' : 'Pause';
});

document.getElementById('btn-rewind')!.addEventListener('click', () => {
  state.paused = false;
  btnPlay.textContent = 'Pause';
  state.timeSpeed = state.timeSpeed < 0 ? state.timeSpeed * 4 : -600;
});

document.getElementById('btn-forward')!.addEventListener('click', () => {
  state.paused = false;
  btnPlay.textContent = 'Pause';
  state.timeSpeed = state.timeSpeed > 1 ? state.timeSpeed * 4 : 600;
});

document.getElementById('btn-now')!.addEventListener('click', () => {
  state.simTime = Date.now();
  state.timeSpeed = 1;
  state.paused = false;
  btnPlay.textContent = 'Pause';
});

const inputLat = document.getElementById('input-lat') as HTMLInputElement;
const inputLon = document.getElementById('input-lon') as HTMLInputElement;
inputLat.addEventListener('change', () => {
  state.lat = Math.max(-90, Math.min(90, parseFloat(inputLat.value) || 0));
});
inputLon.addEventListener('change', () => {
  state.lon = Math.max(-180, Math.min(180, parseFloat(inputLon.value) || 0));
});

document.getElementById('btn-gps')!.addEventListener('click', () => {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition((pos) => {
    state.lat = Number(pos.coords.latitude.toFixed(2));
    state.lon = Number(pos.coords.longitude.toFixed(2));
    inputLat.value = String(state.lat);
    inputLon.value = String(state.lon);
  });
});

let lastFrame = performance.now();
const clockEl = document.getElementById('clock-display')!;
const fovBadgeEl = document.getElementById('fov-badge')!;

function render(now: number) {
  const dt = (now - lastFrame) / 1000;
  lastFrame = now;

  if (!state.paused) {
    state.simTime += dt * 1000 * state.timeSpeed;
  }

  const currentDate = new Date(state.simTime);
  clockEl.textContent = currentDate.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  const w = window.innerWidth;
  const h = window.innerHeight;
  const zoomRatio = state.fovScale / DEFAULT_SCALE;

  const fovDeg = 2 * Math.atan(h / (2 * state.fovScale)) * (180 / Math.PI);
  fovBadgeEl.textContent = fovDeg >= 10 ? `FOV ${fovDeg.toFixed(1)}°` : `FOV ${fovDeg.toFixed(2)}°`;

  const jd = toJulianDate(currentDate);
  const lst = getLocalSiderealTime(jd, state.lon);
  const bodies = getSolarSystemBodies(jd);
  const sun = bodies[0];
  const sunAltAz = raDecToAltAz(sun.ra, sun.dec, state.lat, lst);

  const dayFactor = state.showAtmosphere
    ? Math.max(0, Math.min(1, (sunAltAz.alt + 12) / 22))
    : 0;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (dayFactor > 0.05) {
    const rTop = Math.round(4 + dayFactor * 24);
    const gTop = Math.round(8 + dayFactor * 88);
    const bTop = Math.round(18 + dayFactor * 175);
    const rBot = Math.round(10 + dayFactor * 95);
    const gBot = Math.round(16 + dayFactor * 145);
    const bBot = Math.round(30 + dayFactor * 205);
    grad.addColorStop(0, `rgb(${rTop}, ${gTop}, ${bTop})`);
    grad.addColorStop(1, `rgb(${rBot}, ${gBot}, ${bBot})`);
  } else {
    grad.addColorStop(0, '#02040a');
    grad.addColorStop(1, '#081020');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (state.showGrid) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    const gridStep = fovDeg < 15 ? 2 : fovDeg < 35 ? 5 : 20;

    for (let alt = 0; alt <= 88; alt += gridStep) {
      ctx.beginPath();
      let started = false;
      for (let az = 0; az <= 360; az += 2) {
        const p = projectSky(az, alt, state.centerAz, state.centerAlt, state.fovScale, w, h);
        if (p.visible && p.x > -200 && p.x < w + 200 && p.y > -200 && p.y < h + 200) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    const azStep = fovDeg < 15 ? 5 : fovDeg < 35 ? 10 : 30;
    for (let az = 0; az < 360; az += azStep) {
      ctx.beginPath();
      let started = false;
      for (let alt = 0; alt <= 90; alt += 2) {
        const p = projectSky(az, alt, state.centerAz, state.centerAlt, state.fovScale, w, h);
        if (p.visible && p.x > -200 && p.x < w + 200 && p.y > -200 && p.y < h + 200) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
  }

  const magLimit = 4.6 + Math.log2(Math.max(1, zoomRatio)) * 0.65;
  const labelMagLimit = 2.3 + Math.log2(Math.max(1, zoomRatio)) * 0.75;
  const starSizeBoost = 1 + Math.log2(Math.max(1, zoomRatio)) * 0.22;

  const projectedNamed = new Map<string, { x: number; y: number; alt: number; az: number; star: Star }>();
  hitTargets = [];
  const starAlpha = Math.max(0.15, 1 - dayFactor * 0.85);

  for (const star of allStars) {
    if (!star.name && star.mag > magLimit) continue;

    const hz = raDecToAltAz(star.ra, star.dec, state.lat, lst);
    const p = projectSky(hz.az, hz.alt, state.centerAz, state.centerAlt, state.fovScale, w, h);
    if (!p.visible) continue;

    if (star.name) {
      projectedNamed.set(star.id, { x: p.x, y: p.y, alt: hz.alt, az: hz.az, star });
      hitTargets.push({
        name: star.name,
        type: 'Star',
        mag: star.mag,
        az: hz.az,
        alt: hz.alt,
        x: p.x,
        y: p.y
      });
    }

    if (p.x < -50 || p.x > w + 50 || p.y < -50 || p.y > h + 50) continue;
    if (hz.alt < -2 && state.showAtmosphere) continue;

    const r = Math.max(0.7, (5.4 - star.mag) * 0.58 * starSizeBoost);
    ctx.globalAlpha = starAlpha;
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();

    if (star.name && state.showLabels && star.mag < labelMagLimit) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(star.name, p.x + r + 4, p.y + 3);
    }
  }
  ctx.globalAlpha = 1;

  if (state.showConstellations) {
    ctx.strokeStyle = `rgba(96, 165, 250, ${0.34 * starAlpha})`;
    ctx.lineWidth = 1.15;
    for (const [aId, bId] of CONSTELLATION_LINES) {
      const a = projectedNamed.get(aId);
      const b = projectedNamed.get(bId);
      if (!a || !b) continue;
      if (state.showAtmosphere && a.alt < -5 && b.alt < -5) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  const bodyScale = Math.min(4.5, 1 + Math.log2(Math.max(1, zoomRatio)) * 0.55);

  for (const body of bodies) {
    const hz = raDecToAltAz(body.ra, body.dec, state.lat, lst);
    const p = projectSky(hz.az, hz.alt, state.centerAz, state.centerAlt, state.fovScale, w, h);
    if (!p.visible) continue;

    hitTargets.push({
      name: body.name,
      type: body.name === 'Sun' || body.name === 'Moon' ? body.name : 'Planet',
      mag: body.mag,
      az: hz.az,
      alt: hz.alt,
      x: p.x,
      y: p.y
    });

    if (hz.alt < -2 && state.showAtmosphere) continue;

    const radius = body.radiusPx * bodyScale;
    ctx.fillStyle = body.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();

    if (body.name === 'Saturn' && zoomRatio > 1.8) {
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.75)';
      ctx.lineWidth = Math.max(1.2, radius * 0.22);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, radius * 2.2, radius * 0.75, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (state.showLabels) {
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(body.name, p.x + radius + 6, p.y + 4);
    }
  }

  if (state.showAtmosphere) {
    ctx.fillStyle = '#050b14';
    ctx.beginPath();
    let firstPoint: { x: number; y: number } | null = null;
    for (let az = 0; az <= 360; az += 2) {
      const p = projectSky(az, 0, state.centerAz, state.centerAlt, state.fovScale, w, h);
      if (p.visible) {
        if (!firstPoint) {
          ctx.moveTo(p.x, p.y);
          firstPoint = p;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
    }
    if (firstPoint) {
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    let started = false;
    for (let az = 0; az <= 360; az += 2) {
      const p = projectSky(az, 0, state.centerAz, state.centerAlt, state.fovScale, w, h);
      if (p.visible) {
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      } else {
        started = false;
      }
    }
    ctx.stroke();
  }

  const cardinals = [
    { label: 'N', az: 0 },
    { label: 'NE', az: 45 },
    { label: 'E', az: 90 },
    { label: 'SE', az: 135 },
    { label: 'S', az: 180 },
    { label: 'SW', az: 225 },
    { label: 'W', az: 270 },
    { label: 'NW', az: 315 }
  ];

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 13px system-ui, sans-serif';
  for (const c of cardinals) {
    const p = projectSky(c.az, 1.5, state.centerAz, state.centerAlt, state.fovScale, w, h);
    if (p.visible && p.x > -50 && p.x < w + 50 && p.y > -50 && p.y < h + 50) {
      ctx.fillText(c.label, p.x - 6, p.y);
    }
  }

  if (state.selectedName) {
    const sel = hitTargets.find((t) => t.name === state.selectedName);
    if (sel) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sel.x, sel.y, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
