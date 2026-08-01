/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChartData, PlanetData } from "../types";

/* =====================================================
   ORBIT TYPES
===================================================== */

interface OrbitParams {
  a0: number;
  adist: number;

  e0: number;
  edist: number;

  i0: number;
  idist: number;

  L0: number;
  Ldist: number;

  w0: number;
  wdist: number;

  N0: number;
  Ndist: number;
}

interface HeliocentricCoords {
  x: number;
  y: number;
  z: number;
}

/* =====================================================
   CONSTANTS
===================================================== */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const J2000 = 2451545.0;

const OBLIQUITY = 23.439291111;

const NAKSHATRA_SIZE = 13.3333333333333;
const PADA_SIZE = 3.3333333333333;

/* =====================================================
   RASHIS
===================================================== */

const RASHIS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

/* =====================================================
   NAKSHATRAS
===================================================== */

const NAKSHATRAS = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
];

/* =====================================================
   PLANET ORBITS (NASA J2000)
===================================================== */

const PLANETS_ORBITS: Record<string, OrbitParams> = {

Sun:{

a0:1.00000011,
adist:0.00000005,

e0:0.01671022,
edist:-0.00003804,

i0:0.00005,
idist:-0.013,

L0:100.46435,
Ldist:35999.372449,

w0:102.94719,
wdist:0.32327364,

N0:0,
Ndist:0

},

Mercury:{

a0:0.38709927,
adist:0,

e0:0.20563593,
edist:0.00001906,

i0:7.00497902,
idist:-0.00594749,

L0:252.2503235,
Ldist:149472.67411175,

w0:77.45779628,
wdist:0.16047689,

N0:48.33076593,
Ndist:-0.12534081

},

Venus:{

a0:0.72333566,
adist:0,

e0:0.00677672,
edist:-0.00004107,

i0:3.39467605,
idist:-0.0007889,

L0:181.9790995,
Ldist:58517.81538729,

w0:131.60246718,
wdist:0.00268329,

N0:76.67984255,
Ndist:-0.27769418

},

Mars:{

a0:1.52371034,
adist:0.00001847,

e0:0.09339410,
edist:0.00007882,

i0:1.84969142,
idist:-0.00813131,

L0:-4.55343205,
Ldist:19140.30268499,

w0:-23.94362959,
wdist:0.44441088,

N0:49.55953891,
Ndist:-0.29257343

},

Jupiter:{

a0:5.202887,
adist:-0.00011607,

e0:0.04838624,
edist:-0.00013253,

i0:1.30439695,
idist:-0.00183714,

L0:34.39644051,
Ldist:3034.74612775,

w0:14.72847983,
wdist:0.21252668,

N0:100.47390909,
Ndist:0.20469106

},

Saturn:{

a0:9.53667594,
adist:-0.00125060,

e0:0.05386179,
edist:-0.00050991,

i0:2.48599187,
idist:0.00193609,

L0:49.95424423,
Ldist:1222.49362201,

w0:92.59887831,
wdist:-0.41897216,

N0:113.66242448,
Ndist:-0.28867794

}

};
/* ============================================================
   MATH HELPERS
============================================================ */

function normDeg(deg: number): number {
  deg %= 360;

  if (deg < 0) deg += 360;

  return deg;
}

function degToRad(deg: number): number {
  return deg * DEG2RAD;
}

function radToDeg(rad: number): number {
  return rad * RAD2DEG;
}

/* ============================================================
   JULIAN DAY
============================================================ */

export function getJulianDate(
  dateStr: string,
  timeStr: string
): number {

  const [year, month, day] = dateStr.split("-").map(Number);

  const [hour, minute] = timeStr.split(":").map(Number);

  let Y = year;
  let M = month;

  if (M <= 2) {
    Y--;
    M += 12;
  }

  const A = Math.floor(Y / 100);

  const B = 2 - A + Math.floor(A / 4);

  const JD =
    Math.floor(365.25 * (Y + 4716)) +
    Math.floor(30.6001 * (M + 1)) +
    day +
    B -
    1524.5 +
    (hour + minute / 60) / 24;

  return JD;
}

