export interface Star {
  id: string;
  name?: string;
  ra: number;
  dec: number;
  mag: number;
  color: string;
}

export interface DeepSkyObject {
  id: string;
  name: string;
  commonName: string;
  type: 'Galaxy' | 'Nebula' | 'Open Cluster' | 'Globular Cluster' | 'Supernova Remnant';
  ra: number;
  dec: number;
  mag: number;
  sizeArcmin: number;
  description: string;
}

export interface MeteorShower {
  name: string;
  peakMonth: number; // 1-12
  peakDay: number;
  zhr: number;       // Zenithal Hourly Rate
  ra: number;        // Radiant RA (hours)
  dec: number;       // Radiant Dec (degrees)
  parentBody: string;
}

export const NAMED_STARS: Star[] = [
  { id: 'sirius', name: 'Sirius', ra: 6.7525, dec: -16.7161, mag: -1.46, color: '#dbeafe' },
  { id: 'canopus', name: 'Canopus', ra: 6.3992, dec: -52.6956, mag: -0.74, color: '#fef9c3' },
  { id: 'arcturus', name: 'Arcturus', ra: 14.2610, dec: 19.1825, mag: -0.05, color: '#fed7aa' },
  { id: 'vega', name: 'Vega', ra: 18.6156, dec: 38.7836, mag: 0.03, color: '#e0f2fe' },
  { id: 'capella', name: 'Capella', ra: 5.2781, dec: 45.9980, mag: 0.08, color: '#fef08a' },
  { id: 'rigel', name: 'Rigel', ra: 5.2423, dec: -8.2016, mag: 0.13, color: '#bae6fd' },
  { id: 'procyon', name: 'Procyon', ra: 7.6550, dec: 5.2250, mag: 0.34, color: '#fef9c3' },
  { id: 'betelgeuse', name: 'Betelgeuse', ra: 5.9195, dec: 7.4071, mag: 0.42, color: '#fdba74' },
  { id: 'altair', name: 'Altair', ra: 19.8464, dec: 8.8683, mag: 0.76, color: '#f0f9ff' },
  { id: 'aldebaran', name: 'Aldebaran', ra: 4.5987, dec: 16.5093, mag: 0.86, color: '#fdba74' },
  { id: 'antares', name: 'Antares', ra: 16.4901, dec: -26.4320, mag: 0.96, color: '#fca5a5' },
  { id: 'spica', name: 'Spica', ra: 13.4199, dec: -11.1614, mag: 0.97, color: '#bae6fd' },
  { id: 'pollux', name: 'Pollux', ra: 7.7553, dec: 28.0262, mag: 1.14, color: '#fed7aa' },
  { id: 'fomalhaut', name: 'Fomalhaut', ra: 22.9608, dec: -29.6222, mag: 1.16, color: '#f0f9ff' },
  { id: 'deneb', name: 'Deneb', ra: 20.6905, dec: 45.2803, mag: 1.25, color: '#e0f2fe' },
  { id: 'regulus', name: 'Regulus', ra: 10.1395, dec: 11.9672, mag: 1.36, color: '#bae6fd' },
  { id: 'castor', name: 'Castor', ra: 7.5767, dec: 31.8883, mag: 1.58, color: '#f0f9ff' },
  { id: 'bellatrix', name: 'Bellatrix', ra: 5.4188, dec: 6.3497, mag: 1.64, color: '#bae6fd' },
  { id: 'alnilam', name: 'Alnilam', ra: 5.6036, dec: -1.2019, mag: 1.69, color: '#bae6fd' },
  { id: 'alnitak', name: 'Alnitak', ra: 5.6793, dec: -1.9426, mag: 1.77, color: '#bae6fd' },
  { id: 'mintaka', name: 'Mintaka', ra: 5.5334, dec: -0.2991, mag: 2.23, color: '#bae6fd' },
  { id: 'saiph', name: 'Saiph', ra: 5.7959, dec: -9.6696, mag: 2.09, color: '#bae6fd' },
  { id: 'dubhe', name: 'Dubhe', ra: 11.0621, dec: 61.7510, mag: 1.79, color: '#fed7aa' },
  { id: 'merak', name: 'Merak', ra: 11.0307, dec: 56.3824, mag: 2.37, color: '#f0f9ff' },
  { id: 'phecda', name: 'Phecda', ra: 11.8972, dec: 53.6948, mag: 2.44, color: '#f0f9ff' },
  { id: 'megrez', name: 'Megrez', ra: 12.2570, dec: 57.0326, mag: 3.31, color: '#f0f9ff' },
  { id: 'alioth', name: 'Alioth', ra: 12.9005, dec: 55.9598, mag: 1.77, color: '#f0f9ff' },
  { id: 'mizar', name: 'Mizar', ra: 13.3988, dec: 54.9254, mag: 2.27, color: '#f0f9ff' },
  { id: 'alkaid', name: 'Alkaid', ra: 13.7923, dec: 49.3133, mag: 1.86, color: '#bae6fd' },
  { id: 'polaris', name: 'Polaris', ra: 2.5303, dec: 89.2641, mag: 1.98, color: '#fef9c3' },
  { id: 'schedar', name: 'Schedar', ra: 0.6751, dec: 56.5373, mag: 2.23, color: '#fed7aa' },
  { id: 'caph', name: 'Caph', ra: 0.1529, dec: 59.1498, mag: 2.27, color: '#fef9c3' },
  { id: 'gamma_cas', name: 'Navi', ra: 0.9451, dec: 60.7167, mag: 2.47, color: '#bae6fd' },
  { id: 'ruchbah', name: 'Ruchbah', ra: 1.4303, dec: 60.2353, mag: 2.68, color: '#f0f9ff' },
  { id: 'segin', name: 'Segin', ra: 1.9066, dec: 63.6701, mag: 3.37, color: '#bae6fd' },
  { id: 'sadr', name: 'Sadr', ra: 20.3705, dec: 40.2567, mag: 2.20, color: '#fef9c3' },
  { id: 'gienah_cyg', name: 'Gienah', ra: 20.7702, dec: 33.9703, mag: 2.46, color: '#fed7aa' },
  { id: 'delta_cyg', name: 'Fawaris', ra: 19.7496, dec: 45.1308, mag: 2.87, color: '#f0f9ff' },
  { id: 'albireo', name: 'Albireo', ra: 19.5120, dec: 27.9597, mag: 3.08, color: '#fde68a' }
];

