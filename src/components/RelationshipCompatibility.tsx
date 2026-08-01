/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { CompatibilityResult, UserProfile } from '../types';
import { Heart, Activity, AlertCircle, HelpCircle, Flame, Star, Coffee } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
}

export default function RelationshipCompatibility({ userProfile }: Props) {
  const [partnerName, setPartnerName] = useState('');
  const [partnerDate, setPartnerDate] = useState('');
  const [partnerTime, setPartnerTime] = useState('12:00');
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [error, setError] = useState('');

  const handleMatch = async (e: FormEvent) => {
    e.preventDefault();
    if (!partnerName || !partnerDate) {
      setError('Please fill out partner name and birth date.');
      return;
    }
    setError('');
    setIsPending(true);

    try {
      const response = await fetch('/api/compatibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile,
          partnerName,
          partnerBirthDate: partnerDate,
          partnerBirthTime: partnerTime
        })
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError('Error communicating with relationship orchestrator.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-400" />
          AI Relationship Compatibility Engine
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Multi-dimensional matching of synastry charts (Moon Rashi, Nakshatras, and Venus connections)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-5 bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl h-fit">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Enter Partner's Birth Data</h3>
          <form onSubmit={handleMatch} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Partner's Name</label>
              <input
                type="text"
                required
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="e.g., Sarah"
                className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Birth Date</label>
                <input
                  type="date"
                  required
                  value={partnerDate}
                  onChange={(e) => setPartnerDate(e.target.value)}
                  className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Approx Birth Time</label>
                <input
                  type="time"
                  required
                  value={partnerTime}
                  onChange={(e) => setPartnerTime(e.target.value)}
                  className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-violet-500/50"
                />
              </div>
            </div>

            {error && <p className="text-xs text-rose-400 bg-rose-950/20 p-2.5 rounded-lg border border-rose-900/30">{error}</p>}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-rose-950/20"
            >
              {isPending ? 'Aligning Compatibility Matrices...' : 'Analyze Synastry Matching'}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-6">
              {/* Overall compatibility score card */}
              <div className="p-5 bg-[#0a0a0c] border border-rose-500/20 rounded-2xl flex flex-col sm:flex-row items-center gap-6 shadow-lg">
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="48" cy="48" r="40" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="48" 
                      cy="48" 
                      r="40" 
                      stroke="#f43f5e" 
                      strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray="251"
                      strokeDashoffset={251 - (251 * result.score) / 100}
                    />
                  </svg>
                  <span className="absolute text-xl font-bold text-slate-100">{result.score}%</span>
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Overall Match Index</h4>
                  <p className="text-xs text-rose-300 font-semibold">{result.verdict}</p>
                </div>
              </div>

              {/* Dimensional scores bar chart */}
              <div className="space-y-3 bg-[#0a0a0c]/80 border border-white/5 p-5 rounded-2xl">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Synastry Dimension Facets</h4>
                {Object.entries(result.dimensions).map(([dimension, value]) => (
                  <div key={dimension} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize text-slate-300 font-medium">{dimension} Match</span>
                      <span className="text-rose-400 font-semibold">{value}%</span>
                    </div>
                    <div className="w-full bg-[#121216] h-1.5 rounded-full overflow-hidden border border-white/5">
                      <div className="bg-rose-500 h-full rounded-full" style={{ width: `${value}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Strengths & Conflict area boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-emerald-950/5 border border-emerald-500/20 rounded-2xl space-y-2">
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                    <Star className="w-3 h-3" /> Core Strengths
                  </span>
                  <ul className="space-y-1">
                    {result.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed">
                        <span className="text-emerald-400 mt-1">•</span>
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-rose-950/5 border border-rose-500/20 rounded-2xl space-y-2">
                  <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Friction Triggers
                  </span>
                  <ul className="space-y-1">
                    {result.conflictAreas.map((conf, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed">
                        <span className="text-rose-400 mt-1">•</span>
                        {conf}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Remedial Measures */}
              <div className="p-5 bg-[#0a0a0c] border border-white/5 rounded-2xl space-y-2">
                <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1">
                  <Coffee className="w-3.5 h-3.5" /> Synastry Healing remedies
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {result.remedies.map((rem, idx) => (
                    <li key={idx} className="text-xs text-slate-300 bg-[#121216]/50 p-2.5 border border-white/5 rounded-xl flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-1.5 shrink-0" />
                      {rem}
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center bg-[#0a0a0c] border border-dashed border-white/10 rounded-2xl">
              <Heart className="w-10 h-10 text-slate-600 animate-pulse mb-3" />
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Provide your partner's name and birth metrics to compute dynamic relationship scores and traditional remedies.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