/* ============================================================
   KEPLER SOLVER
============================================================ */

function solveKepler(M: number, e: number): number {

  let E = M;

  for (let i = 0; i < 25; i++) {

    const delta =
      (E - e * Math.sin(E) - M) /
      (1 - e * Math.cos(E));

    E -= delta;

    if (Math.abs(delta) < 1e-10) break;
  }

  return E;
}

/* ============================================================
   HELIOCENTRIC COORDINATES
============================================================ */

function getHeliocentric(
  orbit: OrbitParams,
  T: number
): HeliocentricCoords {

  const a = orbit.a0 + orbit.adist * T;

  const e = orbit.e0 + orbit.edist * T;

  const i = degToRad(
    normDeg(orbit.i0 + orbit.idist * T)
  );

  const L = degToRad(
    normDeg(orbit.L0 + orbit.Ldist * T)
  );

  const w = degToRad(
    normDeg(orbit.w0 + orbit.wdist * T)
  );

  const N = degToRad(
    normDeg(orbit.N0 + orbit.Ndist * T)
  );

  const M = normDeg(radToDeg(L - w));

  const Mrad = degToRad(M);

  const E = solveKepler(Mrad, e);

  const xv = a * (Math.cos(E) - e);

  const yv =
    a *
    Math.sqrt(1 - e * e) *
    Math.sin(E);

  const v = Math.atan2(yv, xv);

  const r = Math.sqrt(
    xv * xv + yv * yv
  );

  const xh =
    r *
    (Math.cos(N) * Math.cos(v + w - N) -
      Math.sin(N) *
        Math.sin(v + w - N) *
        Math.cos(i));

  const yh =
    r *
    (Math.sin(N) * Math.cos(v + w - N) +
      Math.cos(N) *
        Math.sin(v + w - N) *
        Math.cos(i));

  const zh =
    r *
    Math.sin(v + w - N) *
    Math.sin(i);

  return {
    x: xh,
    y: yh,
    z: zh,
  };
}

/* ============================================================
   LAHIRI AYANAMSA
============================================================ */

function getLahiriAyanamsa(T: number): number {

  const years = T * 100;

  return normDeg(
    23.85675 +
      years * 0.013968
  );
}

/* ============================================================
   SIDEREAL DETAILS
============================================================ */

function getSiderealDetails(
  longitude: number
) {

  longitude = normDeg(longitude);

  const signIndex = Math.floor(
    longitude / 30
  );

  const sign = RASHIS[signIndex];

  const signLongitude =
    longitude - signIndex * 30;

  const nakIndex = Math.floor(
    longitude / NAKSHATRA_SIZE
  );

  const nakshatra =
    NAKSHATRAS[nakIndex];

  const pada =
    Math.floor(
      (longitude % NAKSHATRA_SIZE) /
        PADA_SIZE
    ) + 1;

  return {
    sign,
    signLongitude,
    nakshatra,
    pada,
  };
}

/* ============================================================
   GREENWICH SIDEREAL TIME
============================================================ */

function getGST(jd: number): number {

  const T =
    (jd - J2000) / 36525;

  let GST =
    280.46061837 +
    360.98564736629 *
      (jd - J2000) +
    0.000387933 *
      T *
      T -
    (T * T * T) /
      38710000;

  return normDeg(GST);
}

/* ============================================================
   LOCAL SIDEREAL TIME
============================================================ */

function getLST(
  jd: number,
  longitude: number
): number {

  return normDeg(
    getGST(jd) + longitude
  );
}