export const DEEP_SKY_OBJECTS: DeepSkyObject[] = [
  { id: 'M31', name: 'M31', commonName: 'Andromeda Galaxy', type: 'Galaxy', ra: 0.7123, dec: 41.2689, mag: 3.4, sizeArcmin: 178, description: 'Closest major spiral galaxy to the Milky Way (2.5M light-years away)' },
  { id: 'M42', name: 'M42', commonName: 'Orion Nebula', type: 'Nebula', ra: 5.5881, dec: -5.3911, mag: 4.0, sizeArcmin: 85, description: 'Stellar nursery where thousands of new stars are forming' },
  { id: 'M45', name: 'M45', commonName: 'Pleiades (Seven Sisters)', type: 'Open Cluster', ra: 3.7833, dec: 24.1167, mag: 1.6, sizeArcmin: 110, description: 'Bright cluster of hot blue young stars in Taurus' },
  { id: 'M13', name: 'M13', commonName: 'Hercules Globular Cluster', type: 'Globular Cluster', ra: 16.6949, dec: 36.4613, mag: 5.8, sizeArcmin: 20, description: 'Dense ball of ~300,000 ancient stars' },
  { id: 'M57', name: 'M57', commonName: 'Ring Nebula', type: 'Nebula', ra: 18.8931, dec: 33.0292, mag: 8.8, sizeArcmin: 2.5, description: 'Glowing shell of gas shed by a dying Sun-like star' },
  { id: 'M1', name: 'M1', commonName: 'Crab Nebula', type: 'Supernova Remnant', ra: 5.5755, dec: 22.0145, mag: 8.4, sizeArcmin: 6, description: 'Remnant of a supernova observed on Earth in 1054 AD' },
  { id: 'M8', name: 'M8', commonName: 'Lagoon Nebula', type: 'Nebula', ra: 18.0633, dec: -24.3867, mag: 6.0, sizeArcmin: 90, description: 'Giant interstellar cloud in Sagittarius' },
  { id: 'M51', name: 'M51', commonName: 'Whirlpool Galaxy', type: 'Galaxy', ra: 13.4979, dec: 47.1952, mag: 8.4, sizeArcmin: 11, description: 'Classic face-on spiral galaxy interacting with a smaller companion' },
  { id: 'M44', name: 'M44', commonName: 'Beehive Cluster', type: 'Open Cluster', ra: 8.6733, dec: 19.6667, mag: 3.7, sizeArcmin: 95, description: 'Nearby open star cluster in Cancer visible to the naked eye' }
];

