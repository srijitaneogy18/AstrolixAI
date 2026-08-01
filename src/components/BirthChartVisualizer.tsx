/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ChartData, PlanetData } from '../types';
import { Eye, Shield, Layers, HelpCircle, Compass } from 'lucide-react';

interface Props {
  chartData: ChartData | null;
}

export default function BirthChartVisualizer({ chartData }: Props) {
  const [style, setStyle] = useState<'north' | 'south' | 'table'>('north');

  if (!chartData || !chartData.planets || !chartData.ascendant) {
    const errorMsg = (chartData as any)?.error || "Provide your birth date, time, and location to calculate planetary alignments and houses.";
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-900/40 border border-slate-800 rounded-2xl">
        <Compass className="w-12 h-12 text-violet-500 animate-pulse mb-4" />
        <h3 className="text-lg font-medium text-slate-200">No Birth Chart Calculated</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-md">
          {errorMsg}
        </p>
      </div>
    );
  }

  const { planets, ascendant } = chartData;

  // Group planets by sign
  const planetsBySign: Record<string, string[]> = {};
  planets.forEach(p => {
    if (!planetsBySign[p.sign]) planetsBySign[p.sign] = [];
    planetsBySign[p.sign].push(p.name);
  });

  // South Indian Sign positions (Clockwise order from top-left offset)
  const southIndianSigns = [
    'Pisces', 'Aries', 'Taurus', 'Gemini',
    'Aquarius', '', '', 'Cancer',
    'Capricorn', '', '', 'Leo',
    'Sagittarius', 'Scorpio', 'Libra', 'Virgo'
  ];

  // Helper to check if a sign is the Ascendant (Lagna) sign
  const isAscSign = (signName: string) => ascendant.sign === signName;

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Compass className="w-5 h-5 text-violet-400" />
            Vedic Sidereal Chart ({chartData.ayanamsaName} Ayanamsa)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Ascendant (Lagna): <span className="text-violet-400 font-semibold">{ascendant.sign}</span> at {ascendant.signLongitude.toFixed(2)}°
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0a0a0c] p-1 rounded-xl border border-white/10 self-start sm:self-auto">
          <button
            onClick={() => setStyle('north')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              style === 'north'
                ? 'bg-violet-600/15 text-violet-400 border border-violet-500/20'
                : 'text-white/40 hover:text-white/80'
            }`}
          >
            North Indian
          </button>
          <button
            onClick={() => setStyle('south')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              style === 'south'
                ? 'bg-violet-600/15 text-violet-400 border border-violet-500/20'
                : 'text-white/40 hover:text-white/80'
            }`}
          >
            South Indian
          </button>
          <button
            onClick={() => setStyle('table')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              style === 'table'
                ? 'bg-violet-600/15 text-violet-400 border border-violet-500/20'
                : 'text-white/40 hover:text-white/80'
            }`}
          >
            Positions Table
          </button>
        </div>
      </div>

      {style === 'north' && (
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* North Indian Diamond Chart SVG Visualizer */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 shrink-0 bg-[#0a0a0c]/80 border border-white/10 rounded-2xl p-4 flex items-center justify-center">
            <svg viewBox="0 0 400 400" className="w-full h-full text-violet-950/40 select-none">
              {/* Outer Border */}
              <rect x="10" y="10" width="380" height="380" rx="12" fill="none" stroke="currentColor" strokeWidth="2.5" />
              {/* Diagonal lines */}
              <line x1="10" y1="10" x2="390" y2="390" stroke="currentColor" strokeWidth="1.5" />
              <line x1="390" y1="10" x2="10" y2="390" stroke="currentColor" strokeWidth="1.5" />
              {/* Central Diamond */}
              <polygon points="200,10 390,200 200,390 10,200" fill="none" stroke="currentColor" strokeWidth="2" />

              {/* House Labels & Planets Overlay */}
              {/* House 1 (Top Central Diamond) */}
              <text x="200" y="70" textAnchor="middle" className="fill-slate-500 text-xs font-bold">House 1 (Lagna)</text>
              <text x="200" y="95" textAnchor="middle" className="fill-violet-400 text-sm font-semibold">
                {planets.filter(p => p.house === 1).map(p => p.name.substring(0, 2)).join(', ') || 'Empty'}
              </text>
              <text x="200" y="115" textAnchor="middle" className="fill-slate-400 text-xs">
                As: {ascendant.sign.substring(0, 3)}
              </text>

              {/* House 2 (Top Left Triangle) */}
              <text x="90" y="55" textAnchor="middle" className="fill-slate-500 text-xs">H2</text>
              <text x="90" y="80" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 2).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 3 (Left Top Triangle) */}
              <text x="50" y="110" textAnchor="middle" className="fill-slate-500 text-xs">H3</text>
              <text x="50" y="135" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 3).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 4 (Left Central Diamond) */}
              <text x="70" y="200" textAnchor="middle" className="fill-slate-500 text-xs">H4</text>
              <text x="70" y="225" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 4).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 5 (Left Bottom Triangle) */}
              <text x="50" y="290" textAnchor="middle" className="fill-slate-500 text-xs">H5</text>
              <text x="50" y="315" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 5).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 6 (Bottom Left Triangle) */}
              <text x="90" y="345" textAnchor="middle" className="fill-slate-500 text-xs">H6</text>
              <text x="90" y="370" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 6).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 7 (Bottom Central Diamond) */}
              <text x="200" y="325" textAnchor="middle" className="fill-slate-500 text-xs">H7</text>
              <text x="200" y="350" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 7).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 8 (Bottom Right Triangle) */}
              <text x="310" y="345" textAnchor="middle" className="fill-slate-500 text-xs">H8</text>
              <text x="310" y="370" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 8).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 9 (Right Bottom Triangle) */}
              <text x="350" y="290" textAnchor="middle" className="fill-slate-500 text-xs">H9</text>
              <text x="350" y="315" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 9).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 10 (Right Central Diamond) */}
              <text x="330" y="200" textAnchor="middle" className="fill-slate-500 text-xs">H10</text>
              <text x="330" y="225" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 10).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 11 (Right Top Triangle) */}
              <text x="350" y="110" textAnchor="middle" className="fill-slate-500 text-xs">H11</text>
              <text x="350" y="135" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 11).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>

              {/* House 12 (Top Right Triangle) */}
              <text x="310" y="55" textAnchor="middle" className="fill-slate-500 text-xs">H12</text>
              <text x="310" y="80" textAnchor="middle" className="fill-slate-300 text-sm font-medium">
                {planets.filter(p => p.house === 12).map(p => p.name.substring(0, 2)).join(', ') || '•'}
              </text>
            </svg>
          </div>

          <div className="space-y-4 flex-1">
            <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Planetary Placements</h4>
            <div className="grid grid-cols-2 gap-3">
              {planets.map((p) => (
                <div key={p.name} className="flex items-center justify-between p-3 bg-[#0a0a0c] border border-white/5 rounded-xl">
                  <span className="text-xs font-semibold text-slate-200">{p.name}</span>
                  <div className="text-right">
                    <span className="text-xs text-violet-400 font-medium block">{p.sign}</span>
                    <span className="text-[10px] text-slate-500">House {p.house} • {p.signLongitude.toFixed(1)}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {style === 'south' && (
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* South Indian 4x4 Grid style */}
          <div className="grid grid-cols-4 gap-1 w-72 h-72 sm:w-80 sm:h-80 bg-[#0a0a0c] p-2 border border-white/10 rounded-2xl shrink-0">
            {southIndianSigns.map((sign, idx) => {
              if (sign === '') {
                // The central 4 grids are empty
                if (idx === 5) {
                  return (
                    <div key={`center-${idx}`} className="col-span-2 row-span-2 border border-white/5 bg-[#121216]/50 rounded-xl flex items-center justify-center p-2 text-center text-[10px] text-slate-500">
                      Astrolix Engine
                    </div>
                  );
                }
                return null;
              }

              const signPlanetsList = planets.filter(p => p.sign === sign);
              const ascSymbol = isAscSign(sign) ? 'As' : '';

              return (
                <div
                  key={sign}
                  className={`border border-white/5 p-1.5 rounded-lg flex flex-col justify-between text-left h-16 sm:h-18 transition-all ${
                    isAscSign(sign) ? 'bg-violet-950/20 border-violet-500/30' : 'bg-[#121216]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold text-slate-400">{sign.substring(0, 3)}</span>
                    {ascSymbol && (
                      <span className="text-[9px] px-1 bg-violet-500/20 text-violet-300 font-extrabold rounded">
                        ASC
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-0.5 mt-1 overflow-hidden">
                    {signPlanetsList.map(p => (
                      <span
                        key={p.name}
                        className={`text-[9px] font-semibold px-0.5 rounded ${
                          p.name === 'Sun' || p.name === 'Moon' ? 'text-amber-300' : 'text-violet-300'
                        }`}
                      >
                        {p.name.substring(0, 2)}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4 flex-1">
            <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Sign & House Placements</h4>
            <div className="grid grid-cols-2 gap-3">
              {planets.map((p) => (
                <div key={p.name} className="flex items-center justify-between p-3 bg-[#0a0a0c] border border-white/5 rounded-xl">
                  <span className="text-xs font-semibold text-slate-200">{p.name}</span>
                  <div className="text-right">
                    <span className="text-xs text-violet-400 font-medium block">{p.sign}</span>
                    <span className="text-[10px] text-slate-500">House {p.house} • {p.signLongitude.toFixed(1)}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {style === 'table' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Celestial Body</th>
                <th className="py-2.5 px-3">Longitude</th>
                <th className="py-2.5 px-3">Sidereal Sign</th>
                <th className="py-2.5 px-3">House Position</th>
                <th className="py-2.5 px-3">Nakshatra (Star)</th>
                <th className="py-2.5 px-3">Pada</th>
                <th className="py-2.5 px-3">Motion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0a0a0c] text-slate-300">
              {/* Ascendant Row */}
              <tr className="hover:bg-white/5">
                <td className="py-3 px-3 font-semibold text-violet-400">Ascendant (Lagna)</td>
                <td className="py-3 px-3">{ascendant.longitude.toFixed(2)}°</td>
                <td className="py-3 px-3">{ascendant.sign}</td>
                <td className="py-3 px-3">House 1 (Ascendant Peak)</td>
                <td className="py-3 px-3">{ascendant.nakshatra}</td>
                <td className="py-3 px-3">Pada {ascendant.pada}</td>
                <td className="py-3 px-3">
                  <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px]">Direct</span>
                </td>
              </tr>
              {/* Planets Rows */}
              {planets.map((p) => (
                <tr key={p.name} className="hover:bg-white/5">
                  <td className="py-3 px-3 font-semibold text-slate-200">{p.name}</td>
                  <td className="py-3 px-3">{p.longitude.toFixed(2)}°</td>
                  <td className="py-3 px-3">{p.sign}</td>
                  <td className="py-3 px-3">House {p.house}</td>
                  <td className="py-3 px-3">{p.nakshatra}</td>
                  <td className="py-3 px-3">Pada {p.pada}</td>
                  <td className="py-3 px-3">
                    {p.isRetrograde ? (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px]">Retrograde</span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px]">Direct</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