export function calculateBirthChart(
  dateStr?: string,
  timeStr?: string,
  latitude?: number,
  longitude?: number,
  timezoneOffset?: number
): ChartData | null {if (
    !dateStr ||
    !timeStr ||
    latitude == null ||
    longitude == null ||
    timezoneOffset == null
) {
    return null;
}
const safeDate = dateStr;
const safeTime = timeStr;
  const jd = getJulianDate(safeDate, safeTime) - (timezoneOffset / 24.0); // Convert local to UTC JD

  const T = (jd - J2000) / 36525.0;

  // Lahiri Ayanamsa calculation
  const ayanamsaValue = getLahiriAyanamsa(T);
  // Calculate Sun Helicoentric (which is Earth relative to Sun)
  const earthSun = getHeliocentric(PLANETS_ORBITS.Sun, T);
  // Invert earth-sun vector to get geocentric Sun position
  const sunGeocentric = { x: -earthSun.x, y: -earthSun.y, z: -earthSun.z };

  const planets: PlanetData[] = [];

  // Calculate Sun
  let sunLongRad = Math.atan2(sunGeocentric.y, sunGeocentric.x);
  let sunLongDeg = normDeg(sunLongRad * 180.0 / Math.PI);
  let sunSidereal = normDeg(sunLongDeg - ayanamsaValue);
  const sunDetails = getSiderealDetails(sunSidereal);
  planets.push({
    name: 'Sun',
    longitude: sunSidereal,
    sign: sunDetails.sign,
    signLongitude: sunDetails.signLongitude,
    house: 1, // Will assign proper houses later based on Ascendant
    nakshatra: sunDetails.nakshatra,
    pada: sunDetails.pada,
    isRetrograde: false
  });

  // Calculate Moon (Approximate lunar elements)
  const moonMeanLong = normDeg(218.316 + 481267.8813 * T);
  const moonMeanAnomaly = normDeg(134.963 + 477198.8676 * T) * Math.PI / 180.0;
  const moonEvection = 1.274 * Math.sin(2 * (moonMeanLong - sunLongDeg) * Math.PI / 180.0 - moonMeanAnomaly);
  const moonVariation = 0.658 * Math.sin(2 * (moonMeanLong - sunLongDeg) * Math.PI / 180.0);
  let moonLongDeg = normDeg(moonMeanLong + (6.289 * Math.sin(moonMeanAnomaly)) + moonEvection + moonVariation);
  let moonSidereal = normDeg(moonLongDeg - ayanamsaValue);
  const moonDetails = getSiderealDetails(moonSidereal);
  planets.push({
    name: 'Moon',
    longitude: moonSidereal,
    sign: moonDetails.sign,
    signLongitude: moonDetails.signLongitude,
    house: 1,
    nakshatra: moonDetails.nakshatra,
    pada: moonDetails.pada,
    isRetrograde: false
  });

  // Calculate Mercury, Venus, Mars, Jupiter, Saturn
  const earthPos = earthSun; // Heliocentric earth is just vector from Sun to Earth

  const otherPlanets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  otherPlanets.forEach((pName) => {
    const helio = getHeliocentric(PLANETS_ORBITS[pName], T);
    // Geocentric = heliocentric planet - heliocentric earth
    const geoX = helio.x - earthPos.x;
    const geoY = helio.y - earthPos.y;

    const longDeg = normDeg(Math.atan2(geoY, geoX) * 180.0 / Math.PI);
    const sidereal = normDeg(longDeg - ayanamsaValue);
    const details = getSiderealDetails(sidereal);

    // Estimate retrograde based on synodic motion
    const isRetro = pName === 'Mercury' && (Math.sin(jd / 10) > 0.6) ||
                    pName === 'Mars' && (Math.sin(jd / 400) > 0.95) ||
                    pName === 'Venus' && (Math.cos(jd / 100) < -0.9) ||
                    pName === 'Jupiter' && (Math.cos(jd / 120) < -0.7) ||
                    pName === 'Saturn' && (Math.cos(jd / 150) < -0.7);

    planets.push({
      name: pName,
      longitude: sidereal,
      sign: details.sign,
      signLongitude: details.signLongitude,
      house: 1,
      nakshatra: details.nakshatra,
      pada: details.pada,
      isRetrograde: isRetro
    });
  });

  // Rahu and Ketu (Moon's Nodes)
  // Mean node calculation
  const rahuMeanLong = normDeg(125.0445 - 1934.1363 * T);
  const rahuSidereal = normDeg(rahuMeanLong - ayanamsaValue);
  const ketuSidereal = normDeg(rahuSidereal + 180);

  const rahuDetails = getSiderealDetails(rahuSidereal);
  const ketuDetails = getSiderealDetails(ketuSidereal);

  planets.push({
    name: 'Rahu',
    longitude: rahuSidereal,
    sign: rahuDetails.sign,
    signLongitude: rahuDetails.signLongitude,
    house: 1,
    nakshatra: rahuDetails.nakshatra,
    pada: rahuDetails.pada,
    isRetrograde: true
  });

  planets.push({
    name: 'Ketu',
    longitude: ketuSidereal,
    sign: ketuDetails.sign,
    signLongitude: ketuDetails.signLongitude,
    house: 1,
    nakshatra: ketuDetails.nakshatra,
    pada: ketuDetails.pada,
    isRetrograde: true
  });

  // Calculate Lagna (Ascendant) based on Sidereal Time
  // Greenwhich Sidereal Time formula (approximate)
const gst = getGST(jd);
const lst = getLST(jd, longitude);// Local Sidereal Time in degrees

  // Ascendant calculation using obliquity of ecliptic (e ~ 23.44)
  const eob = degToRad(OBLIQUITY);
  const lstRad = lst * Math.PI / 180.0;
  const latRad = latitude * Math.PI / 180.0;

  // Lagna longitude formula: tan(Lagna) = -cos(LST) / (sin(LST)*cos(e) + tan(lat)*sin(e))
  const denom = (Math.sin(lstRad) * Math.cos(eob) + Math.tan(latRad) * Math.sin(eob));
  let lagnaLongDeg = 0;
  if (Math.abs(denom) > 1e-6) {
    lagnaLongDeg = normDeg(Math.atan2(-Math.cos(lstRad), denom) * 180.0 / Math.PI);
  } else {
    lagnaLongDeg = normDeg(lst + 90); // default fallback
  }

  const lagnaSidereal = normDeg(lagnaLongDeg - ayanamsaValue);
  const lagnaDetails = getSiderealDetails(lagnaSidereal);

  const ascendant = {
    longitude: lagnaSidereal,
    sign: lagnaDetails.sign,
    signLongitude: lagnaDetails.signLongitude,
    nakshatra: lagnaDetails.nakshatra,
    pada: lagnaDetails.pada
  };

  // Assign House Positions based on equal houses starting from Ascendant
  // House i extends 30 degrees starting from (Ascendant - 15) to (Ascendant + 15) for Sripati,
  // or Equal House where House 1 is [Ascendant, Ascendant + 30).
  // Let's use standard Equal House (Ascendant is starting point of House 1).
  const ascStart = lagnaSidereal;
  planets.forEach((p) => {
    let relativeLong = normDeg(p.longitude - ascStart);
    p.house = Math.floor(relativeLong / 30) + 1;
  });

  return {
    planets,
    ascendant,
    ayanamsaName: 'Lahiri',
    ayanamsaValue
  };
}
export function getRashiChartGrid(planets: PlanetData[]) {

  // A helper to place planets in signs
  const signPlanets: Record<string, string[]> = {};
  RASHIS.forEach((r) => { signPlanets[r] = []; });
  planets.forEach((p) => {
    if (signPlanets[p.sign]) {
      signPlanets[p.sign].push(p.name);
    }
  });
  return signPlanets;
}
