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

const state = {
  centerAz: 180,
  centerAlt: 35,
  fovScale: 420,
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

const bgStars = generateBackgroundStars(1800);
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
let dragging = false;
let dragMoved = false;
let lastX = 0;
let lastY = 0;

canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  dragMoved = false;
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  if (Math.hypot(dx, dy) > 3) dragMoved = true;
  lastX = e.clientX;
  lastY = e.clientY;

  const sensitivity = 110 / state.fovScale;
  state.centerAz = (state.centerAz - dx * sensitivity + 360) % 360;
  state.centerAlt = Math.max(-85, Math.min(89, state.centerAlt + dy * sensitivity));
});

window.addEventListener('pointerup', (e) => {
  if (dragging && !dragMoved) {
    handleSelect(e.clientX, e.clientY);
  }
  dragging = false;
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
  state.fovScale = Math.max(180, Math.min(2600, state.fovScale * zoomFactor));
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
    for (let alt = 0; alt <= 80; alt += 20) {
      ctx.beginPath();
      let started = false;
      for (let az = 0; az <= 360; az += 5) {
        const p = projectSky(az, alt, state.centerAz, state.centerAlt, state.fovScale, w, h);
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

    for (let az = 0; az < 360; az += 30) {
      ctx.beginPath();
      let started = false;
      for (let alt = 0; alt <= 90; alt += 5) {
        const p = projectSky(az, alt, state.centerAz, state.centerAlt, state.fovScale, w, h);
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
  }

  const projectedNamed = new Map<string, { x: number; y: number; alt: number; az: number; star: Star }>();
  hitTargets = [];
  const starAlpha = Math.max(0.15, 1 - dayFactor * 0.85);

  for (const star of allStars) {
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

    if (hz.alt < -2 && state.showAtmosphere) continue;

    const r = Math.max(0.65, (5.2 - star.mag) * 0.62);
    ctx.globalAlpha = starAlpha;
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();

    if (star.name && state.showLabels && star.mag < 2.3) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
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

    ctx.fillStyle = body.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, body.radiusPx, 0, Math.PI * 2);
    ctx.fill();

    if (state.showLabels) {
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(body.name, p.x + body.radiusPx + 5, p.y + 4);
    }
  }

  if (state.showAtmosphere) {
    ctx.fillStyle = '#050b14';
    ctx.beginPath();
    let firstPoint: { x: number; y: number } | null = null;
    for (let az = 0; az <= 360; az += 3) {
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
    for (let az = 0; az <= 360; az += 3) {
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
    if (p.visible) {
      ctx.fillText(c.label, p.x - 6, p.y);
    }
  }

  if (state.selectedName) {
    const sel = hitTargets.find((t) => t.name === state.selectedName);
    if (sel) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sel.x, sel.y, 13, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
