/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { DreamInterpretationResult, UserProfile } from '../types';
import { Sparkles, HelpCircle, AlertCircle, Compass, Brain } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
}

export default function DreamInterpreterComponent({ userProfile }: Props) {
  const [dream, setDream] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<DreamInterpretationResult | null>(null);
  const [error, setError] = useState('');

  const handleInterpret = async (e: FormEvent) => {
    e.preventDefault();
    if (!dream.trim()) {
      setError('Please describe your dream.');
      return;
    }
    setError('');
    setIsPending(true);

    try {
      const response = await fetch('/api/interpret-dream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream, userProfile })
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('Error communicating with dream interpreter.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <Brain className="w-5 h-5 text-violet-400" />
          Vedic & Psychoanalytical Dream Interpreter
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Synthesizing Jungian subconscious archetypes with Rahu, Ketu, and Moon planetary alignments
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Text Area */}
        <div className="lg:col-span-5 bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl h-fit">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">Describe Your Dream</h3>
          <form onSubmit={handleInterpret} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Dream Details (be as descriptive as possible)</label>
              <textarea
                required
                rows={5}
                value={dream}
                onChange={(e) => setDream(e.target.value)}
                placeholder="Describe symbols, colors, animals, emotions, or major events in your dream..."
                className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-violet-500/50"
              />
            </div>

            {error && <p className="text-xs text-rose-400 bg-rose-950/20 p-2.5 rounded-lg border border-rose-900/30">{error}</p>}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-violet-950/20"
            >
              {isPending ? 'Decoding Subconscious Archetypes...' : 'Interpret Subconscious Symbols'}
            </button>
          </form>
        </div>

        {/* Dynamic Results Display */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-5">
              <div className="p-4 bg-[#0a0a0c] border border-white/5 rounded-2xl space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-violet-400 block uppercase tracking-wider">Depth Psychology (Jungian) Insight</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {result.psychologicalInsight}
                </p>
              </div>

              <div className="p-4 bg-[#0a0a0c] border border-white/5 rounded-2xl space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-violet-400 block uppercase tracking-wider">Astrological Correlation (Moon & Lunar Nodes)</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {result.astrologicalConnection}
                </p>
              </div>

              <div className="p-4 bg-[#0a0a0c] border border-violet-500/20 rounded-2xl space-y-1.5 shadow-md">
                <span className="text-[10px] font-bold text-violet-400 block uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Cosmological Guidance
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {result.guidance}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center bg-[#0a0a0c] border border-dashed border-white/10 rounded-2xl">
              <Brain className="w-10 h-10 text-slate-600 animate-pulse mb-3" />
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Describe details of your latest dream to run deep planetary synthesis over your subconscious symbols.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