export const METEOR_SHOWERS: MeteorShower[] = [
  { name: 'Quadrantids', peakMonth: 1, peakDay: 3, zhr: 110, ra: 15.3, dec: 49.0, parentBody: 'Asteroid 2003 EH1' },
  { name: 'Lyrids', peakMonth: 4, peakDay: 22, zhr: 18, ra: 18.1, dec: 34.0, parentBody: 'Comet C/1861 G1 Thatcher' },
  { name: 'Eta Aquariids', peakMonth: 5, peakDay: 6, zhr: 50, ra: 22.5, dec: -1.0, parentBody: 'Comet 1P/Halley' },
  { name: 'Perseids', peakMonth: 8, peakDay: 12, zhr: 100, ra: 3.2, dec: 58.0, parentBody: 'Comet 109P/Swift-Tuttle' },
  { name: 'Orionids', peakMonth: 10, peakDay: 21, zhr: 20, ra: 6.3, dec: 16.0, parentBody: 'Comet 1P/Halley' },
  { name: 'Leonids', peakMonth: 11, peakDay: 17, zhr: 15, ra: 10.1, dec: 22.0, parentBody: 'Comet 55P/Tempel-Tuttle' },
  { name: 'Geminids', peakMonth: 12, peakDay: 14, zhr: 150, ra: 7.5, dec: 33.0, parentBody: 'Asteroid 3200 Phaethon' }
];

export const CONSTELLATION_LINES: [string, string][] = [
  ['betelgeuse', 'bellatrix'],
  ['betelgeuse', 'alnitak'],
  ['bellatrix', 'mintaka'],
  ['mintaka', 'alnilam'],
  ['alnilam', 'alnitak'],
  ['mintaka', 'rigel'],
  ['alnitak', 'saiph'],
  ['rigel', 'saiph'],
  ['dubhe', 'merak'],
  ['merak', 'phecda'],
  ['phecda', 'megrez'],
  ['megrez', 'dubhe'],
  ['megrez', 'alioth'],
  ['alioth', 'mizar'],
  ['mizar', 'alkaid'],
  ['caph', 'schedar'],
  ['schedar', 'gamma_cas'],
  ['gamma_cas', 'ruchbah'],
  ['ruchbah', 'segin'],
  ['deneb', 'sadr'],
  ['sadr', 'albireo'],
  ['delta_cyg', 'sadr'],
  ['sadr', 'gienah_cyg'],
  ['sirius', 'betelgeuse'],
  ['betelgeuse', 'procyon'],
  ['procyon', 'sirius'],
  ['vega', 'deneb'],
  ['deneb', 'altair'],
  ['altair', 'vega']
];

export function generateBackgroundStars(count = 3500): Star[] {
  const stars: Star[] = [];
  let seed = 421337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const palette = ['#dbeafe', '#f8fafc', '#fef9c3', '#fed7aa', '#bae6fd'];

  for (let i = 0; i < count; i++) {
    const ra = rand() * 24;
    const dec = (Math.asin(2 * rand() - 1) * 180) / Math.PI;
    const mag = 2.6 + Math.pow(rand(), 0.55) * 4.4;
    const color = palette[Math.floor(rand() * palette.length)];
    stars.push({ id: `bg_${i}`, ra, dec, mag, color });
  }
  return stars;
}
