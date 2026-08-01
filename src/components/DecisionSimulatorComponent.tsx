/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { DecisionSimulation, UserProfile } from '../types';
import { Sparkles, Eye, ShieldAlert, CheckCircle, HelpCircle, ArrowRight, TrendingUp } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
}

export default function DecisionSimulatorComponent({ userProfile }: Props) {
  const [query, setQuery] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<DecisionSimulation | null>(null);
  const [error, setError] = useState('');

  const handleSimulate = async (e: FormEvent) => {
    e.preventDefault();
    if (!query || !optionA || !optionB) {
      setError('Please provide query and both alternative pathways.');
      return;
    }
    setError('');
    setIsPending(true);

    try {
      const response = await fetch('/api/decision-simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userProfile, query, optionA, optionB })
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('Error communicating with decision orchestrator.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-violet-400" />
          AI Astrological Decision Simulator
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Estimate risk levels, success probabilities, and timing cycles for critical life choices side-by-side
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Scenario Setup Form */}
        <div className="lg:col-span-5 bg-[#0a0a0c] border border-white/5 p-5 rounded-2xl h-fit">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Simulate Pathway</h3>
          <form onSubmit={handleSimulate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Decision Query / Objective</label>
              <input
                type="text"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., career change for the next 2 years"
                className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Pathway Option A</label>
              <textarea
                required
                rows={2}
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
                placeholder="e.g., Accept the startup CTO offer in New York"
                className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500/50 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Pathway Option B</label>
              <textarea
                required
                rows={2}
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
                placeholder="e.g., Stay with the Fortune 500 company & seek promotion"
                className="w-full bg-[#121216] border border-white/10 text-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500/50 resize-none"
              />
            </div>

            {error && <p className="text-xs text-rose-400 bg-rose-950/20 p-2.5 rounded-lg border border-rose-900/30">{error}</p>}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-violet-950/20"
            >
              {isPending ? 'Calculating Alternative Timelines...' : 'Simulate Decision Nodes'}
            </button>
          </form>
        </div>

        {/* Pathway Comparison Results */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-6">
              {/* Dynamic side-by-side comparison cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.scenarios.map((scenario, idx) => (
                  <div 
                    key={idx} 
                    className="p-5 rounded-2xl border border-white/5 bg-[#0a0a0c] hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wider">Option {idx === 0 ? 'A' : 'B'}</span>
                      <h4 className="text-sm font-bold text-slate-200 mt-0.5 leading-snug line-clamp-2 h-10">{scenario.name}</h4>
                    </div>

                    <div className="space-y-2 border-y border-white/5 py-3 my-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Success Probability</span>
                        <span className="text-violet-400 font-bold">{scenario.successProbability}%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Risk Profile</span>
                        <span className={`font-semibold ${
                          scenario.riskLevel === 'Low' ? 'text-emerald-400' : scenario.riskLevel === 'Medium' ? 'text-amber-400' : 'text-rose-400'
                        }`}>{scenario.riskLevel} Risk</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Opportunity Rating</span>
                        <span className="text-violet-400 font-bold">{scenario.opportunityRating} / 10</span>
                      </div>
                    </div>

                    {/* Pros and Cons lists */}
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-400 block uppercase tracking-wider">Pros</span>
                        <ul className="text-[11px] text-slate-400 space-y-1 mt-1">
                          {scenario.pros.slice(0, 2).map((pro, pIdx) => (
                            <li key={pIdx} className="line-clamp-2">• {pro}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-rose-400 block uppercase tracking-wider">Cons</span>
                        <ul className="text-[11px] text-slate-400 space-y-1 mt-1">
                          {scenario.cons.slice(0, 2).map((con, cIdx) => (
                            <li key={cIdx} className="line-clamp-2">• {con}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Timing note */}
                    <div className="text-[11px] text-violet-400 font-medium bg-violet-950/10 border border-violet-900/20 p-2.5 rounded-xl">
                      <strong>Timing:</strong> {scenario.astrologicalTiming}
                    </div>
                  </div>
                ))}
              </div>

              {/* Master Recommendation report */}
              <div className="p-5 bg-[#0a0a0c] border border-violet-500/20 rounded-2xl space-y-2 shadow-md">
                <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-violet-400" /> Astrologer's Simulated Verdict
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {result.recommendation}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center bg-[#0a0a0c] border border-dashed border-white/10 rounded-2xl">
              <Sparkles className="w-10 h-10 text-slate-600 animate-pulse mb-3" />
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Configure both alternatives and target query to compare planetary strengths, risk scores, and optimal transit timing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
